# Packet pricelabs-inventory — Scrape exhaustivo de la lista de integraciones de PriceLabs

## Contexto (standalone)
- Repo: rea-practice. El slice PRM previo (`website/docs/labs/prm-research/03-pricelabs.md`)
  solo contó los nombres del JSON embebido (~243) y tomó una muestra: **nunca se
  inventariaron ni clasificaron todos**, ni se scrapearon los potenciales competidores.
- Tu tarea cierra eso: inventario completo clasificado + scrape de TODOS los potenciales.
- La evidencia **nace directo en Docusaurus** (nada en `labs/` fuera del sitio):
  - Salida principal: `website/docs/labs/competitors-research/07-pricelabs-inventory.md`
  - Derivados tabulares: `website/docs/labs/competitors-research/raw/pricelabs-inventory.csv`
    (+ script de extracción si lo creás, en `labs/competitors-research/` NO: en `/tmp/opencode/pricelabs-inv/`)

## Fuente (única)
- https://hello.pricelabs.co/es/integrations/

## Método obligatorio
1. Scrapling primero (`work/scrapling-venv/bin/python`, Fetcher; StealthyFetcher si bloquea):
   descargá el HTML fresco y parseá el JSON embebido (mismo método que el slice previo).
   Guardá el HTML/JSON crudo SOLO en `/tmp/opencode/pricelabs-inv/` (no en el repo).
   Reconciliá el total: nombres únicos extraídos vs. categorías declaradas en el payload
   (referencia previa: short-term-rentals ~130, hotels ~91, hostels ~5, mid-term-rentals ~4;
   verificá los números actuales y reportá diferencias). Cero invención: si un nombre no
   trae URL/categoría en el payload, decilo en la tabla.
2. **Inventario completo** (las ~243): tabla con `nombre | categoría(s) del payload |
   tipo inferido | ¿potencial competidor CCCBR/PRM? | motivo`. Tipo inferido solo desde
   nombre/categoría/payload (PMS de alquiler vacacional, PMS hotelero, channel manager,
   PMS de largo/mediano plazo, otro). Criterio de potencial (documentalo): software de
   gestión de alquiler para hosts/agencias/propietarios (categorías short-term o
   mid-term del payload), excluyendo hoteleros/hostels puros y channel-only si es
   distinguible; ante la duda, marcar `potencial?` con motivo en vez de excluir en silencio.
3. **Scrape de TODOS los potenciales**: por cada uno, fetch de su homepage pública
   (Scrapling Fetcher, delay ≥1 s entre requests, máx. reintento x2; si bloquea, intento
   Stealthy/multi-source una vez y documentar el fallo). Extraé: dominio, título/H1,
   pitch de 1 línea, señales de largo/mediano plazo (grep: monthly, long-term, mid-term,
   tenant, lease, deposit) con sí/no/no-verificable, y región/LATAM visible si aparece.
   Sin login, sin formularios, sin seguir a pricing/paywalls con datos. Si el homepage
   redirige o está caído, registrarlo y seguir (no trabar el lote).
4. CSV derivado con las mismas columnas + dominio + señales, ordenado por categoría/nombre.

## Entregable: 07-pricelabs-inventory.md (español)
1. Resumen ejecutivo (≤6 bullets): total reconciliado, potenciales detectados, cuántos
   scrapeados OK/fallidos, y cuáles son los 10 más relevantes para CCCBR (con motivo).
2. Método: fuente, fecha, técnica, script (ruta en /tmp), criterio de potencial.
3. Conteo por categoría (tabla payload vs. extraído).
4. **Los potenciales** (tabla completa): nombre | dominio | tipo | pitch 1 línea |
   largo/mediano plazo: sí/no/? | LATAM visible: sí/no/?
5. **El resto de la lista** (tabla compacta de no-potenciales con motivo de exclusión).
6. Señales para el gap CCCBR: qué capacidades aparecen en los potenciales que CCCBR no
   tiene (solo desde lo scrapeado; sin inferencias de pricing real si no se vio).
7. Límites (bloqueos, JS-only, clasificaciones dudosas). Veredicto 3 líneas.
   Cerrar con `PRICELABS_INVENTORY_DONE`.
No edites otros archivos del repo. Sin credenciales. Sin tocar teléfono/app CCCBR.
