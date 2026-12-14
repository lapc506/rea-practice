// @ts-check
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

const config = {
  future: { faster: true, v4: true },
  title: "CCCBR Marketplace — API reconstruida",
  tagline: "Documentación de la API detectada por ingeniería inversa (app Flutter + web)",
  url: "https://lapc506.github.io",
  baseUrl: "/rea-practice/",
  favicon: "img/favicon.ico",
  organizationName: "lapc506",
  projectName: "rea-practice",
  themeConfig: {
    colorMode: {
      defaultMode: "dark",
      disableSwitch: false,
      respectPrefersColorScheme: false,
    },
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
        { type: "docSidebar", sidebarId: "apiSidebar", label: "API Reference", position: "left" },
        { type: "docSidebar", sidebarId: "ingenieriaSidebar", label: "Ingeniería", position: "left" },
        { type: "docSidebar", sidebarId: "gapSidebar", label: "Gap Analysis", position: "left" },
        { type: "docSidebar", sidebarId: "bitacoraSidebar", label: "Bitácora", position: "left" },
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
          remarkPlugins: [remarkMath],
          rehypePlugins: [rehypeKatex],
        },
        blog: false,
        theme: { customCss: "./src/css/custom.css" },
      },
    ],
  ],
  stylesheets: [
    {
      href: "https://cdn.jsdelivr.net/npm/katex@0.16.47/dist/katex.min.css",
      type: "text/css",
    },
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
