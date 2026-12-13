// Tema MUI del sitio (patrón según docusaurus-material-ui-template, licencia MIT):
// paleta propia derivada del azul de marca; el resto del chrome sigue en Docusaurus,
// pero las variables --mui-palette-* son la fuente de tokens para nuestro CSS.
import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  colorSchemes: {
    light: {
      palette: {
        primary: { main: "#202d59", light: "#38497f", dark: "#18213f" },
        background: { default: "#ffffff", paper: "#f5f7fa" },
      },
    },
    dark: {
      palette: {
        primary: { main: "#8ea2d8", light: "#b3c0e8", dark: "#5f76b8" },
        background: { default: "#12141c", paper: "#1b1f2a" },
      },
    },
  },
  cssVariables: {
    colorSchemeSelector: "data",
  },
  shape: {
    borderRadius: 6,
  },
  typography: {
    fontFamily: ["Roboto", "Arial", "sans-serif"].join(","),
  },
});

export default theme;
