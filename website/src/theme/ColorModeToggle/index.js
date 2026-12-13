// Puente Docusaurus <-> MUI: cuando cambia el toggle de Docusaurus,
// se refleja en el esquema de color de MUI (mismo patrón del template).
import React, { useEffect } from "react";
import ColorModeToggle from "@theme-original/ColorModeToggle";
import { useColorScheme } from "@mui/material/styles";

export default function ColorModeToggleWrapper(props) {
  const { setMode } = useColorScheme();
  const { value } = props;

  useEffect(() => {
    setMode(value);
  }, [value, setMode]);

  return <ColorModeToggle {...props} />;
}
