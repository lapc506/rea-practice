# Notas: capas de testing Flutter/Dart aplicables a este experimento

Referencias aportadas por el usuario (2026-12-13):
- https://pub.dev/packages/test_api (API de tests de Dart: `test()`/`expect()`; `package:test` la expone al usuario)
- https://www.drizz.dev/post/flutter-mobile-test-automation-the-complete-guide
- https://api.flutter.dev/flutter/flutter_test/ (`WidgetTester`, `testWidgets`, finders/matchers)

## Qué aplica HOY a la APK binaria de CCCBR (sin fuente)

| Capa | Herramienta | ¿Aplica a la APK cerrada? |
|---|---|---|
| Tests de API desde cliente Dart | `package:test`/`test_api` + **Dio** (worker C en curso) | ✅ Sí: mismo stack de transporte que la app, sin necesitar su código |
| Tests de API HTTP | Playwright APIRequestContext (worker A), Newman+htmlextra (worker B) | ✅ Sí: ya lanzados |
| Widget tests / `flutter_test` | `testWidgets`, finders por Key/texto | ❌ No: importan los widgets de la app — requiere **código fuente** (no lo tenemos; Blutter produce asm anotado, no un proyecto compilable) |
| Integration tests / Patrol | `integration_test` compilado dentro de la app | ❌ No: debe ir embebido en el build (fuente) |
| UI black-box por accesibilidad | **Maestro** (YAML), UIAutomator/adb (ya usado para dumps) | ✅ Sí: maneja la APK instalada; depende del árbol semantics (parcial en Flutter, como se vio en los dumps) |
| UI por visión | Drizz (SaaS comercial: subir la APK, pasos en lenguaje natural, dispositivos cloud) | ⚠️ Técnicamente sí (black-box), pero es servicio pago/cloud — no adoptado en este lab local |
| Appium + Flutter Driver | Driver externo vía VM service | ⚠️ Requiere que la app tenga el *flutter driver* service habilitado en build (release cerrada: no) |

Conclusión: para esta APK, el dogfood correcto hoy es **API-first** (los 3 workers en curso:
Playwright, Newman, Dart/Dio con test_api). La capa UI black-box (futuro): Maestro sobre el
teléfono con flujos YAML (p. ej. happy path Heredia→alquiler→detalle→login gate), que además
documenta pantallas sin necesitar fuente.
