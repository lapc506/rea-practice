#!/usr/bin/env python3
"""Scrapling primero para el packet prm-market (5 fuentes únicas). Solo GET, sin credenciales.

Intenta Fetcher.get; si falla/no-200/texto corto, intenta StealthyFetcher.
Guarda .html + .txt + metadata.json en raw/. Webfetch/Chrome quedan como fallback
documentado fuera de este script (si ambas vias Scrapling fallan).
"""
import hashlib
import json
import re
import time
from datetime import datetime, timezone
from pathlib import Path

from scrapling.fetchers import Fetcher, StealthyFetcher

SOURCES = [
    ("realpage", "https://www.realpage.com/blog/what-is-a-property-management-crm/"),
    ("investopedia", "https://www.investopedia.com/the-best-rental-property-management-software-11688695"),
    ("prmcore", "https://prmcore.com/"),
    ("zinfi", "https://www.zinfi.com/glossary/what-is-saas-prm/"),
    ("rpmpro", "https://rpm-pro.com/long-term-rental-property-management.php"),
]

HERE = Path(__file__).resolve().parent
RAW = HERE / "raw"


def clean_text(page) -> str:
    text = ""
    for sel in ("main", "article", ".content", "#content"):
        try:
            found = page.css(sel)
        except Exception:
            found = []
        if found:
            t = found[0].get_all_text()
            if len(t) > 800:
                text = t
                break
    if not text:
        try:
            text = page.get_all_text()
        except Exception:
            text = ""
    # quitar script/style ya suele venir limpio en get_all_text; colapsar blancos
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n[ \t]*\n[ \t]*(\n[ \t]*)+", "\n\n", text)
    return text.strip() + "\n"


def title_of(page, fallback):
    try:
        t = page.css("title")
        if t:
            return t[0].text.strip()
    except Exception:
        pass
    return fallback


def try_fetcher(url):
    page = Fetcher.get(url, timeout=60)
    return page, getattr(page, "status", None), None


def try_stealthy(url):
    page = StealthyFetcher.fetch(url, headless=True, timeout=60000, network_idle=True)
    return page, getattr(page, "status", None), None


def main():
    RAW.mkdir(parents=True, exist_ok=True)
    meta = []
    now = datetime.now(timezone.utc).isoformat()
    for slug, url in SOURCES:
        record = {"slug": slug, "url": url, "date_utc": now, "attempts": []}
        page = None
        status = None
        method = None
        for name, fn in (("Fetcher", try_fetcher), ("StealthyFetcher", try_stealthy)):
            try:
                p, st, err = fn(url)
                txt_len = len(clean_text(p)) if p is not None else 0
                record["attempts"].append({"method": name, "status": st, "text_len": txt_len})
                print(f"{slug} via {name}: status={st} text_len={txt_len}", flush=True)
                if st == 200 and txt_len > 800:
                    page, status, method = p, st, name
                    break
                if page is None and p is not None:
                    page, status, method = p, st, name  # guardar lo mejor disponible
            except Exception as exc:
                record["attempts"].append({"method": name, "status": None, "error": repr(exc)[:500]})
                print(f"{slug} via {name}: ERROR {exc!r}", flush=True)
            time.sleep(1)
        record.update({"method": method, "status": status})
        if page is not None:
            try:
                html = page.html_content
                if isinstance(html, bytes):
                    html = html.decode("utf-8", "replace")
                else:
                    html = str(html)
            except Exception:
                html = ""
            txt = clean_text(page)
            (RAW / f"{slug}.html").write_text(html, encoding="utf-8")
            (RAW / f"{slug}.txt").write_text(txt, encoding="utf-8")
            record.update({
                "title": title_of(page, url),
                "html_file": f"{slug}.html", "html_len": len(html),
                "text_file": f"{slug}.txt", "text_len": len(txt),
                "html_sha256": hashlib.sha256(html.encode("utf-8")).hexdigest(),
                "text_sha256": hashlib.sha256(txt.encode("utf-8")).hexdigest(),
            })
        else:
            record.update({"title": "", "html_file": None, "text_file": None})
        meta.append(record)
        time.sleep(1)
    (RAW / "metadata.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("META", RAW / "metadata.json")


if __name__ == "__main__":
    main()
