// Swizzle de @theme/Mermaid: usa Pele (obsidianmd/pele) en vez de mermaid.js.
// Pele renderiza Mermaid -> SVG de forma sincrona, sin dependencias runtime.
// La API publica se conserva: props { value: string }.
import React, { useMemo } from "react";
import { render } from "pele";

export default function Mermaid({ value }) {
  const svg = useMemo(() => {
    try {
      return render(value).svg;
    } catch (e) {
      return null;
    }
  }, [value]);

  if (!svg) {
    return <pre className="mermaid">{value}</pre>;
  }
  return (
    <div
      className="pele mermaid-diagram"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
