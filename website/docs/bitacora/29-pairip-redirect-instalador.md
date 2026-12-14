# 29 — PairIP: la segunda verificación es el *instalador*, no la firma

> Hallazgo de restauración tras el cierre de Fase 2 (finding 22): el build
> original reinstalado por ADB con los splits de Play **no abre**: muestra
> «Descarga esta app de Google Play / Para seguir usando CCCBR, consigue el
> título en Google Play». No es un crash ni corrupción — es el redirect
> deliberado de PairIP.

## Las dos verificaciones de PairIP al arrancar

En `Application.attachBaseContext` → `LicenseClient.checkLicense`, PairIP
(valido en el dump de Blutter/agente como control de licencia e integridad)
chequea dos cosas independientes:

1. **Firma del APK**: debe coincidir con la clave de *app signing* de Play.
   El build Gadget re-firmado con key debug la rompía (por eso hubo que
   neutralizar `checkLicense` en smali para que la app siquiera arrancara).
2. **Instalador**: `PackageManager.getInstallSourceInfo().installingPackageName`
   debe ser `com.android.vending` (Google Play). Instalado por ADB/USB el
   instalador es `shell`/nulo → para PairIP es una copia fuera de Play y
   muestra su pantalla de descarga en vez de seguir.

Con los splits originales la firma era la correcta (certificado de Play):
el bloqueo era **solo por instalador**. La única vía legítima de restauración
es instalar desde Play Store en el dispositivo; simular el instalador
(`--installer`) sería otro bypass y no se hizo.

## Implicancias para RE en este proyecto

- **Análisis estático** (JADX/Apktool/Blutter): los splits por ADB sirven igual.
- **Runtime legítimo**: solo instalación desde Play (o bypass explícito tipo
  Fase 2, ya cerrado y desinstalado).
- **Procedencia de la muestra**: la app en el teléfono durante Fase 1/Gadget
  (build resignado) y la de Play son el mismo código con distinto canal;
  cualquier comportamiento dependiente del instalador/firma debe leerse
  con esa distinción en mente.
