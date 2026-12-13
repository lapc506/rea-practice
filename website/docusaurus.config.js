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
        { to: "/docs/api/get-category-get-all", label: "Catálogos públicos", position: "left" },
        { to: "/docs/api/get-propertyad-smart-search", label: "PropertyAd", position: "left" },
        { to: "/docs/api/post-auth-login", label: "Auth · Chat · CRM", position: "left" },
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
