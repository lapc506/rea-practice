# Packet — Worker C: Dart test_api + Dio (dogfood desde el stack de la APK)

## Objetivo
Verificar la API reconstruida (`website/openapi.json`) desde un cliente **Dart/Dio análogo al de
la app Flutter**, usando el framework de tests de Dart (`package:test`, que expone la API de
`package:test_api` — https://pub.dev/packages/test_api). Esto prueba los endpoints con la misma
confianza de transporte que la APK (Dio), no con Node.

## Alcance (restricciones duras)
- **Solo** podés crear/modificar archivos bajo `website/docs/labs/api-testing/dart/`.
- Solo GET públicos/de lectura listados abajo. Sin credenciales reales, sin POST/escrituras.
- Dart disponible: `~/flutter/bin/dart` (SDK 3.13.4). Usá ese binario en cada shell:
  `export PATH="$HOME/flutter/bin:$PATH"`.

## Proyecto a crear
- `pubspec.yaml`: package Dart puro (no Flutter), deps: `dio` (misma familia que la app),
  dev_dependency: `test` (re-exporta test_api). `dart pub get`.
- Cliente compartido `DioClient`-like en el test: `Dio(BaseOptions(baseUrl:
  'https://cccbr-prod-api.azurewebsites.net/api', headers: {'Accept':'application/json'}))`
  (sin token: los checks públicos no lo requieren).

## Checks (`test/api_dogfood_test.dart`, con `test()`/`expect()` de package:test)
1. `GET /Category/get-all` → 200, lista de 59, mapea con un modelo local
   `CategoryOption.fromJson` (campos `id_Category/name/isActive`, como el de la app) y
   encuentra Apartamento con id 23.
2. `GET /Mode/get-all` → descripciones contienen Venta y Alquiler.
3. `GET /exchange-rate/current` → buyRate/sellRate > 0.
4. `GET /PropertyAd/active/categories?brandIds=1&province=Heredia&typeOperation=Alquiler`
   → 200; `counts["23"]` presente ≥1 (registrá el valor real, puede variar).
5. `GET /PropertyAd/smart-search?page=1&pageSize=15&sortBy=price-low&typeOperation=Alquiler&categoryIds=23&brandIds=1&province=Heredia`
   → 200; registrá claves top-level de la respuesta y cantidad de items (descubrimiento, no asumas esquema).
6. `GET /brokers/me` sin token → debe fallar con DioException 401 o 403 (registrá el status real);
   si responde 200, eso es un FAIL de seguridad a reportar tal cual.
7. `GET /ruta-no-existe-dogfood` → 404 con body `{message, statusCode}` (registrá el body real).

## Ejecución y entregables
- Corré `dart test` (salida completa a `dart-test.log`).
- `website/docs/labs/api-testing/01-dart-dogfood.md`: tabla test → esperado vs real (status/valores),
  divergencias con `website/openapi.json`, y nota de qué tan parecido es el cliente de prueba
  al de la app (instancia Dio compartida vs `dart:io HttpClient` directo).
- Al terminar, respondé con resumen de 5 líneas: tests totales/pass/fail y divergencias.
