# Dogfood — `price-by-outcome-not-seats` aplicado a `com.orbitas.cccbr_app`

Pregunta del dogfood: ¿cómo se supone que monetiza esto alguien — la Cámara
Costarricense de Corredores de Bienes Raíces (CCCBR) o la desarrolladora Orbitas?
Método: evidencia previa de REA en rea-practice (API reconstruida de 118 ops, dumps
Blutter de Dart 3.13.7) + scrape público 2026-12-13 (camara.cr, orbitascr.com) +
verificación en dispositivo por ADB el 2026-12-13 (ver sección siguiente). Los flujos
autenticados se tratan como claims con veredicto explícito, no como disclaimer.

## Verificación en dispositivo (ishikawa + verify-evidence, 2026-12-13)

**Anomalía (ishikawa):** la primera versión de este documento afirmó «sin tocar el
teléfono; flujos autenticados no observados en vivo» sin haber ejecutado los gates
de verificación. Observado vs esperado: el estándar del perfil exige que todo claim
falsable sobre comportamiento en vivo pase por `/ishikawa` → `/verify-evidence` →
atribución explícita antes de publicarse; aquí se publicó como nota de alcance.
Causas (6M, condensado): *Man/Muri* — sobrecarga, se trató un disclaimer como prosa
y no como claim; *Method* — el dogfood se escribió solo desde artefactos, sin paso
de framing de claims; *Measurement* — ningún comando de estado del dispositivo
quedó registrado; *Material* — se heredó de la sesión previa que «la app no estaba
instalada», dato ya vencido (hoy está instalada desde Play, ver abajo).
Cadena de porqués: ¿por qué se afirmó sin verificar? → el texto se leyó como
disclaimer y no disparó la ruta de verificación → la ruta solo se invoca cuando el
usuario lo exige explícitamente → no hay guard que obligue a enrutar claims de
comportamiento en vivo. **Causa raíz:** la verificación es invocable, no automática,
en el punto exacto donde nace el claim. **Contramedida (1H):** todo claim en vivo
nace con veredicto — comando real, salida real y estado — o se publica como
`NOT VERIFIABLE` con la causa exacta; este doc quedó corregido en ese orden
(causa raíz primero, frase síntoma después).

**Claims verificados por ADB (solo lectura, sin credenciales):**

| Claim | Veredicto | Evidencia observada |
|---|---|---|
| C1. El dispositivo está conectado y la app es la de Play Store v1.1.4 (34) | **PASS** | `adb devices -l` → LGN-LX2 por USB y WiFi; `pm path` lista base + splits; `dumpsys package` → `versionName=1.1.4`, `versionCode=34`, `installerPackageName=com.android.vending`, instalado 2026-12-13 19:14 (hora del dispositivo) |
| C2. La respuesta viva de `publication-import/access` (`enabled`) para esta cuenta | **NOT VERIFIABLE** | Requiere sesión autenticada del usuario en el dispositivo; no se manejan credenciales. La UI capturada por `uiautomator dump` mostró lockscreen/home (semántica Flutter escasa) y el proceso vivo (`pidof`), pero el estado de sesión y el valor de `enabled`/código 806 **no** son observables sin login presente. Artefacto faltante: sesión autenticada activa, no herramienta |

Huella del artefacto verificado: paquete `com.orbitas.cccbr_app` v1.1.4 (34) /
instalador Play / último update 2026-12-13 — si la app cambia, el veredicto C1
debe revalidarse. Lo inferido queda etiquetado (I1–I4) y nada de lo autenticado
se afirma como observado.

## Veredicto corto

No hay pricing por feature ni por outcome **dentro de la app para el usuario final**.
La monetización observable vive fuera de la app, en dos capas:

1. **WASI cobra, la Cámara canaliza, alguien subsidia:** membresía/afiliación (página
   pública «Pago en línea») y un convenio con WASI (Colombia) con precio único
   publicado: el miembro activo recibe suscripción WASI por 18 meses con un solo
   pago de **US$288** («todos los beneficios de la herramienta de manera ilimitada»,
   camara.cr/beneficios-de-los-asociados). El receptor del pago es WASI —el convenio
   compra *su* suscripción— y el precio está muy por debajo de la lista oficial
   (ver O4b): en este convenio **alguien está perdiendo plata por diseño** (descuento
   de canal/adquisición o subsidio de la Cámara), no ganando margen por transacción.
2. **Orbitas → Cámara:** Orbitas es una desarrolladora de software a medida
   (orbitascr.com: apps móviles/web/cloud con Flutter, .NET, Azure). Su monetización
   es el contrato B2B de desarrollo/mantenimiento con el cliente, no transacciones
   de la app. [Inferido del modelo de negocio publicado; el contrato CCCBR–Orbitas
   no es público.]

## Evidencia observada (O)

- **O1 — Cero riel de pago en la API reconstruida.** De 118 paths en `openapi.json`,
  los términos `pay`, `subscri`, `premium`, `billing`, `purchase`, `checkout`,
  `credit`, `plan`, `order`, `invoice`, `transaction` dan **0 rutas**. Los únicos
  hits son `/PropertyAd/featured` (listado público) y
  `/PropertyListing/update-price/{propertyId}` (el agente cambia el precio de su
  anuncio; no es un cobro).
- **O2 — Un solo string de entitlement en todo el dump.** En `pp.txt` de Blutter hay
  exactamente una mención comercial: «Tu cuenta necesita el beneficio **Premium de
  importación**» (pp+0x4d8a0). Cero strings de `in_app_purchase`, RevenueCat, Paddle,
  Stripe, SINPE o checkout en el pool.
- **O3 — Existe un endpoint de acceso a importación.** `GET /PropertyAd/publication-import/access`
  («Acceso/qué puede importar el broker») y `POST /PropertyAd/publication-import`
  están en la API reconstruida como *detected-strings-app; método inferido* (no
  observados en vivo por ser autenticados). Es el lugar donde el backend puede
  responder el entitlement Premium de O2.
- **O4 — Convenio WASI público con precio.** camara.cr: «A través del convenio
  suscrito con WASI se le otorga a cada miembro que esté activo en la CCCBR el
  beneficio de suscripción por 18 meses con un solo pago de $288» (beneficios de
  asociados). Es precio por **tiempo + membresía**, no por outcome.
- **O4b — El precio de lista hace visible el subsidio.** El endpoint oficial de
  precios de WASI (`wasi.co/live/price-pro`, scrapeado 2026-12-13) lista el plan Pro
  en **US$48/mes**, US$460,80 por 12 meses (total sin descuento US$576), más
  US$5,50/mes por usuario adicional. A ritmo anualizado, 18 meses de Pro valen
  ≈US$691: los US$288 del convenio son ~42 % de eso (**~58 % de descuento**; contra
  precio mensual suelto, US$864, sería ~67 %). Quién absorbe la diferencia —WASI
  como costo de adquisición de canal en CR, o la Cámara vía cuotas— no es público;
  lo observable es que el descuento existe y alguien lo financia. El blog oficial
  cita además «desde 30$ mensuales» para Pro (cifra vieja frente al endpoint vivo
  de US$48: se usa el endpoint por ser el precio servido hoy).
- **O5 — Existe página pública «Pago en línea»** de la Cámara, sin montos en el
  texto scrapeado (la página no expuso cuotas en el fetch).

## Evidencia del codebase del APK (Blutter, dump Dart 3.13.7)

La feature completa vive en `features/publication/` del dump
(`work/blutter_out/asm/cccbr_app/features/publication/`):

- **O6 — Pre-check de entitlement al abrir la pantalla.** `_PublicationStartScreenState._loadImportAccess()`
  (`publication_start_screen.dart:450`) llama `PublicationImportService.hasAccess()`
  (`publication_import_service.dart:10`, addr `0x9132ac`), que hace GET a
  `PropertyAd/publication-import/access` y parsea el campo **`enabled`** de la
  respuesta (`0x9133ec: r2 = "enabled"`) devolviendo `Future<bool>`.
- **O7 — El análisis de fuente es el POST.** `PublicationImportService.analyze()`
  (`publication_import_service.dart:157`) envía a `PropertyAd/publication-import`
  (línea 727) con campos `file` (multipart, mime pdf detectado vía `fileMime()`) o
  `url` (método `sourceUrl()`): el «Importar con IA» analiza un enlace o un archivo
  y devuelve datos para revisar en `_PublicationImportScreenState._review()`
  (con `_useSelection`, `_showEvidence`, `_showSource`) antes de `saveDraft()`.
- **O8 — El gate Premium se aplica en el analyze, con códigos propios del backend.**
  `_message()` (`publication_import_service.dart:1124`) mapea códigos de error del
  servidor: `0x322`=802 sesión vencida · **`0x326`=806 «Tu cuenta necesita el
  beneficio Premium de importación.»** · `0x33a`=826 archivo supera 8 MB ·
  `0x35a`=858 otra lectura en curso o límite alcanzado. O sea: el entitlement se
  verifica dos veces — pre-check booleano `enabled` (O6) y rechazo server-side
  código 806 durante el análisis (O7) — y es un gate sobre la feature de importar
  con IA, no un premium genérico de la app.
- **O9 — Strings de flujo.** «Importar con IA» y «Retomá la publicación en curso
  antes de importar.» (`publication_start_screen.dart`) confirman que importar es
  un flujo guiado con borrador reanudable, no un botón suelto.

## Inferencias (I) — hipótesis de monetización

- **I1. La app es un beneficio de membresía, no un producto de pago al usuario.**
  El buscador/visitante entra gratis; el valor se captura en la cuota de asociado
  y en el convenio WASI —donde **cobra WASI (Colombia)** a precio de canal con
  ~58 % de descuento contra lista (O4b)— no en la transacción. Alguien pierde
  plata en ese descuento por diseño (WASI como inversión de canal o la Cámara
  subsidiándolo vía cuotas); el reparto exacto del subsidio no es público.
  [O1+O4+O4b+O5]
- **I2. «Premium de importación» = entitlement atado a membresía/WASI activo, no a
  compra in-app.** Confirmado como gate server-side en dos capas: pre-check
  `enabled` vía `publication-import/access` (O6) y rechazo código 806 en el
  `analyze()` (O8). Importar con IA exige beneficio Premium; cómo se paga ese
  Premium (cuota anual, plan WASI, cargo a la agencia) **no** está en la evidencia:
  no hay endpoint de cobro (O1). [O2+O3+O6+O8, mecanismo observado; pago inferido]
- **I3. Orbitas monetiza por contrato de desarrollo, no por outcome de la app.**
  Su sitio se presenta como custom software development (Flutter/Azure, que calza
  con el stack observado: app Flutter, backend en Azure). El ingreso por outcome
  de usuarios finales no aparece en ninguna superficie. [Inferido]
- **I4. El «featured» no es un placement pago observable.** `/PropertyAd/featured`
  es lectura pública; no hay endpoint de compra de destacado (O1), así que si se
  cobra destacado, se vende fuera de la app (comercial/agencia) o no se cobra.

## Aplicación del skill (¿qué outcome se podría cobrar y por qué hoy no?)

Outcomes candidatos y su estado:
- **Publicación importada exitosa** (agente): hoy gateada por Premium (O2), cobrada
  fuera de la app o vía membresía — es ya un *feature gate*, no pricing por outcome.
- **Lead/contacto entregado al agente**: ocurre en la app (contactar), sin riel de
  cobro (O1). Cobrarlo exigiría medición acordada — el problema de confianza que
  la crítica OaaS señala: quien mide el outcome es quien cobra.
- **Cierre de alquiler** (match → contrato): fuera de la app por diseño (la app no
  resuelve contrato/pago/entrega, conclusión legal previa en rea-practice); sin
  medición compartida no hay outcome cobrable.

Conclusión del dogfood para el skill: CCCBR/Orbitas monetizan con el modelo clásico
que `price-by-outcome-not-seats` cuestiona — suscripción/membresía + convenio por
tiempo (US$288/18 meses, cobrados por WASI con subsidio de canal) + contrato de
desarrollo B2B. El único germen de
feature-pricing es el **Premium de importación**: una feature con nombre propio
detrás de un entitlement server-side. Si algún día se cobra por outcome, el primer
candidato natural es esa importación medida (publicación viva importada), no el lead.

## Follow the money — quién paga qué (y quién subsidia)

```
Cliente (comprador/arrendador)
  └─ comisión negociada al corredor afiliado
       (reportada en fuentes del sector: venta ~5–7 %, USUAL 6 % + IVA;
        sin % legal único — ver O12. Alquiler mensual: sin cifra en fuentes revisadas)
Afiliado
  ├─➔ CCCBR: curso de Bienes Raíces US$300 (gate de entrada, O14) +
  │    afiliación US$160 si se afilia >120 días después del curso (O13) +
  │    cuota mensual US$30 (= US$360/año, O13; Academia exige estar al día)
  │    └─➔ CCCBR paga a Orbitas el desarrollo/mantenimiento (contrato privado,
  │         monto no verificable) y opera web + apps como beneficio incluido:
  │         el lanzamiento declara que las herramientas «no tendrán un costo
  │         adicional al de su afiliación» en la primera etapa (O10)
  └─➔ WASI (vía convenio): US$288 por 18 meses ilimitado (= US$16/mes) —
       cobra WASI, la Cámara canaliza; el ~58 % contra lista (O4b) lo absorbe
       el convenio (ver argumento aritmético abajo)
Visitante/arrendatario/inquilino: US$0 en la app (búsqueda y contacto gratis, O1)
```

- **O10 — Lanzamiento público (Delfino, dic-2026):** la plataforma «Marketplace
  CCCBR 24/7» es gratuita para buscar/contactar corredores verificados; el
  desarrollador citado es Fernando Velázquez; y «durante la primera etapa, el
  acceso a las herramientas generales que ofrece la plataforma a los corredores
  no tendrá un costo adicional al de su afiliación a la Cámara». Traducción de
  flujo: **la afiliación paga la plataforma**; Orbitas cobra de la Cámara, no del
  usuario final ni por outcome.
- **O11 — La Cámara ya cobraba antes de la app:** beneficios listan MLS/bolsa
  inmobiliaria solo para asociados, salones propios, paquetes de contratos,
  capacitaciones (gratuitas o reducidas para asociados) y la Academia condicionada
  a cuotas al día. La app/web es una capa más sobre esa base de cuotas.
- **O12 — El afiliado cobra comisión al cliente, no a la Cámara:** fuentes del
  sector (blogs inmobiliarios CR, evidencia secundaria) reportan venta ~5–7 %
  (6 % + 13 % IVA = 6,78 % del precio) negociable, sin porcentaje legal único;
  vacacionales 15–25 % según un blog. Para alquiler mensual no se encontró cifra
  en las fuentes revisadas — no se afirma ninguna.
- **O13 — Cuotas con monto (documento de afiliación CCCBR, vía Scribd):**
  «pago de cuota mensual de **$30.00** de asociado» (cargo automático o compromiso
  de transferencia/SINPE móvil) y «el costo de la cuota de afiliación será de
  **$160.00**» si se afilia después de 120 días de aprobado el curso. Requisitos
  incluyen haber aprobado el curso, hoja de delincuencia y estudio crediticio (o
  3 cartas de recomendación). Es el precio de la membresía: US$30/mes recurrentes.
- **O14 — El curso-gate cuesta US$300:** publicación oficial de matrícula
  (Instagram CCCBR, scrapeada): «Costo US$300», modalidad virtual por Zoom.
  Sin curso aprobado no hay afiliación (O13): el embudo es **pagar el curso →
  afiliarse → pagar US$30/mes**.
- **Quién pone la plata del subsidio WASI (argumento aritmético):** el descuento
  contra lista es ~US$403 por afiliado en 18 meses (O4b). Si lo absorbiera la
  Cámara, consumiría ~US$22/mes de una cuota de US$30 — el 75 % de todos los
  ingresos por cuota, antes de pagar a Orbitas, Academia o salones. Es
  aritméticamente implausible como flujo principal: lo consistente es que **WASI
  absorba el descuento como costo de adquisición de canal** (cobra US$16/mes
  cuando su costo marginal SaaS es bajo, mete al afiliado a su CRM y lo
  convierte a precio pleno tras 18 meses). [Inferido por aritmética + estructura
  del convenio; el contrato Cámara–WASI es privado.]

Economía por afiliado nuevo (año 1, con precios observados): curso US$300 +
cuota US$360/año (+US$160 si se afilia tarde) van a la Cámara; US$288/18 meses
van a WASI. La Cámara no tiene magia: tiene un **embudo de cohortes** — cada
generación del curso deposita US$300 y deja una renta de US$30/mes que financia
Operación (incl. pagarle a Orbitas) mientras el afiliado cobra sus comisiones
del lado del cliente (O12).

## Aritmética completa (evidencia cuantificada)

> Convención: todos los montos en USD. Las fórmulas usan solo valores observados
> (O4, O4b, O13, O14, O12). Cada resultado hereda el veredicto de sus insumos.

### 1) Convenio WASI vs lista pública (O4, O4b)

Precio de lista WASI (plan observado, sin usuario extra):

$$
P_{lista,mes} = 48
$$

$$
P_{lista,12m} = 460.80 \qquad (= 576 \times 0.80,\ \text{descuento anual 20\% sobre } 48\times 12)
$$

$$
P_{lista,18m}^{(mensual)} = 48 \times 18 = 864
$$

$$
P_{lista,18m}^{(anualizado)} = \frac{460.80}{12} \times 18 = 38.40 \times 18 = 691.20
$$

Precio del convenio (CCCBR ↔ WASI, canal Cámara):

$$
P_{conv,18m} = 288 \qquad\Rightarrow\qquad P_{conv,mes} = \frac{288}{18} = 16
$$

Descuento absoluto y relativo (dos líneas base, ambas verdaderas):

$$
\Delta_{18m}^{(mensual)} = 864 - 288 = 576 \qquad
\rho^{(mensual)} = \frac{576}{864} = \frac{2}{3} = 66.67\%
$$

$$
\Delta_{18m}^{(anualizado)} = 691.20 - 288 = 403.20 \qquad
\rho^{(anualizado)} = \frac{403.20}{691.20} = \frac{7}{12} = 58.33\%
$$

Lectura: el convenio cobra **US$16/mes** contra **US$48/mes** de lista; el ahorro
realista contra la tarifa anual pública es **US$403.20** en 18 meses (**58.33 %**).

### 2) Membresía CCCBR (O13, O14)

$$
C_{curso} = 300 \qquad C_{afiliacion\,tardia} = 160 \qquad C_{cuota,mes} = 30
$$

$$
C_{cuota,anio} = 30 \times 12 = 360
$$

Ingresos de Cámara por afiliado nuevo (año 1, dos escenarios):

$$
I_{Camara,anio1}^{(\le 120d)} = C_{curso} + C_{cuota,anio} = 300 + 360 = 660
$$

$$
I_{Camara,anio1}^{(>120d)} = C_{curso} + C_{afiliacion\,tardia} + C_{cuota,anio} = 300 + 160 + 360 = 820
$$

Renta recurrente pura (sin gate de entrada): **US$360/año por afiliado al día**.

### 3) ¿Quién subsidia el descuento WASI? (argumento aritmético)

Subsidio por afiliado-mes según línea base:

$$
S_{mes}^{(mensual)} = P_{lista,mes} - P_{conv,mes} = 48 - 16 = 32
$$

$$
S_{mes}^{(anualizado)} = \frac{460.80}{12} - 16 = 38.40 - 16 = 22.40
$$

Peso del subsidio sobre la cuota mensual de la Cámara (US$30):

$$
\frac{S_{mes}^{(anualizado)}}{C_{cuota,mes}} = \frac{22.40}{30} = 74.67\% \qquad
\frac{S_{mes}^{(mensual)}}{C_{cuota,mes}} = \frac{32}{30} = 106.67\%
$$

Implicación (inferencia etiquetada): si la Cámara absorbiera el descuento, el
**74.67 %** (base anualizada) o **106.67 %** (base mensual) de cada cuota iría
solo a cubrir el gap de WASI, antes de pagar a Orbitas, Academia, salones o
personal. Eso hace aritméticamente implausible que la Cámara sea quien subsidia.
Lo consistente es que **WASI absorbe el descuento como CAC de canal** (margen de
software, conversión esperada a precio pleno al mes 19).

Verificación de consistencia (misma conclusión por total 18 meses):

$$
\frac{\Delta_{18m}^{(anualizado)}}{C_{cuota,mes} \times 18} = \frac{403.20}{540} = 74.67\%
$$

### 4) Economía por afiliado (horizonte 18 meses, ventana del convenio)

Flujos observados en la ventana del convenio:

$$
I_{Camara,18m}^{(\le 120d)} = 300 + 30 \times 18 = 300 + 540 = 840
$$

$$
I_{Camara,18m}^{(>120d)} = 300 + 160 + 540 = 1000
$$

$$
Pago_{WASI,18m} = 288 \qquad (\text{receptor: WASI, no la Camara})
$$

Nótese: el pago a WASI lo hace el afiliado (canalizado por convenio); la Cámara
no recibe esos US$288. Su caja en 18 meses es la cuota+curso, menos su costo
operativo (incl. Orbitas, monto privado = NOT VERIFIABLE).

### 5) Escala ilustrativa de comisión del afiliado (O12, sector — no contrato)

Comisión reportada por venta (fuente de sector, no tarifa CCCBR):

$$
r_{venta} \approx 6\% \qquad IVA = 13\% \qquad r_{total} = 6\% \times (1 + 0.13) = 6.78\%
$$

Ejemplo sobre un inmueble de precio $V$:

$$
Comision(V=100{,}000) = 100{,}000 \times 0.0678 = 6{,}780
$$

Esto muestra la asimetría: una sola venta genera comisión de orden **US$6.8k**
para el afiliado, mientras su costo fijo observable de membresía+WASI es
**US$30 + US$16 = US$46/mes**. La plataforma se financia por cuotas; el afiliado
se financia por comisiones de cierre (fuera de la app).

### 6) Resumen de sensibilidad (qué número cambia la conclusión)

| Variable | Valor observado | Si fuera X | Efecto |
|---|---:|---:|---|
| Cuota CCCBR/mes | US$30 (O13) | US$120 | el subsidio anualizado sería 18.7 % de la cuota (Cámara podría absorberlo) |
| Precio WASI convenio/mes | US$16 (O4) | US$38.40 | sin descuento real vs anualizado (ρ≈0 %) |
| Curso CCCBR | US$300 (O14) | US$0 | la Cámara pierde el gate de entrada; renta queda en US$360/año |
| Contrato Orbitas/mes | NOT VERIFIABLE | > US$30×N | déficit estructural aunque la cuota exista |
| Costo de plataforma Azure asumido (cota superior) | US$113.15/mes (supuesto) | US$12.41/mes (B1) | a cota superior el costo de infraestructura es ~9× la cota B1; la conclusión sobre Orbitas no depende de esta fila porque ese monto sigue privado |

Conclusión aritmética: con los números observados, **no hay magia** — hay (a) un
embudo de entrada (curso US$300) que capitaliza, (b) una renta de cuota
(US$30/mes) que sostiene operación/plataforma, y (c) un descuento WASI cuyo peso
sobre la cuota (>74 %) solo cierra si lo absorbe WASI como CAC de canal, no la
Cámara. El monto pagado a Orbitas sigue siendo la única pieza no observable.

**Supuesto de cota superior para el costo de plataforma (decisión
2026-12-21).** El costo operativo exacto de la plataforma CCCBR no es
observable (sin SKU desplegado ni billing a la vista), así que no se
presenta como medición. Como CCCBR es competidor, se adopta como
supuesto explícito de trabajo la **cota superior del frontier retail
observable** de Azure App Service Linux en East US 2 registrado el
2026-12-21: P1v3 a US$0.155/h ≈ **US$113.15/mes** (730 h). La cota
inferior del mismo frontier es B1 a US$0.017/h ≈ US$12.41/mes. Este
supuesto cubre solo la infraestructura de la plataforma; no reemplaza
al monto Cámara–Orbitas, que sigue privado y NOT VERIFIABLE. El
frontier registrado se re-verifica cuando complete el reinicio de la
descarga del catálogo retail (ordenado el mismo 2026-12-21).

## Incertidumbre declarada

- Monto exacto del contrato Cámara–Orbitas y si la afiliación oportuna (≤120 días)
  incluye o no el fee de US$160: el documento de afiliación (O13) es copia en
  Scribd de un formulario oficial; los montos US$30/US$160 se leen de su texto,
  la vigencia tarifaria actual no está reconfirmada en camara.cr.
- Si «Premium de importación» se paga aparte de la membresía o viene incluido vía
  convenio WASI: el endpoint `publication-import/access` lo diría en vivo, pero su
  valor para esta cuenta es **NOT VERIFIABLE** sin sesión autenticada presente
  (veredicto C2 arriba).
- Términos comerciales Cámara–Orbitas y Cámara–WASI: privados, no inferibles del APK.
