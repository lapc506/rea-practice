# PRM xAmplify — RESULTADOS

## 1. Resumen ejecutivo

- **Veredicto de identidad: Partner Relationship Management, NO Property Rental Management.**
  La web, los READMEs y el código hablan de *partners* (socios comerciales), *vendor*,
  *deals/leads* de channel, MDF, DAM, LMS/tracks y playbooks.
- No se encontró ninguna entidad de propiedad, unidad, inquilino, contrato de alquiler,
  renta, pago de alquiler ni mantenimiento en backend ni UI (búsqueda textual
  `tenant`/`rental`/`leasing`/`private_area`/`for_transfer`/`id_property`: sin hits de dominio;
  `property` = `java.util.Properties`; `360` = `is360video` del reproductor DAM).
- El dominio central es `Partnership` (vendor ↔ partner company), `Deal`/`Lead` con pipeline
  CRM y `MdfRequest`/`MdfDetails` (fondos de marketing *partner*, no rentas).
- Stack legacy pero completo: Java 8 + Spring Boot 1.2.5 (WAR/Tomcat 8.5) + PostgreSQL 12
  + Angular 4.3.6 / Node 10.18 en UI; licencia declarada ambigua en core (`xAmplify` en `pom.xml`,
  sin archivo `LICENSE`) y `MIT` solo en `package.json` de UI.
- Para CCCBR es un **benchmark negativo**: sirve para no confundir «PRM» con rental,
  y solo aporta por analogía el patrón de ID externo por CRM. No cubre el gap WASI.

## 2. Fuentes

| URL / repo | Método | Estado | Artefacto |
|---|---|---|---|
| https://xamplify.com/open-source-prm/ | Scrapling (`work/scrapling-venv/bin/python`, Fetcher 0.5.4) | OK, HTTP 200 | `website/docs/labs/prm-research/prm-xamplify/raw/xamplify-open-source-prm.txt`, `...-body.html`, `...-html_content.txt` |
| https://github.com/xamplify/xAmplify-prm-core/tree/main/xamplify-prm | `git clone --depth 1` **solo** en `/tmp/opencode` | OK | `/tmp/opencode/xamplify-prm-core` (23 MB) |
| https://github.com/xamplify/xAmplify-PRM-UI | `git clone --depth 1` **solo** en `/tmp/opencode` | OK | `/tmp/opencode/xamplify-prm-ui` (637 MB) |

- `webfetch` no fue necesario: Scrapling respondió 200 y devolvió texto (6,1 KB) y HTML (233.743 bytes).
- La página afirma «Partner Onboarding / Deal & MDF Management / Enablement Tools» y, como claim
  comercial no verificado en este slice, «2.4k Stars / 847 Forks / 156 Contributors».
- Ningún clon quedó dentro de `rea-practice`; solo se escribieron `raw/` y este archivo.

## 3. Dominio modelado en el código

No hay entidades de propiedades/inquilinos/rentas/pagos/mantenimientos. Las entidades de
dominio halladas (clase → tabla exacta `@Table`) son de *partner channel*:

| Clase | Tabla | Campos / rol representativos |
|---|---|---|
| `Partnership` (`com.xtremand.partnership.bom`) | `xt_partnership` | `representingPartner` (User), `partnerCompany` (CompanyProfile), `representingVendor`, `vendorCompany`, `source`, `status`, `contactsLimit`, `partnerSalesforceAccountId`, `partnerSalesforceAccountName`, `marketingModulesEnabled` |
| `PartnerCompany` (`com.xtremand.user.bom`) | `xt_partner_company` | `brandingLogoUri` en la clase; el resto por mapped superclass |
| `Company` | `xt_company` | `name, address, city, state, country, zip, phone, fax, website, email`, URLs sociales, `companyProfile`, `contactList` |
| `CompanyProfile` | `xt_company_profile` | perfil de empresa vendor/partner al que cuelgan casi todas las relaciones |
| `User` / `TeamMember` | `xt_user_profile` / `xt_team_member` | identidad, `companyProfile`, estado, fuentes/tokens OAuth (Google, Salesforce, Zoho) |
| `Lead` | `xt_lead` | `firstName, lastName, company, email, phone, street, city, state, country, industry, region, postalCode`, `associatedUser`, `createdByCompany`, `createdForCompany`, `pipeline/currentStage`, IDs CRM (ver §5) |
| `Deal` | `xt_deal` | `title, dealType, amount, closeDate`, `associatedLead`, `associatedContact`, `createdByCompany/createdForCompany`, `pipeline/currentStage`, IDs CRM |
| `MdfRequest` (+ `MdfRequestMappedSuperClass`) | `xt_mdf_request` | `partnership`, `allocationAmount`, `allocationDate`, `allocationExpirationDate`, `reimbursementAmount`, `status` (`MdfWorkFlowStepType`), `description`, `vendorCompanyId`, `partnerCompanyId` |
| `MdfDetails` | `xt_mdf_details` | `partnership`, `mdfAmount`, `mdfAmountType`, `allocationDate`, `expirationDate` |
| `Dam` | `xt_dam` | contenido/activos digitales compartidos con partners (DAM) |
| `LearningTrack` | `xt_learning_track` | tracks de capacitación/certificación (LMS) y playbooks |
| `FlexiField` | `xt_flexi_fields` | `company`, `fieldName` + `UserListFlexiField`: campos custom genéricos extensibles |

Controllers espejan lo mismo: `PartnershipController`, `DealController`, `LeadController`,
`MdfController`, `PipelineController`, `DamController`, `LMSController`, `PlaybookController`,
`SignatureController` (DTOs de firma de acuerdos *partner*, sin entidad `Signature` persistente).
En UI: `src/app/partners/`, `deals/`, `deal-registration/`, `leads/`, `mdf/`, `dam/`, `lms/`.

**Cero por los términos buscados:** `tenant`, `rental`, `leasing` (word-boundary): 0 hits;
`lease` en UI solo como substring de *please*. Los únicos `360` inmobiliarios aparentes son
`VideoControl.is360video` / `VideoDefaultSettings.is360video` (reproductor de video), y los
`owner` son el parámetro `owner` de Hibernate (`nullSafeGet(rs, names, owner)`).

## 4. Arquitectura y madurez

- **Backend** (`/tmp/opencode/xamplify-prm-core`, 1.241 `.java`): Maven multi-módulo
  `xamplify-prm/` (`groupId com.xamplify`, `0.0.1-SNAPSHOT`): `xamplify-prm-api` (65),
  `xamplify-prm-businessobjectmodel` (853), `xamplify-prm-repositories` (133),
  `xamplify-prm-services` (155), `xamplify-prm-security` (10), `xamplify-prm-utils` (25);
  ~174 `@Entity` planos (+ vistas) con prefijo `xt_`. Java 8, Maven 3.6.3,
  `spring-boot.version=1.2.5.RELEASE` (pom raíz), WAR sobre Tomcat 8.5-jdk8
  (Dockerfile multi-stage), PostgreSQL 12, Hibernate, Spring Security, Thymeleaf (emails),
  AWS S3/CloudFront para DAM/contenido, SMTP.
- **Frontend** (`/tmp/opencode/xamplify-prm-ui`, 1.218 `.ts` en `src`): Angular `~4.3.6`,
  Angular CLI `^1.4.2`, Node `10.18.0` (README), TypeScript `~2.3.0`, RxJS 5, Bootstrap 3.
- **Licencia:** sin archivo `LICENSE` en la raíz de ninguno. Core declara en `pom.xml`:
  `<license><name>xAmplify</name><url>https://xamplify.com</url></license>` (no SPDX estándar);
  UI declara `"license": "MIT"` en `package.json`. La web dice «100% Open Source», pero la
  licencia del backend queda legalmente ambigua.
- **Tests:** backend prácticamente sin tests: solo 2 archivos
  (`UserServiceImplTest`, `HibernateUserDAOTest`). UI: 430 `*.spec.ts` y e2e Protractor
  (auth/dashboard/videos) — cantidad alta, no ejecutados en este slice.
- **Actividad git (shallow):** solo se ve HEAD. Core `c70648d` y UI `f407059`, ambos
  10-feb-2026, merges de PRs #52/#50 desde el fork `aiden-hartley`. Con `--depth 1` no se
  puede medir cadencia ni antigüedad real.
- **Qué falta para correrlo:** restaurar PostgreSQL 12 desde el backup binario
  `Database/xAmplify-prm-schema.backup` (1,2 MB; sin Flyway/Liquibase, solo
  `init-db.sql`/`fix-oauth.sql` y scripts `restore-db.sh`/`init-db.sh`); completar
  placeholders `XXXXX` de `application.properties` (AWS `amazon.*`, reCAPTCHA y Google Maps
  keys, SMTP Gmail) — el README lo marca **obligatorio** para Content Module y mails de
  onboarding —; perfil `production` (hoy `dev`); FFmpeg/FFprobe para contenido; UI con
  Node 10/Angular CLI 1.4.2 y `env.js` (`CLIENT_URL`/`SERVER_URL`). Docker Compose trae
  credenciales de ejemplo (`postgres`/`Xtremand12`, JDBC `root`). Hueco menor: la web dice
  «PRM running at localhost:3000» pero UI/README usan 4200 y backend 8080.

## 5. Relevancia CCCBR/gap

Comparación campo a campo contra lo que CCCBR perdería de WASI:

| Gap WASI (pregunta madre) | ¿Lo cubre xAmplify? | Evidencia |
|---|---|---|
| `private_area` / unidades | **No** | Sin entidad propiedad ni superficie/unidades. Solo `Company.address/city/...` y `FlexiField.fieldName` genérico (podría crearse un campo custom, pero no viene modelado). |
| `for_transfer` (dual venta+alquiler) | **No** | `Deal.dealType` (String) y `Pipeline/PipelineStage` son de ventas *channel*, no doble flag de publicación venta/alquiler. |
| Fotos 360 | **No** (falso amigo) | `is360video` en `VideoControl`/`VideoDefaultSettings` = flag del player DAM, no tour/foto de propiedad. |
| Owner / comisión | **No** | Sin owner inmobiliario ni comisión. Lo más cercano: `MdfDetails.mdfAmount`, `MdfRequest.allocationAmount/reimbursementAmount` = fondos/reembolsos de marketing *partner*. |
| `id_property` / id externo | **No** como propiedad; **sí** el patrón | Sin `id_property`. Patrón de ID externo por CRM: `Deal.sfDealId/hubspotDealId/pipedriveDealId/microsoftDynamicsDealId/connectwiseDealId/haloPSADealId/zohoDealId` + `@Column crm_reference_id`; análogos en `Lead` (`sfLeadId`, etc.) y `Partnership.partnerSalesforceAccountId`. Transferible como idea (columna de id externo por sistema), no como modelo inmobiliario. |
| Inquilinos / rentas / pagos / mantenimiento | **No** | `Lead/Deal` son registro de oportunidades comerciales; no hay ledger de alquileres, contratos ni tickets de mantenimiento. |

Utilidad residual para CCCBR: únicamente si algún día necesitara un portal de *partners*
(brokers aliados, onboarding, aprobación, firma, registro de leads/deals y fondos MDF);
para alquiler/venta largo plazo de propiedades no aporta modelo de dominio.

## 6. Límites de evidencia

- Clones `--depth 1`: historia git truncada a HEAD; actividad/cadencia y autoría no auditables.
- No se ejecutó build ni runtime (Java 8/Node 10 legacy no provisionados; faltan secretos
  AWS/SMTP/reCAPTCHA): la corrida es «según README/Docker», no verificada.
- El backup `xAmplify-prm-schema.backup` no se restauró ni se inspeccionó por dentro;
  esquema inferido desde entidades JPA + `@Table`.
- Claims web (stars/forks/contributors, «spin it up in minutes») no verificados vía API.
- Búsquedas textuales (no semánticas) sobre el árbol clonado; tests contados, no corridos.

**Veredicto:** xAmplify PRM core+UI es Partner Relationship Management (socios/vendor, deals, MDF), no Property Rental.
No modela propiedad, unidad, inquilino, renta, pago ni mantenimiento, y no cubre `private_area`, `for_transfer`, fotos 360, owner/comisión ni `id_property` de CCCBR.
Su único aporte transferible es el patrón de ID externo por CRM (`sfDealId`/`crm_reference_id`); el resto es inaplicable al gap WASI.

PRM_XAMPLIFY_DONE
