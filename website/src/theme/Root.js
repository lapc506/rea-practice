// Root global swizzled (patrón del template MUI para Docusaurus):
// monta el ThemeProvider de MUI sobre toda la app y siembra el esquema
// de color en dark por default (sincronizado luego por ColorModeToggle).
import React from "react";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import { ThemeProvider } from "@mui/material/styles";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";
import theme from "@site/src/components/MuiTheme";

export default function Root({ children }) {
  return (
    <>
      <InitColorSchemeScript defaultMode="dark" />
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    </>
  );
}
