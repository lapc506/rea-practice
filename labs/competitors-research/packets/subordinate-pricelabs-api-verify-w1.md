# Subordinate — PriceLabs potentials API/PRM verification wave 1

You are ONE implementer worker for ONE batch. Do not dispatch subagents. Do not commit or push.

## Cwd and inputs
- Cwd: `/home/kvttvrsis/Documentos/GitHub/lapc506/rea-practice`
- Input CSV: `website/docs/labs/competitors-research/raw/pricelabs-inventory.csv` (191 rows).
- Batch: rows where `potencial` is `sí` or `?`, in CSV order, FIRST 15 only.
- Existing method record: `website/docs/labs/competitors-research/07-pricelabs-inventory.md` (Scrapling venv at `work/scrapling-venv/bin/python`).

## Task
For each vendor in the batch, verify with public web evidence:
1. **Real type**: is it a property/rental management software (PRM/PMS)?
   Rubric verdicts (pick exactly one):
   - `prm-confirmado` — manages rental properties/units AND bookings/reservations/calendar (owner/agent product for rentals)
   - `long-term-pm` — long-term property management (leases/tenants/owners) without short-stay booking core
   - `channel-manager-solo` — distribution/channel sync without being the system of record for reservations
   - `pricing-solo` — revenue/pricing engine only
   - `hotel-pms` — hotel property system, not rental-agency PRM
   - `otro` — other (name it in notes)
   - `no-verificable` — public evidence insufficient (say what was missing)
2. **Public API docs**: find official API/developer docs from the vendor domain (homepage links, `/api`, `/docs`, `/developers`, sitemap; Scrapling Fetcher, delay >=1s, public pages only, no login/forms/paywalls). Record docs URL and whether API is public/self-serve, partner-only, or none found.
3. **Relevant endpoints** if docs are public: quote endpoint/resource names for properties/units, availability/calendar, reservations, pricing, owners/payouts, webhooks (only what the docs literally show).

## Output
- `website/docs/labs/competitors-research/raw/pricelabs-api-verify-w1.csv` with columns:
  `nombre,dominio,tipo_verificado,docs_url,api_acceso,recursos_api,evidencia_cita,estado`
  (`api_acceso` in `publica|partner|sin-api-encontrada|no-verificable`; `evidencia_cita` = short verbatim quote or endpoint list from the fetched page).
- Packet `website/docs/labs/competitors-research/packets/08-pricelabs-api-verify-w1.md`: method, per-vendor verdict table, failures honestly recorded (403/JS-only/no-docs), count reconciliation (15/15 rows).
- Evidence notes inside the packet; raw HTML only under /tmp (never in repo). No credentials, no login, no forms.

## Stopping conditions
Stop and report if the Scrapling venv is unusable, a domain cannot be discovered without guessing (record `no-verificable`, do not invent), or evidence contradicts the rubric. Never claim PRM/API capability beyond fetched public pages.
