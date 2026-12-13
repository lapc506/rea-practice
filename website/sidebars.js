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
};
export default sidebars;
