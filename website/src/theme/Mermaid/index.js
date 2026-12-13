// Swizzle de @theme/Mermaid: usa Pele (obsidianmd/pele) en vez de mermaid.js,
// con zoom / vista completa (modal) para diagramas anchos (sequenceDiagram).
// Pele renderiza Mermaid -> SVG de forma sincrona, sin dependencias runtime.
// La API publica se conserva: props { value: string }.
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { render } from "pele";

const PRESETS = [25, 50, 75, 100, 125, 150, 200, 250, 300];

function viewBoxSize(svg) {
  const m = svg && svg.match(/viewBox="([\d.\-\s]+)"/);
  if (!m) return null;
  const parts = m[1].trim().split(/\s+/).map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return null;
  return { w: parts[2], h: parts[3] };
}

export default function Mermaid({ value }) {
  const [open, setOpen] = useState(false);
  const [percent, setPercent] = useState(100);
  const bodyRef = useRef(null);

  const svg = useMemo(() => {
    try {
      return render(value).svg;
    } catch (e) {
      return null;
    }
  }, [value]);

  const close = useCallback(() => setOpen(false), []);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  const step = (dir) => {
    setPercent((p) => {
      if (dir > 0) {
        const next = PRESETS.find((x) => x > p);
        return next === undefined ? p : next;
      }
      const prev = [...PRESETS].reverse().find((x) => x < p);
      return prev === undefined ? p : prev;
    });
  };

  // Fit horizontal: el diagrama ocupa el 100% del ancho del viewport del modal.
  const fitWidth = useCallback(() => setPercent(100), []);

  // % necesario para que el alto del diagrama == alto util del viewport
  // (descontando el padding de 16px por lado del .mermaid-modal-body).
  // A 100% de ancho el alto renderizado es bodyW * (vbH/vbW).
  const fitHeightPercent = useCallback(() => {
    const body = bodyRef.current;
    const vb = viewBoxSize(svg);
    if (!body || !vb || !vb.w || !vb.h) return null;
    const innerW = Math.max(1, body.clientWidth - 32);
    const innerH = Math.max(1, body.clientHeight - 32);
    return (innerH / innerW) * (vb.w / vb.h) * 100;
  }, [svg]);

  const fitHeight = useCallback(() => {
    const pct = fitHeightPercent();
    if (pct !== null) setPercent(Math.max(10, Math.min(400, Math.round(pct))));
  }, [fitHeightPercent]);

  // Fit a pantalla (contener): el menor entre ancho (100%) y alto.
  const fitAll = useCallback(() => {
    const pctH = fitHeightPercent();
    setPercent(pctH === null ? 100 : Math.max(10, Math.min(100, Math.round(pctH))));
  }, [fitHeightPercent]);

  if (!svg) {
    return <pre className="mermaid">{value}</pre>;
  }

  return (
    <>
      <div className="pele mermaid-diagram">
        <button
          type="button"
          className="mermaid-zoom-btn"
          onClick={() => setOpen(true)}
          title="Ampliar diagrama"
        >
          Ampliar
        </button>
        {/* eslint-disable-next-line react/no-danger */}
        <div dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {open && (
        <div className="mermaid-modal" role="dialog" aria-label="Diagrama ampliado">
          <div className="mermaid-modal-toolbar">
            <button type="button" onClick={() => step(-1)}>
              −
            </button>
            <span>{percent}%</span>
            <button type="button" onClick={() => step(1)}>
              +
            </button>
            <button type="button" onClick={() => setPercent(100)}>
              100%
            </button>
            <button type="button" onClick={fitWidth} title="Ajustar al ancho de la pantalla">
              Ajustar ancho
            </button>
            <button type="button" onClick={fitHeight} title="Ajustar al alto de la pantalla">
              Ajustar alto
            </button>
            <button type="button" onClick={fitAll} title="Ajustar todo el diagrama a la pantalla">
              Ajustar todo
            </button>
            <button type="button" onClick={close}>
              Cerrar (Esc)
            </button>
          </div>
          <div className="mermaid-modal-body" ref={bodyRef} onClick={close}>
            <div
              className="pele mermaid-modal-content"
              style={{ width: `${percent}%` }}
              onClick={(e) => e.stopPropagation()}
              // eslint-disable-next-line react/no-danger
              dangerouslySetInnerHTML={{ __html: svg }}
            />
          </div>
        </div>
      )}
    </>
  );
}
