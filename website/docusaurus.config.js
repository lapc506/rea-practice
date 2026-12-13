// @ts-check
const config = {
  title: "CCCBR Marketplace — API reconstruida",
  tagline: "Documentación de la API detectada por ingeniería inversa (app Flutter + web)",
  url: "https://example.invalid",
  baseUrl: "/",
  favicon: "img/favicon.ico",
  organizationName: "rea-practice",
  projectName: "cccbr-api",
  themeConfig: {
    navbar: {
      title: "CCCBR API",
      items: [
        { to: "/docs/intro", label: "Documentación", position: "left" },
        { to: "/docs/endpoints/catalogs", label: "Catálogos públicos", position: "left" },
        { to: "/docs/endpoints/propertyads", label: "PropertyAd", position: "left" },
        { to: "/docs/endpoints/auth-chat-crm", label: "Auth · Chat · CRM", position: "left" },
      ],
    },
  },
  presets: [
    [
      "classic",
      {
        docs: { sidebarPath: "./sidebars.js" },
        blog: false,
        theme: { customCss: "./src/css/custom.css" },
      },
    ],
  ],
};
export default config;
