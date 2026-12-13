import apiSidebar from "./docs/api/sidebar.ts";

const sidebars = {
  tutorialSidebar: [
    ...apiSidebar,
    "intro",
    {
      type: "category",
      label: "Endpoints reconstruidos (narrativa)",
      items: [
        "endpoints/catalogs",
        "endpoints/propertyads",
        "endpoints/auth-chat-crm",
        "endpoints/broker-publication",
        "endpoints/wasi-import",
      ],
    },
    "flows",
    "arquitectura",
  ],
  // Pestaña totalmente aparte: sidebar dedicado solo para Gap Analysis,
  // organizado en subpáginas (WASI → CCCBR / PRM del mercado / Competidores).
  gapSidebar: [
    "gap-analysis/index",
    {
      type: "category",
      label: "WASI → CCCBR",
      items: [
        "gap-analysis/wasi/mapa",
        "gap-analysis/wasi/areas",
        "gap-analysis/wasi/operacion",
        "gap-analysis/wasi/fotos-owner-identidad",
        "gap-analysis/wasi/evidencia-faltante",
      ],
    },
    {
      type: "category",
      label: "PRM del mercado",
      items: [
        "gap-analysis/prm/homonimos",
        "gap-analysis/prm/capacidades",
        "gap-analysis/prm/gap-por-capas",
      ],
    },
    {
      type: "category",
      label: "Competidores",
      items: [
        "gap-analysis/competitors/chozi",
        "gap-analysis/competitors/lendara",
        "gap-analysis/competitors/grok-bot",
        "gap-analysis/competitors/pricelabs",
        "gap-analysis/competitors/cloudbeds",
        "gap-analysis/competitors/webprop",
        "gap-analysis/competitors/xamplify",
        "gap-analysis/competitors/property-pms",
      ],
    },
  ],
};
export default sidebars;
