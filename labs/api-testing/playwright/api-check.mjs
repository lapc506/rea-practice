// Dogfood: verificacion en vivo con Playwright APIRequestContext (playwright-core).
// Solo GET de lectura, sin credenciales, contra https://cccbr-prod-api.azurewebsites.net/api
// Segun packet: labs/api-testing/packets/playwright.md y website/openapi.json
// Uso: node api-check.mjs   (exit != 0 si algun check FAIL)
// Salida: consola + results.json (evidencia estructurada junto a este script).

import { request } from 'playwright-core';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE_URL = 'https://cccbr-prod-api.azurewebsites.net/api';
const here = dirname(fileURLToPath(import.meta.url));

const results = [];

function record(n, id, endpoint, expected, pass, status, real, detail = '') {
  const r = { n, id, endpoint, expected, pass: Boolean(pass), status, real, detail };
  results.push(r);
  const tag = r.pass ? 'PASS' : 'FAIL';
  console.log(`[${tag}] #${n} ${id} GET ${endpoint}`);
  console.log(`       expected: ${expected}`);
  console.log(`       real:     status=${status} | ${real}${detail ? ` | ${detail}` : ''}`);
  return r;
}

function isNum(v) {
  return typeof v === 'number' && Number.isFinite(v);
}

function short(v, max = 600) {
  const s = typeof v === 'string' ? v : JSON.stringify(v);
  if (s === undefined) return String(v);
  return s.length > max ? `${s.slice(0, max)}...[truncado, ${s.length} chars]` : s;
}

function stringValues(item) {
  if (!item || typeof item !== 'object') return [];
  return Object.values(item).filter((v) => typeof v === 'string');
}

async function main() {
  const startedAt = new Date().toISOString();
  console.log(`Playwright APIRequestContext dogfood`);
  console.log(`baseURL: ${BASE_URL}`);
  console.log(`startedAt: ${startedAt}`);
  console.log(`node: ${process.version}\n`);

  // OJO join: un path que empieza con "/" se resuelve contra el origen y
  // descarta el segmento "/api" del baseURL (corrida 1: todo 404
  // "Cannot GET /Category/get-all"). Por eso baseURL lleva "/" final y
  // get() quita la "/" inicial para resolver siempre bajo /api/.
  const context = await request.newContext({
    baseURL: `${BASE_URL}/`,
    extraHTTPHeaders: { Accept: 'application/json' },
    timeout: 30000,
  });

  async function get(pathOrUrl) {
    const rel = String(pathOrUrl).replace(/^\//, '');
    const res = await context.get(rel, { headers: { Accept: 'application/json' } });
    const status = res.status();
    const text = await res.text();
    let body = null;
    try {
      body = JSON.parse(text);
    } catch {
      body = null;
    }
    return { status, text, body };
  }

  try {
    // 1. Category
    {
      const expected = '200, array len 59, contiene {id_Category:23, name:Apartamento}';
      try {
        const { status, body, text } = await get('/Category/get-all');
        const isArr = Array.isArray(body);
        const found = isArr
          ? body.find((i) => i && i.id_Category === 23 && i.name === 'Apartamento')
          : undefined;
        const by23 = isArr ? body.find((i) => i && (i.id_Category === 23 || i.id === 23)) : undefined;
        const real = `array=${isArr} len=${isArr ? body.length : 'n/a'} apartamento23=${found ? short(found) : 'NO'} itemId23=${by23 ? short(by23) : 'NO'} firstItem=${isArr && body[0] ? short(body[0]) : short(body ?? text)}`;
        record(1, '1-Category', '/Category/get-all', expected, status === 200 && isArr && body.length === 59 && Boolean(found), status, real, `bodyType=${Array.isArray(body) ? 'array' : typeof body}`);
      } catch (e) {
        record(1, '1-Category', '/Category/get-all', expected, false, null, `error: ${e.message}`);
      }
    }

    // 2. Catalogos chicos (cada uno es una asercion)
    const catalogs = [
      ['2a-Amenity', '/Amenity/get-all', 9],
      ['2b-LandUse', '/LandUse/get-all', 18],
      ['2c-Service', '/Service/get-all', 6],
      ['2d-PropertyStatus', '/PropertyStatus/get-all', 6],
    ];
    for (const [id, endpoint, expectedLen] of catalogs) {
      const expected = `200, array len ${expectedLen}`;
      try {
        const { status, body, text } = await get(endpoint);
        const isArr = Array.isArray(body);
        const names = isArr ? body.map((i) => (i && typeof i === 'object' ? (i.name ?? i.description ?? null) : i)) : null;
        const real = `array=${isArr} len=${isArr ? body.length : 'n/a'} names=${names ? short(names, 400) : short(body ?? text)} firstItem=${isArr && body[0] ? short(body[0]) : ''}`;
        record(2, id, endpoint, expected, status === 200 && isArr && body.length === expectedLen, status, real);
      } catch (e) {
        record(2, id, endpoint, expected, false, null, `error: ${e.message}`);
      }
    }

    // 3. Mode
    {
      const expected = '200 (implicito), contiene Venta y Alquiler';
      try {
        const { status, body, text } = await get('/Mode/get-all');
        const isArr = Array.isArray(body);
        const vals = isArr ? body.flatMap((i) => stringValues(i)) : [];
        const hasVenta = vals.includes('Venta');
        const hasAlquiler = vals.includes('Alquiler');
        const real = `array=${isArr} len=${isArr ? body.length : 'n/a'} hasVenta=${hasVenta} hasAlquiler=${hasAlquiler} body=${short(body ?? text, 500)}`;
        record(3, '3-Mode', '/Mode/get-all', expected, status === 200 && hasVenta && hasAlquiler, status, real);
      } catch (e) {
        record(3, '3-Mode', '/Mode/get-all', expected, false, null, `error: ${e.message}`);
      }
    }

    // 4. Exchange rate
    {
      const expected = '200, buyRate/sellRate numericos > 0';
      try {
        const { status, body, text } = await get('/exchange-rate/current');
        const ok =
          status === 200 &&
          body &&
          typeof body === 'object' &&
          isNum(body.buyRate) &&
          isNum(body.sellRate) &&
          body.buyRate > 0 &&
          body.sellRate > 0;
        const real = `buyRate=${body?.buyRate} sellRate=${body?.sellRate} body=${short(body ?? text, 500)}`;
        record(4, '4-ExchangeRate', '/exchange-rate/current', expected, ok, status, real);
      } catch (e) {
        record(4, '4-ExchangeRate', '/exchange-rate/current', expected, false, null, `error: ${e.message}`);
      }
    }

    // 5. Provinces
    {
      const expected = '200, 7 provincias, una Heredia con cantones no vacio';
      try {
        const { status, body, text } = await get('/location/provinces');
        const isArr = Array.isArray(body);
        const names = isArr
          ? body.map((p) => {
              if (!p || typeof p !== 'object') return p;
              return p.name ?? p.province ?? stringValues(p)[0] ?? null;
            })
          : null;
        const heredia = isArr
          ? body.find((p) => p && typeof p === 'object' && stringValues(p).includes('Heredia'))
          : undefined;
        const cantons = heredia ? (heredia.cantons ?? heredia.cantones ?? null) : null;
        const cantonCount = Array.isArray(cantons) ? cantons.length : 'n/a';
        const real = `array=${isArr} len=${isArr ? body.length : 'n/a'} names=${names ? short(names, 400) : short(body ?? text)} herediaKeys=${heredia ? Object.keys(heredia).join(',') : 'NO'} herediaCantons=${cantonCount} herediaFirstCanton=${Array.isArray(cantons) && cantons[0] ? short(cantons[0], 300) : 'n/a'}`;
        record(5, '5-Provinces', '/location/provinces', expected, status === 200 && isArr && body.length === 7 && Boolean(heredia) && Array.isArray(cantons) && cantons.length > 0, status, real);
      } catch (e) {
        record(5, '5-Provinces', '/location/provinces', expected, false, null, `error: ${e.message}`);
      }
    }

    // 6. Catalog counts (sin params)
    {
      const expected = '200, claves all/featured/new/promotion numericas';
      try {
        const { status, body, text } = await get('/PropertyAd/catalog-counts');
        const keys = ['all', 'featured', 'new', 'promotion'];
        const ok = status === 200 && body && typeof body === 'object' && keys.every((k) => isNum(body[k]));
        const real = `all=${body?.all} featured=${body?.featured} new=${body?.new} promotion=${body?.promotion} body=${short(body ?? text, 500)}`;
        record(6, '6-CatalogCounts', '/PropertyAd/catalog-counts', expected, ok, status, real);
      } catch (e) {
        record(6, '6-CatalogCounts', '/PropertyAd/catalog-counts', expected, false, null, `error: ${e.message}`);
      }
    }

    // 7. Active categories con filtros
    {
      const endpoint = '/PropertyAd/active/categories?brandIds=1&province=Heredia&typeOperation=Alquiler';
      const expected = '200, counts["23"] presente >= 1';
      try {
        const { status, body, text } = await get(endpoint);
        const counts = body && typeof body === 'object' ? body.counts : undefined;
        const c23 = counts && typeof counts === 'object' ? counts['23'] : undefined;
        const ok = status === 200 && isNum(c23) && c23 >= 1;
        const real = `total=${body?.total} counts keys=${counts && typeof counts === 'object' ? Object.keys(counts).length : 'n/a'} counts["23"]=${c23} body=${short(body ?? text, 800)}`;
        record(7, '7-ActiveCategories', endpoint, expected, ok, status, real);
      } catch (e) {
        record(7, '7-ActiveCategories', endpoint, expected, false, null, `error: ${e.message}`);
      }
    }

    // 8. Smart search (descubrimiento de forma)
    {
      const endpoint =
        '/PropertyAd/smart-search?page=1&pageSize=15&sortBy=price-low&typeOperation=Alquiler&categoryIds=23&brandIds=1&province=Heredia';
      const expected = '200; registrar claves top-level y cantidad de items (sin asumir esquema)';
      try {
        const { status, body, text } = await get(endpoint);
        let topKeys = [];
        let arrayFields = {};
        let scalarFields = {};
        let itemCount = null;
        let firstItemKeys = null;
        let firstItem = null;

        if (Array.isArray(body)) {
          topKeys = [`<array len=${body.length}>`];
          itemCount = body.length;
          firstItem = body[0] ?? null;
        } else if (body && typeof body === 'object') {
          topKeys = Object.keys(body);
          for (const [k, v] of Object.entries(body)) {
            if (Array.isArray(v)) {
              arrayFields[k] = v.length;
              if (firstItem === null && v.length > 0) {
                firstItem = v[0];
                itemCount = v.length;
              }
            } else if (v !== null && typeof v === 'object') {
              arrayFields[k] = `<objeto keys=${Object.keys(v).join(',')}>`;
              // Buscar array anidado de un nivel (p. ej. data.items)
              for (const [nk, nv] of Object.entries(v)) {
                if (Array.isArray(nv)) {
                  arrayFields[`${k}.${nk}`] = nv.length;
                  if (firstItem === null && nv.length > 0) {
                    firstItem = nv[0];
                    itemCount = nv.length;
                  }
                }
              }
            } else {
              scalarFields[k] = v;
            }
          }
          if (itemCount === null) {
            // Candidatos comunes por si el array no fue el primero detectado
            for (const cand of ['items', 'data', 'results', 'ads', 'propertyAds', 'properties', 'list', 'content', 'records']) {
              if (Array.isArray(body[cand])) {
                itemCount = body[cand].length;
                firstItem = body[cand][0] ?? null;
                break;
              }
            }
          }
        }
        if (firstItem && typeof firstItem === 'object') firstItemKeys = Object.keys(firstItem);
        const real = `topLevelKeys=[${topKeys.join(', ')}] itemCount=${itemCount} arrayFields=${short(arrayFields, 500)} scalarFields=${short(scalarFields, 400)} firstItemKeys=${firstItemKeys ? firstItemKeys.join(',') : 'n/a'} firstItem=${firstItem ? short(firstItem, 600) : 'n/a'} bodyPreview=${short(body ?? text, 800)}`;
        record(8, '8-SmartSearch', endpoint, expected, status === 200, status, real);
      } catch (e) {
        record(8, '8-SmartSearch', endpoint, expected, false, null, `error: ${e.message}`);
      }
    }

    // 9. Brokers/me sin token
    {
      const expected = '401 o 403 sin token (FAIL si 200)';
      try {
        const { status, body, text } = await get('/brokers/me');
        const ok = status === 401 || status === 403;
        const real = `body=${short(body ?? text, 500)}`;
        record(9, '9-BrokersMeNoToken', '/brokers/me', expected, ok, status, real);
      } catch (e) {
        record(9, '9-BrokersMeNoToken', '/brokers/me', expected, false, null, `error: ${e.message}`);
      }
    }

    // 10. Ruta inexistente
    {
      const expected = '404 con forma {message, statusCode}';
      try {
        const { status, body, text } = await get('/ruta-no-existe-dogfood');
        const ok =
          status === 404 &&
          body &&
          typeof body === 'object' &&
          typeof body.message === 'string' &&
          typeof body.statusCode === 'number';
        const real = `body=${short(body ?? text, 500)}`;
        record(10, '10-NotFound', '/ruta-no-existe-dogfood', expected, ok, status, real);
      } catch (e) {
        record(10, '10-NotFound', '/ruta-no-existe-dogfood', expected, false, null, `error: ${e.message}`);
      }
    }
  } finally {
    await context.dispose();
  }

  const pass = results.filter((r) => r.pass).length;
  const fail = results.length - pass;
  const finishedAt = new Date().toISOString();
  const summary = { startedAt, finishedAt, baseURL: BASE_URL, total: results.length, pass, fail, results };
  writeFileSync(join(here, 'results.json'), JSON.stringify(summary, null, 2) + '\n');
  console.log('');
  console.log(`SUMMARY total=${results.length} pass=${pass} fail=${fail} (10 checks numerados; #2 desglosado en 4 aserciones = 13 aserciones)`);
  console.log(`finishedAt: ${finishedAt}`);
  console.log(`results.json escrito junto a api-check.mjs`);
  if (fail > 0) process.exitCode = 1;
}

main().catch((e) => {
  console.error(`FATAL: ${e.stack ?? e.message}`);
  process.exitCode = 1;
});
