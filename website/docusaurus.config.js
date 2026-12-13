// @ts-check
const config = {
  future: { faster: true, v4: true },
  title: "CCCBR Marketplace — API reconstruida",
  tagline: "Documentación de la API detectada por ingeniería inversa (app Flutter + web)",
  url: "https://example.invalid",
  baseUrl: "/",
  favicon: "img/favicon.ico",
  organizationName: "rea-practice",
  projectName: "cccbr-api",
  themeConfig: {
    api: {
      layout: "classic",
      sidebarMethodBadges: true,
      hideGeneratedSnippets: true,
    },
    languageTabs: [
      { language: "dart", variant: "dio" },
      { language: "curl" },
      { language: "http" },
      { language: "javascript" },
      { language: "go" },
      { language: "java" },
      { language: "csharp" },
      { language: "php" },
      { language: "python" },
      { language: "nodejs" },
      { language: "shell" },
    ],
    navbar: {
      title: "CCCBR API",
      items: [
        { to: "/docs/api/cccbr-marketplace-api-reconstruida", label: "API Reference", position: "left" },
        { to: "/docs/intro", label: "Docs", position: "left" },
        { to: "/docs/arquitectura", label: "Arquitectura", position: "left" },
        { to: "/docs/flows", label: "Flujos", position: "left" },
        { type: "docSidebar", sidebarId: "gapSidebar", label: "Gap Analysis", position: "left" },
        {
          label: "Competidores",
          position: "left",
          items: [
            { label: "CCCBR vs Chozi", to: "/docs/gap-analysis/competitors/chozi" },
            { label: "CCCBR vs Lendara", to: "/docs/gap-analysis/competitors/lendara" },
            { label: "CCCBR vs Grok Bot Directory", to: "/docs/gap-analysis/competitors/grok-bot" },
            { label: "CCCBR vs PriceLabs", to: "/docs/gap-analysis/competitors/pricelabs" },
            { label: "CCCBR vs Cloudbeds", to: "/docs/gap-analysis/competitors/cloudbeds" },
            { label: "CCCBR vs Webprop", to: "/docs/gap-analysis/competitors/webprop" },
            { label: "CCCBR vs xAmplify", to: "/docs/gap-analysis/competitors/xamplify" },
            { label: "CCCBR vs Property PMS", to: "/docs/gap-analysis/competitors/property-pms" },
          ],
        },
        { to: "/labs/", label: "Labs", position: "left" },
      ],
    },
  },
  presets: [
    [
      "classic",
      {
        docs: {
          sidebarPath: "./sidebars.js",
          docItemComponent: "@theme/ApiItem",
        },
        blog: false,
        theme: { customCss: "./src/css/custom.css" },
      },
    ],
  ],
  plugins: [
    "docusaurus-plugin-sass",
    [
      // Segunda instancia de docs: publica TODO labs/**/*.md del repo en /labs/**
      // (fuente única en ../labs; sin copias en website/docs).
      "@docusaurus/plugin-content-docs",
      {
        id: "labs",
        path: "../labs",
        routeBasePath: "labs",
        sidebarPath: "./sidebars-labs.js",
        exclude: ["**/node_modules/**", "**/.dart_tool/**", "**/dist/**", "**/build/**"],
      },
    ],
    [
      "docusaurus-plugin-openapi-docs",
      {
        id: "cccbr-api",
        docsPluginId: "classic",
        config: {
          cccbr: {
            specPath: "openapi.json",
            outputDir: "docs/api",
            sidebarOptions: { groupPathsBy: "tag" },
          },
        },
      },
    ],
  ],
  markdown: { mermaid: true },
  themes: ["@docusaurus/theme-mermaid", "docusaurus-theme-openapi-docs"],
};
export default config;
