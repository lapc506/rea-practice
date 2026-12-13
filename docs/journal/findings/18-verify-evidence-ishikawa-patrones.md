# 18 — /verify-evidence + /ishikawa: «sin evidencia de estos patrones; *Repository = 0; backend = caja negra»

> Claim auditado (finding 17): *«Sin evidencia (no los afirmo): Abstract Factory, Builder,
> Prototype, Bridge, Flyweight, Command, Iterator, Memento, Template Method, Visitor.
> Clase `*Repository` = 0 — los servicios cumplen el rol de repositorio, sin llamarse así.
> Del backend solo son observables las fronteras (módulos por ruta + adaptador WASI);
> su interior sigue siendo caja negra.»*
>
> Método (verify-evidence): cada cláusula se contrastó con **búsquedas ejecutadas** sobre los
> artefactos (`logs/verify_patterns_audit.txt`): los 194 nombres de archivo Dart propios, las
> 72.141 líneas de `libapp.so`, y los paquetes propios del DEX (`com/orbitas`, `com/pairip`).
> Graphify no tiene grafo construido para este repo (sin `graphify-out/`; construirlo sobre
> binario + fuentes decompiladas no probaría intención de diseño) — por eso la ruta usada fue
> búsqueda directa sobre artefactos observables, declarada explícitamente.

## Veredictos por cláusula

| Cláusula | Veredicto | Cadena de evidencia |
|---|---|---|
| `*Repository` = 0 (archivos Dart propios) | ✅ **PASS** (acotado) | 0/194 nombres con `repository`; además `Repository` = **0 strings** en todo `libapp.so` (ni siquiera de frameworks) |
| Sin evidencia de Abstract Factory, Flyweight, Memento, Bridge, Command, Template Method | ✅ **PASS** (acotado) | 0 strings y 0 archivos propios con esos tokens, ejecutado |
| Sin evidencia de Builder, Prototype, Iterator, Visitor | ✅ **PASS** (acotado) | Los únicos hits son de **frameworks**: `Builder` = texto de docs de Scaffold; Prototype = `RenderSliverPrototypeExtentList` (rendering Flutter); Iterator = `java/util/Iterator` y core Dart; Visitor = parser XML + el header `X-CCCBR-Visitor` (falso amigo). **0 con contexto `cccbr_app`** |
| «La app **no usa** esos patrones» (lectura absoluta) | ⚠️ **NOT VERIFIABLE** | Un patrón es intención de diseño: puede existir sin su token (p. ej. `copyWith` ≈ Prototype en Dart, `BaseOptions` ≈ Builder). Desde strings solo se prueba ausencia de *evidencia*, no de *uso* |
| Los servicios cumplen el rol de repositorio | ✅ **PASS** (acotado, inferencia declarada) | 30 archivos `*_service.dart` (catálogo, auth, CRM, ofertas, propiedades…) cuyos nombres calzan 1:1 con las familias de rutas y modelos `fromJson` por dominio; su interior (abstracción de fuente de datos) no es observable hasta Blutter/Fase 2 |
| Backend: solo fronteras observables; interior = caja negra | ✅ **PASS** | Sin una sola fuente de servidor en el repo (búsqueda de `*.prisma/server.js/app.py/*.csproj` = 0); todo lo afirmado del backend viene de HTTP observable (headers Express, rutas, CORS, 401/404) en findings 08/13/16 |

En formato del claim original: la frase **tal como está escrita** («sin evidencia (no los
afirmo)») es **correcta y verificable**; cualquier lectura más fuerte («no los usa») sería
**NOT VERIFIABLE** con el material actual.

## Ishikawa — por qué no se puede ir más lejos hoy (6M + 5W)

```mermaid
flowchart TD
    A["Claim de patrones<br/>no verificable en absoluto"] --> M1["Material<br/>binario AOT sin fuente<br/>R8 renombra el DEX<br/>strings truncados en acentos"]
    A --> M2["Machine<br/>sin grafo Graphify construido<br/>protocolos de skill ausentes<br/>buscadores web bloqueados (402)"]
    A --> M3["Method<br/>búsqueda léxica ≠ intención de diseño<br/>(copyWith/BaseOptions sin token)"]
    A --> M4["Measurement<br/>ausencia de evidencia ≠<br/>evidencia de ausencia<br/>el conteo depende de la superficie"]
    A --> M5["Man<br/>riesgo de sobre-declarar<br/>desde strings (inferencia)"]
    A --> M6["Milieu<br/>backend ajeno y cerrado<br/>solo HTTPobservable<br/>frameworks con tokens propios<br/>(Iterator/Visitor ajenos)"]
```

- **Muda:** afirmar patrones por tokens de framework (p. ej. `X-CCCBR-Visitor` → «usa Visitor») generaría documentación falsa y retrabajo.
- **Mura:** irregularidad de la evidencia entre cláusulas (unas con token 0 limpio, otras con hits de framework que hay que clasificar).
- **Muri:** sobrecargar el análisis de strings más allá de lo que puede probar (intención de diseño).

**5W (cadena causal):**
1. ¿Por qué no se pueden afirmar los patrones? → Porque no hay evidencia observable de ellos en código propio.
2. ¿Por qué no hay evidencia observable? → Porque solo tenemos el binario (AOT + R8), no la estructura de clases.
3. ¿Por qué solo el binario? → Porque es una APK de producción cerrada, sin fuente ni símbolos.
4. ¿Por qué no hay otra vía hoy? → Fase 2 (payloads en claro) y Blutter (estructuras Dart) están pendientes de ejecutar.
5. ¿Por qué se reafirma entonces la frase acotada? → Porque «sin evidencia» es exactamente lo que las búsquedas ejecutadas prueban.

**Contra-medida (una, en orden — síntoma primero, causa raíz después):**
1. *Síntoma:* mantener la redacción acotada en finding 17 («sin evidencia (no los afirmo)» + niveles de confianza) — **ya aplicada**.
2. *Causa raíz:* ejecutar **Fase 3 (Blutter)** sobre `libapp.so` para inspeccionar estructuras/métodos
   reales (¿`copyWith`?, ¿`BaseOptions` tipo builder?, ¿fábricas?) y **Fase 2** para payloads;
   recién ahí cada patrón se reclasifica como PASS/FAIL a nivel de código, no de tokens.
