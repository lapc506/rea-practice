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
    },
    navbar: {
      title: "CCCBR API",
      items: [
        { to: "/docs/intro", label: "Documentación", position: "left" },
        { to: "/docs/endpoints/catalogs", label: "Catálogos públicos", position: "left" },
        { to: "/docs/endpoints/propertyads", label: "PropertyAd", position: "left" },
        { to: "/docs/endpoints/auth-chat-crm", label: "Auth · Chat · CRM", position: "left" },
        { to: "/docs/api/cccbr-marketplace-api-reconstruida", label: "API Reference", position: "left" },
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
  themes: ["docusaurus-theme-openapi-docs"],
};
export default config;
