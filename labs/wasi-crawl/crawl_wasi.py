#!/usr/bin/env python3
"""Crawler Scrapling de la guia WASI: BFS sobre https://api.wasi.co/docs/guide/

Solo GET de lectura al mismo host bajo /docs/guide/. Espejo en work/wasi-docs-mirror/.
"""
import hashlib
import json
import re
import time
from collections import deque
from pathlib import Path
from urllib.parse import urljoin, urlparse, urlunparse

from scrapling.fetchers import Fetcher

START = "https://api.wasi.co/docs/guide/"
HOST = "api.wasi.co"
PREFIX = "/docs/guide/"
MAX_PAGES = 120
DELAY = 0.3
MAX_RETRIES = 2  # reintentos tras el primer intento => hasta 3 intentos

REPO = Path(__file__).resolve().parents[2]
MIRROR = REPO / "work" / "wasi-docs-mirror"


def normalize(url: str) -> str:
    p = urlparse(url)
    # Sin fragmento ni query: la guia es estatica (.html / indice)
    return urlunparse((p.scheme or "https", p.netloc, p.path, "", "", ""))


def in_scope(url: str) -> bool:
    p = urlparse(url)
    return p.netloc == HOST and p.path.startswith(PREFIX)


def slugify(url: str) -> str:
    path = urlparse(url).path
    rel = path[len(PREFIX):] if path.startswith(PREFIX) else path.lstrip("/")
    if not rel or rel == "/":
        return "index"
    rel = rel[:-1] + "index" if rel.endswith("/") else rel
    if rel.endswith(".html"):
        rel = rel[:-5]
    slug = re.sub(r"[^A-Za-z0-9]+", "__", rel).strip("_") or "index"
    return slug


def clean_text(page) -> str:
    text = ""
    for sel in ("main", ".theme-default-content", ".content__default"):
        found = page.css(sel)
        if found:
            text = found[0].get_all_text()
            break
    if not text:
        text = page.get_all_text()
    # Sin nav/script: `main` ya excluye nav/sidebar en VuePress; colapsar blancos.
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n[ \t]*\n[ \t]*(\n[ \t]*)+", "\n\n", text)
    return text.strip() + "\n"


def page_title(page, fallback_url: str) -> str:
    titles = page.css("title")
    if titles:
        t = titles[0].text.strip()
        if t:
            return t
    h1 = page.css("h1")
    if h1:
        return h1[0].get_all_text().strip()
    return fallback_url


def fetch_with_retry(url: str):
    last_exc = None
    for attempt in range(MAX_RETRIES + 1):
        try:
            page = Fetcher.get(url)
            if page.status == 200:
                return page, 200, None
            last_exc = f"HTTP {page.status}"
            if page.status < 500:
                return page, page.status, last_exc
        except Exception as exc:  # red/DNS/timeout
            last_exc = repr(exc)
        if attempt < MAX_RETRIES:
            time.sleep(DELAY)
    return None, 0, last_exc


def main() -> None:
    MIRROR.mkdir(parents=True, exist_ok=True)
    start = normalize(START)
    queue = deque([start])
    seen = {start}
    index = []
    ok = 0
    failed = []

    while queue and len(index) < MAX_PAGES:
        url = queue.popleft()
        page, status, err = fetch_with_retry(url)
        time.sleep(DELAY)

        if page is None or status != 200:
            failed.append({"url": url, "status": status, "error": err})
            index.append({
                "url": url, "file": None, "title": "",
                "status": status, "len": 0, "sha256": None, "error": err,
            })
            print(f"FAIL {status} {url} {err or ''}")
            continue

        html = page.html_content
        if isinstance(html, bytes):
            html = html.decode("utf-8", "replace")
        else:
            html = str(html)
        slug = slugify(url)
        html_path = MIRROR / f"{slug}.html"
        txt_path = MIRROR / f"{slug}.txt"
        html_path.write_text(html, encoding="utf-8")
        txt_path.write_text(clean_text(page), encoding="utf-8")
        digest = hashlib.sha256(html.encode("utf-8")).hexdigest()
        title = page_title(page, url)
        index.append({
            "url": url, "file": html_path.name, "title": title,
            "status": status, "len": len(html), "sha256": digest,
        })
        ok += 1
        print(f"OK {status} {url} -> {html_path.name} ({len(html)}b)")

        # BFS: hrefs por CSS/HTML (p.links viene vacio segun sonda del packet)
        for a in page.css("a"):
            href = a.attrib.get("href") if hasattr(a, "attrib") else None
            if not href or href.startswith(("#", "javascript:", "mailto:")):
                continue
            nxt = normalize(urljoin(url, href))
            if in_scope(nxt) and nxt not in seen and len(seen) < MAX_PAGES:
                seen.add(nxt)
                queue.append(nxt)

    (MIRROR / "index.json").write_text(
        json.dumps(index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"RESUMEN visitadas={len(index)} ok={ok} fallidas={len(failed)} en_cola={len(queue)}")
    for f in failed:
        print(f"  FALLIDA {f['url']} status={f['status']} {f['error']}")


if __name__ == "__main__":
    main()
