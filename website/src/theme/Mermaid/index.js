// Swizzle de @theme/Mermaid: usa Pele (obsidianmd/pele) en vez de mermaid.js,
// con zoom / vista completa (modal) para diagramas anchos (sequenceDiagram).
// Pele renderiza Mermaid -> SVG de forma sincrona, sin dependencias runtime.
// La API publica se conserva: props { value: string }.
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { render } from "pele";

const SCALES = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3];

export default function Mermaid({ value }) {
  const [open, setOpen] = useState(false);
  const [scaleIdx, setScaleIdx] = useState(2); // 100%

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

  if (!svg) {
    return <pre className="mermaid">{value}</pre>;
  }

  const scale = SCALES[scaleIdx];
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
            <button type="button" onClick={() => setScaleIdx((i) => Math.max(0, i - 1))} disabled={scaleIdx === 0}>
              −
            </button>
            <span>{Math.round(scale * 100)}%</span>
            <button
              type="button"
              onClick={() => setScaleIdx((i) => Math.min(SCALES.length - 1, i + 1))}
              disabled={scaleIdx === SCALES.length - 1}
            >
              +
            </button>
            <button type="button" onClick={() => setScaleIdx(2)}>
              100%
            </button>
            <button type="button" onClick={close}>
              Cerrar (Esc)
            </button>
          </div>
          <div className="mermaid-modal-body" onClick={close}>
            <div
              className="pele mermaid-modal-content"
              style={{ width: `${scale * 100}%` }}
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
