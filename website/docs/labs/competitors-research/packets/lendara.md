# Packet lendara — Lendara Protocol: ejemplo real-estate-rental (GitBook)

## Contexto (standalone)
- Repo: rea-practice (inspección CCCBR, marketplace inmobiliario CR de alquiler/venta).
  Buscamos gaps de competidores/protocolo vs CCCBR (sin contrato/pago/depósito; pierde de
  WASI: `private_area`/unidades, `for_transfer`, dual venta+alquiler, fotos 360,
  owner/comisión, `id_property` externo).
- Tu slice: SOLO el ejemplo/doc de rental de Lendara. Determiná qué es Lendara
  (protocolo on-chain, API, SDK, lending...) desde la propia documentación.

## Fuente (única, raíz del ejemplo)
- https://lendaraprotocol.gitbook.io/lendara/examples/real-estate-rental
  (seguí solo enlaces hermanos dentro de ese ejemplo/sección si GSAP/GitBook los muestra;
  no crawlees todo el GitBook).

## Método (inspección de API calls — obligatorio)
1. Scrapling (`work/scrapling-venv/bin/python`, StealthyFetcher si GitBook SPA lo exige)
   y/o Chrome DevTools MCP: `navigate`, network idle, `list_network_requests` para ver qué
   API sirve el contenido (GitBook API/JSON) — registrá hosts/paths observados, sin tokens.
2. Extraé el texto completo del ejemplo a
   `website/docs/labs/competitors-research/lendara/raw/` (md/txt) y los fragmentos de código tal cual
   (requests/cURLs/SDK calls con método, URL, headers nombrados — redactar valores de claves).
3. Si el ejemplo muestra llamadas ejecutables (API pública de demo), NO las ejecutes con
   credenciales ni mutaciones: solo transcribí método/URL/body de ejemplo de la doc.
   PROHIBIDO: wallets, firmas, transacciones, faucets, login. Solo lectura documental.
4. Chrome MCP snapshot/`evaluate_script` para sortear SPA si Scrapling trae shell vacío:
   documentá qué técnica funcionó.

## Entregable: website/docs/labs/competitors-research/lendara/RESULTADOS.md (español)
1. Resumen ejecutivo (≤5 bullets): qué es Lendara en 2 líneas según la doc.
2. Método/fuentes: tabla técnica | evidencia | artefacto; hosts API observados.
3. Ejemplo rental paso a paso: actores, secuencia de llamadas (método+path+body ejemplo),
   estados del alquiler/escrow/pago si existen, red/chain/contratos nombrados.
4. Modelo de datos del ejemplo (propiedad, renta, depósito, inquilino/propietario,
   comisión/fees, token/moneda, id externo) vs gap CCCBR campo a campo.
5. Madurez: ¿mainnet/testnet/demo? ¿requiere llaves/wallet? claims vs lo verificable.
6. Límites. Veredicto 3 líneas (¿competidor real para CCCBR o protocolo adyacente?).
   `LENDARA_DONE`. No edites otros archivos. Sin credenciales ni transacciones.
