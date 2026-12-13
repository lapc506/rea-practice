#!/usr/bin/env python3
"""Genera website/openapi.json — API reconstruida de cccbr-prod-api.
Cada operacion lleva extension x-evidence: observed-* | probed-public | detected-strings | inferred
"""
import json

def ref(n): return {"$ref": f"#/components/schemas/{n}"}
def q(name, typ="string", req=False, desc=""):
    return {"name": name, "in": "query", "required": req, "schema": {"type": typ}, **({"description": desc} if desc else {})}
def pth(name, desc=""):
    return {"name": name, "in": "path", "required": True, "schema": {"type": "string"}, **({"description": desc} if desc else {})}
def resp(schema, desc="OK"):
    return {"description": desc, "content": {"application/json": {"schema": schema}}}
def op(tag, summary, evidence, params=None, body=None, response=None, security=None, desc=""):
    o = {"tags": [tag], "summary": summary, "x-evidence": evidence, "operationId": None}
    if desc: o["description"] = desc
    if params: o["parameters"] = params
    if body is not None:
        o["requestBody"] = {"required": True, "content": {"application/json": {"schema": body}}}
    responses = {"200": resp(response or {"type": "object", "additionalProperties": True})}
    if security:
        responses["401"] = resp(ref("UnauthorizedResp"), "Unauthorized ({" + "\"message\":\"Unauthorized\",\"statusCode\":401})")
    responses["400"] = resp(ref("ErrorResp"), "Error de validacion")
    responses["404"] = resp(ref("ErrorResp"), "No encontrado")
    o["responses"] = responses
    if security is not None: o["security"] = security
    return o

BEARER = [{"BearerAuth": []}]
paths = {}
def add(method, path, *a, **kw):
    o = op(*a, **kw)
    slug = (method + path).lower().replace("/", "_").replace("{", "").replace("}", "").replace("-", "_")
    o["operationId"] = slug.strip("_")
    paths.setdefault(path, {})[method] = o

# ---------- Catalogs (probed 200, public) ----------
# Tabla DRY: (ruta, resumen, schema de respuesta, evidencia). Todos GET sin auth.
for _path, _summary, _resp, _ev in [
    ("/Category/get-all", "Listar categorías (59)", {"type": "array", "items": ref("Category")}, "probed-public-200-2026-12-13"),
    ("/Amenity/get-all", "Listar amenidades (9)", {"type": "array", "items": ref("NamedCatalog")}, "probed-public-200-2026-12-13"),
    ("/LandUse/get-all", "Listar usos de suelo (18)", {"type": "array", "items": ref("NamedCatalog")}, "probed-public-200-2026-12-13"),
    ("/Mode/get-all", "Listar modos de operación (Venta/Alquiler)", {"type": "array", "items": ref("Mode")}, "probed-public-200-2026-12-13"),
    ("/Service/get-all", "Listar servicios (6)", {"type": "array", "items": ref("NamedCatalog")}, "probed-public-200-2026-12-13"),
    ("/PropertyStatus/get-all", "Listar estados de propiedad (6)", {"type": "array", "items": ref("NamedCatalog")}, "probed-public-200-2026-12-13"),
    ("/exchange-rate/current", "Tipo de cambio BCCR del día", ref("ExchangeRate"), "probed-public-200 + observed-web + observed-app-fase2-2026-12-13"),
    ("/location/provinces", "Provincias → cantones → distritos (7)", {"type": "array", "items": ref("Province")}, "probed-public-200-2026-12-13 + observed-app-fase2-2026-12-13"),
]:
    add("get", _path, "Catalogs", _summary, _ev, response=_resp, security=[])

# ---------- PropertyAd (web observed) ----------
smart_params = [q("page", "integer"), q("pageSize", "integer"), q("sortBy"), q("typeOperation"), q("categoryIds"), q("brandIds"), q("province")]
add("get", "/PropertyAd/smart-search", "PropertyAd", "Buscar clasificados (smart-search)", "observed-web-network + dogfood-verified-2026-12-13 (Playwright/Newman/Dart) + observed-app-fase2-2026-12-13 (Frida Gadget: query page/pageSize/province)", params=smart_params, response=ref("SmartSearchResponse"), security=[])
add("get", "/PropertyAd/active/categories", "PropertyAd", "Conteos por categoría en contexto (facetas)", "observed-web-network-2026-12-13", params=[q("brandIds"), q("province"), q("typeOperation")], response=ref("ActiveCategories"), security=[])
add("get", "/PropertyAd/catalog-counts", "PropertyAd", "Contadores de catálogo (all/featured/new/promotion)", "observed-web-network-2026-12-13", params=[q("typeOperation"), q("categoryIds"), q("brandIds"), q("province")], response=ref("CatalogCounts"), security=[])
add("get", "/PropertyAdLikes/summary", "PropertyAd", "Resumen de Me gusta por anuncio", "observed-web-network-2026-12-13 + observed-app-fase2-2026-12-13", params=[q("adIds", desc="Repetido: adIds=1&adIds=2…; en app (Fase 2) observado simple: adIds=5978")], security=[])
add("get", "/marketplace/presence", "PropertyAd", "Presencia / última conexión de agentes", "observed-web-network-2026-12-13", params=[q("ids", desc="IDs de broker separados por coma")], security=[])
add("get", "/brands/public", "PropertyAd", "Agencias (marcas) públicas", "observed-web-network + dogfood-verified-2026-12-13 (Newman)", params=[q("page", "integer"), q("pageSize", "integer")], response=ref("BrandsPublicResponse"), security=[])
# ---------- PropertyAd (observed in app, Fase 2 Frida Gadget 2026-12-13) ----------
add("get", "/PropertyAd/featured", "PropertyAd", "Destacados (Home)", "observed-app-fase2-2026-12-13 (Frida Gadget: DioMixin::fetch en claro, sin Authorization)", security=[])
add("get", "/PropertyAd/stats/province", "PropertyAd", "Estadísticas por provincia", "observed-app-fase2-2026-12-13 (Frida Gadget: GET sin query ni Authorization)", security=[])
add("get", "/PropertyAd/{id}", "PropertyAd", "Detalle de un anuncio", "observed-app-fase2-2026-12-13 (Frida Gadget: GET /PropertyAd/5978 tras abrir la ficha)", params=[pth("id", "Id del anuncio (ej. 5978 observado en Fase 2)")], security=[])

# ---------- PropertyAd (detected in app strings) ----------
for path, summary in [
    ("/PropertyAd/ai-search", "Búsqueda IA"),
    ("/PropertyAd/smart-search/map", "Smart-search modo mapa"), ("/PropertyAd/by-broker/{brokerId}", "Anuncios por corredor"),
    ("/PropertyAd/by-property/{propertyId}", "Anuncios por propiedad"), ("/PropertyAd/my-ad/{adId}", "Mi anuncio"),
    ("/PropertyAd/views", "Registrar/ver vistas"),
    ("/PropertyAd/chat/conversations", "Conversaciones de anuncios"), ("/PropertyAd/chat/search", "Buscar en chats de anuncios"),
]:
    pp = [pth("brokerId")] if "{brokerId}" in path else [pth("propertyId")] if "{propertyId}" in path else [pth("adId")] if "{adId}" in path else None
    add("get", path, "PropertyAd", summary, "detected-strings-app; metodo inferido", params=pp, security=BEARER)
add("get", "/PropertyAd/conversation/{conversationId}", "PropertyAd", "Conversación de un anuncio", "detected-strings-app; metodo inferido", params=[pth("conversationId")], security=BEARER)
add("post", "/PropertyAd/publication-import", "Publication", "Importar propiedades (origen WASI)", "detected-strings-app; metodo inferido", body=ref("PublicationImportRequest"), security=BEARER,
    desc="El servidor descarga desde WASI (server-to-server, finding 14) y crea registros IMP-*. La app envía el externalId del corredor, no credenciales WASI.")
add("get", "/PropertyAd/publication-import/access", "Publication", "Acceso/qué puede importar el broker", "detected-strings-app; metodo inferido", security=BEARER)
add("post", "/PropertyAd/publication-review", "Publication", "Revisar/publicar importación", "detected-strings-app; metodo inferido", security=BEARER)
add("get", "/PropertyAd/publication-review/draft", "Publication", "Borrador de publicación", "detected-strings-app; metodo inferido", security=BEARER)
add("get", "/PropertyAdLikes/my-liked-ads", "PropertyAd", "Me gusta del usuario", "detected-strings-app; metodo inferido", security=BEARER)
add("get", "/storage/{filePath}", "PropertyAd", "Archivos servidos (fotos/logos/documentos)", "observed-web-html-2026-12-13", params=[pth("filePath", "p. ej. imported/wasi/properties/3522/<hash>.jpeg")], security=[], desc="Rutas reales observadas: /storage/imported/wasi/properties/<impId>/<hash>.jpeg · /storage/imported/camara/properties/… · /storage/brands/<id>/logo/… · /storage/brokers/photos/…")

# ---------- PropertyListing (detected) ----------
for _path, _summary, _has_param in [
    ("/PropertyListing/get-property/{propertyId}", "Detalle de propiedad", True),
    ("/PropertyListing/my-properties", "Mis propiedades (broker)", False),
    ("/PropertyListing/my-property/{propertyId}", "Mi propiedad", True),
    ("/PropertyListing/publications", "Publicaciones de la propiedad", False),
    ("/PropertyListing/generate-pdf/{propertyId}", "Generar PDF/flyer de la propiedad", True),
]:
    add("get", _path, "PropertyListing", _summary, "detected-strings-app; metodo inferido",
        params=[pth("propertyId")] if _has_param else None, security=BEARER)
for field in ["title", "price", "location", "photos", "video", "specs", "amenities", "description", "land-use", "property-type", "owner-info", "social-url", "label", "visibility"]:
    add("patch", f"/PropertyListing/update-{field}/{{propertyId}}", "PropertyListing", f"Actualizar {field}", "detected-strings-app; metodo PATCH inferido (CORS lo permite)", params=[pth("propertyId")], security=BEARER)

# ---------- Auth (detected; duplicadas PascalCase/minúsculas) ----------
auth_posts = [
    ("/Auth/login", "Login (correo)"), ("/Auth/register", "Registro"), ("/Auth/forgot-password", "Olvidé mi contraseña"),
    ("/Auth/reset-password-with-otp", "Restablecer con OTP"), ("/Auth/resend-verification", "Reenviar verificación"),
    ("/Auth/social-signin", "Login social (Google/Firebase)"),
    ("/auth/login", "Login (minúsculas)"), ("/auth/register", "Registro (minúsculas)"),
    ("/auth/email-signin", "Login por correo"), ("/auth/broker-login", "Login de corredor"),
    ("/auth/refresh", "Refrescar token"), ("/auth/send-otp", "Enviar OTP"), ("/auth/verify-otp", "Verificar OTP"),
    ("/auth/reset-password-with-otp", "Restablecer con OTP (minúsculas)"),
    ("/auth/social-signin", "Social sign-in (minúsculas)"), ("/auth/social-signup", "Social sign-up (minúsculas)"),
]
for path, summary in auth_posts:
    add("post", path, "Auth", summary, "detected-strings-app; metodo inferido", body=ref("AuthRequest"), security=[],
        desc="Existen dos familias de rutas (PascalCase y minúsculas) para operaciones equivalentes; confirmar en Fase 2 si son aliases o controladores distintos.")
# (ruta, tag, resumen, evidencia, params, security) — todos GET
for _path, _tag, _summary, _ev, _params, _sec in [
    ("/Auth/social-status", "Auth", "Estado del login social", "detected-strings-app; metodo inferido", None, BEARER),
    ("/users/me", "Auth", "Perfil del usuario autenticado", "detected-strings-app; metodo inferido", None, BEARER),
    ("/brokers/me", "Brokers", "Perfil del corredor autenticado", "detected-strings-app; metodo inferido", None, BEARER),
    ("/brokers/profile", "Brokers", "Perfil público del corredor", "detected-strings-app; metodo inferido", None, BEARER),
    ("/brokers/active", "Brokers", "Corredores activos", "detected-strings-app; metodo inferido", None, BEARER),
    ("/brokers/province/count", "Brokers", "Conteo de corredores por provincia", "detected-strings-app; metodo inferido", None, BEARER),
    ("/brands/mine", "Brokers", "Agencias del corredor (brands)", "detected-strings-app; metodo inferido", None, BEARER),
    ("/brands/public/{brandRef}", "Brokers", "Agencia pública por id/slug", "detected-strings-app (ruta brands/public/); metodo inferido", [pth("brandRef")], []),
]:
    add("get", _path, _tag, _summary, _ev, params=_params, security=_sec)

# ---------- Chat / feed / notifications ----------
for _method, _path, _summary, _ev, _params in [
    ("get", "/chats/direct", "Chats directos", "detected-strings-app; metodo inferido", None),
    ("get", "/chats/groups", "Chats grupales", "detected-strings-app; metodo inferido", None),
    ("get", "/chats/discover", "Descubrir chats/comunidad", "detected-strings-app; metodo inferido", None),
    ("get", "/chats/online/users", "Usuarios en línea (presencia)", "detected-strings-app; metodo inferido", None),
    ("get", "/feed/posts", "Posts de la comunidad", "detected-strings-app; metodo inferido", None),
    ("get", "/notifications/unread-count", "Notificaciones sin leer", "detected-strings-app; metodo inferido", None),
    ("get", "/feed/posts/{postId}", "Post de la comunidad", "detected-strings-app (feed/posts/); metodo inferido", [pth("postId")]),
    ("get", "/feed/comments/{postId}", "Comentarios de un post", "detected-strings-app (feed/comments/); metodo inferido", [pth("postId")]),
    ("post", "/notifications/read-all", "Marcar todas como leídas", "detected-strings-app; metodo inferido", None),
]:
    add(_method, _path, "Chat", _summary, _ev, params=_params, security=BEARER)

# ---------- CRM + Appointments ----------
for _method, _path, _summary, _ev, _kw in [
    ("get", "/crm/contacts", "Contactos del CRM del broker", "detected-strings-app", {"response": {"type": "array", "items": ref("CrmContact")}}),
    ("get", "/crm/contacts/{contactId}", "Contacto del CRM", "detected-strings-app (crm/contacts/); metodo inferido", {"params": [pth("contactId")], "response": ref("CrmContact")}),
    ("get", "/crm/deals", "Negocios (deals) del broker", "detected-strings-app", {"response": {"type": "array", "items": ref("CrmDeal")}}),
    ("get", "/crm/deals/{dealId}", "Negocio del CRM", "detected-strings-app (crm/deals/); metodo inferido", {"params": [pth("dealId")], "response": ref("CrmDeal")}),
    ("get", "/crm/deal-stages", "Etapas del pipeline comercial", "detected-strings-app", {"response": {"type": "array", "items": ref("DealStage")}}),
    ("post", "/Appointment/create", "Crear cita (agenda del broker)", "detected-strings-app; metodo inferido", {"body": {"type": "object", "additionalProperties": True}}),
    ("get", "/Appointment/my", "Mis citas (broker)", "detected-strings-app; metodo inferido", {}),
]:
    add(_method, _path, "CRM", _summary, _ev, security=BEARER, **_kw)

# ---------- Offers (deep-dissected, finding 13) ----------
add("post", "/property-offers", "Offers", "Crear oferta (monto)", "detected-strings-app (ruta property-offers + createOffer); metodo inferido", body=ref("CreateOfferRequest"), response=ref("PropertyOffer"), security=BEARER,
    desc="UI: PropertyOfferSheet — monto > 0, máx. 2 decimales, sin separadores. Lenguaje de rol «comprador» aunque sea alquiler.")
add("get", "/property-offers/received", "Offers", "Ofertas recibidas (broker)", "detected-strings-app; metodo inferido", response={"type": "array", "items": ref("PropertyOffer")}, security=BEARER)
add("get", "/property-offers/ad/{adId}", "Offers", "Ofertas de un anuncio", "detected-strings-app; metodo inferido", params=[pth("adId")], security=BEARER)
add("get", "/property-offers/conversation/{conversationId}", "Offers", "Ofertas de una conversación", "detected-strings-app; metodo inferido", params=[pth("conversationId")], response=ref("PropertyOffer"), security=BEARER)
add("post", "/property-offers/{offerId}/counteroffer", "Offers", "Contraofertar (ruta de acción NO observada)", "inferred-action-path; verbos UI observados en strings", params=[pth("offerId")], body=ref("CounterOfferRequest"), security=BEARER,
    desc="Ruta de acción inferida desde los verbos de UI (Contraofertar/Enviar contraoferta). Confirmar método/ruta exactos en Fase 2.")
add("post", "/property-offers/{offerId}/accept", "Offers", "Aceptar oferta (ruta inferida)", "inferred-action-path; verbo UI 'Aceptar oferta'", params=[pth("offerId")], security=BEARER)
add("post", "/property-offers/{offerId}/reject", "Offers", "Rechazar oferta (ruta inferida)", "inferred-action-path; verbo UI 'Rechazar oferta'", params=[pth("offerId")], security=BEARER)
add("post", "/property-offers/{offerId}/cancel", "Offers", "Cancelar oferta (ruta inferida)", "inferred-action-path; verbos UI 'Cancelar oferta'/'Cancelar mi oferta'", params=[pth("offerId")], security=BEARER)

# ---------- Broker website / allies / zones / misc ----------
for _method, _path, _tag, _summary, _ev, _kw in [
    ("get", "/broker-website/properties", "Brokers", "Propiedades del sitio público del corredor", "detected-strings-app; metodo inferido", {}),
    ("get", "/broker-website/properties/{propertyId}", "Brokers", "Propiedad del sitio del corredor", "detected-strings-app (broker-website/properties/); metodo inferido", {"params": [pth("propertyId")]}),
    ("get", "/broker-website/settings", "Brokers", "Configuración del sitio del corredor", "detected-strings-app; metodo inferido", {}),
    ("get", "/broker-website/settings/public/{brandRef}", "Brokers", "Configuración pública del sitio", "detected-strings-app (broker-website/settings/public/); metodo inferido", {"params": [pth("brandRef")], "security": []}),
    ("get", "/allies/suggestions", "Brokers", "Sugerencias de aliados", "detected-strings-app; metodo inferido", {}),
    ("get", "/allies/properties", "Brokers", "Propiedades de aliados", "detected-strings-app; metodo inferido", {}),
    ("post", "/allies/request", "Brokers", "Solicitar alianza", "detected-strings-app; metodo inferido", {}),
    ("get", "/allies/requests/sent", "Brokers", "Solicitudes enviadas", "detected-strings-app; metodo inferido", {}),
    ("get", "/allies/requests/received", "Brokers", "Solicitudes recibidas", "detected-strings-app; metodo inferido", {}),
    ("post", "/allies/status/bulk", "Brokers", "Actualizar estados en bloque (aliados/presencia)", "detected-strings-app; metodo inferido", {}),
    ("get", "/homogeneous-zones/map", "Brokers", "Zonas homogéneas (mapa)", "detected-strings-app; metodo inferido", {}),
    ("get", "/homogeneous-zones/at", "Brokers", "Zona homogénea en un punto", "detected-strings-app; metodo inferido", {"params": [q("lat"), q("lng")]}),
    ("get", "/opportunities/customer-requests", "Brokers", "Solicitudes de clientes (oportunidades)", "detected-strings-app; metodo inferido", {}),
    ("get", "/opportunities/marketplace/{opportunityId}", "Brokers", "Oportunidad del marketplace", "detected-strings-app (opportunities/marketplace/); metodo inferido", {"params": [pth("opportunityId")]}),
    ("post", "/rewards/shares/{propertyId}", "Brokers", "Registrar compartir (recompensas)", "detected-strings-app (rewards/shares/); metodo inferido", {"params": [pth("propertyId")]}),
]:
    _kw.setdefault("security", BEARER)
    add(_method, _path, _tag, _summary, _ev, **_kw)
add("get", "/app-version/latest", "System", "Versión mínima / última de la app", "observed-app-fase2-2026-12-13 (Frida Gadget: GET ?os=android, sin Authorization)", params=[q("os", desc="Plataforma (observado: android)")], security=[])
add("post", "/analytics/session", "Analytics", "Evento analytics: session", "observed-web-network-2026-12-13 + observed-app-fase2-2026-12-13 (body y headers X-CCCBR-Client/Session/Visitor capturados; valores de sesión/visitante redactados en la evidencia)", body={"type": "object", "required": ["sessionKey", "visitorKey", "source"], "properties": {"sessionKey": {"type": "string"}, "visitorKey": {"type": "string"}, "source": {"type": "string", "example": "mobile_app"}, "deviceType": {"type": "string", "example": "mobile"}, "os": {"type": "string", "example": "android"}, "appVersion": {"type": "string", "example": "1.1.4"}, "metadata": {"type": "object", "additionalProperties": True, "example": {"build": "34"}}}}, security=[])
add("post", "/analytics/page-view", "Analytics", "Evento analytics: page-view", "observed-web-network-2026-12-13 + observed-app-fase2-2026-12-13 (body capturado; valores de sesión/visitante redactados en la evidencia)", body={"type": "object", "required": ["sessionKey", "visitorKey", "source", "path"], "properties": {"sessionKey": {"type": "string"}, "visitorKey": {"type": "string"}, "source": {"type": "string", "example": "mobile_app"}, "path": {"type": "string", "example": "/"}, "title": {"type": "string", "nullable": True}, "propertyAdId": {"type": "integer", "nullable": True}, "propertyId": {"type": "integer", "nullable": True}}}, security=[])
add("post", "/analytics/event", "Analytics", "Evento analytics: event", "observed-web-network-2026-12-13", body={"type": "object", "additionalProperties": True}, security=[])

schemas = {
    "ErrorResp": {"type": "object", "properties": {"message": {"type": "string", "example": "Cannot GET /api/docs"}, "error": {"type": "string", "example": "Not Found"}, "statusCode": {"type": "integer", "example": 404}}, "x-evidence": "observed-404-probe"},
    "UnauthorizedResp": {"type": "object", "properties": {"message": {"type": "string", "example": "Unauthorized"}, "statusCode": {"type": "integer", "example": 401}}, "x-evidence": "observed-dogfood (sin campo error, a diferencia del 404)"},
    "SmartSearchResponse": {"type": "object", "x-evidence": "observed-dogfood (Playwright+Newman+Dart, 2026-12-13)", "properties": {
        "items": {"type": "array", "items": ref("PropertyAdItem")}, "totalCount": {"type": "integer"}, "currentPage": {"type": "integer"},
        "pageSize": {"type": "integer"}, "totalPages": {"type": "integer"}, "hasZoneResults": {"type": "boolean"},
        "locationName": {"type": "string"}, "fallback": {"type": "object", "nullable": True, "additionalProperties": True},
        "alsoLike": {"type": "object", "properties": {"items": {"type": "array", "items": ref("PropertyAdItem")}, "totalCount": {"type": "integer"}}}}},
    "PropertyAdItem": {"type": "object", "additionalProperties": True, "x-evidence": "observed-keys-dogfood-2026-12-13 (tipos de fechas/ids inferidos de nombres)", "properties": {
        "id": {"type": "integer"}, "brokerExternalId": {"type": "string"}, "visibility": {"type": "string"},
        "property": {"type": "object", "additionalProperties": True, "description": "Sub-objeto con id_Property y code (p. ej. IMP-468-26) observados"},
        "status": {"type": "string"}, "createdDate": {"type": "string"}, "updatedDate": {"type": "string"},
        "expirationDate": {"type": "string"}, "reactivatedDate": {"type": "string"}, "publishedDateIso": {"type": "string"},
        "expirationDateIso": {"type": "string"}, "isExpired": {"type": "boolean"}, "isDeleted": {"type": "boolean"},
        "canBeReactivated": {"type": "boolean"}, "expiredDate": {"type": "string"}, "permanentDeletionDate": {"type": "string"},
        "deletedDate": {"type": "string"}, "deletionReason": {"type": "string"}, "daysRemaining": {"type": "integer"}, "isFeatured": {"type": "boolean"}}},
    "BrandsPublicResponse": {"type": "object", "x-evidence": "observed-dogfood-newman-2026-12-13 (ojo: total, no totalCount como smart-search)", "properties": {
        "items": {"type": "array", "items": {"type": "object", "additionalProperties": True, "properties": {"id": {"type": "integer"}, "name": {"type": "string"}}}},
        "total": {"type": "integer"}, "page": {"type": "integer"}, "pageSize": {"type": "integer"}}},
    "Category": {"type": "object", "properties": {"id_Category": {"type": "integer", "example": 23}, "name": {"type": "string", "example": "Apartamento"}, "isActive": {"type": "boolean"}}, "x-evidence": "probed-public"},
    "NamedCatalog": {"type": "object", "properties": {"id": {"type": "integer"}, "name": {"type": "string"}, "isActive": {"type": "boolean"}}, "x-evidence": "probed-public (Amenity/LandUse/Service/PropertyStatus)"},
    "Mode": {"type": "object", "properties": {"id_Mode": {"type": "integer"}, "description": {"type": "string", "enum": ["Venta", "Alquiler"]}}, "x-evidence": "probed-public"},
    "ExchangeRate": {"type": "object", "properties": {"id": {"type": "integer"}, "date": {"type": "string", "format": "date"}, "buyRate": {"type": "number"}, "sellRate": {"type": "number"}, "createdAt": {"type": "string", "format": "date-time"}}, "x-evidence": "probed-public"},
    "Province": {"type": "object", "properties": {"name": {"type": "string", "example": "San José"}, "cantons": {"type": "array", "items": {"type": "object", "properties": {"name": {"type": "string"}, "districts": {"type": "array", "items": {"type": "string"}}}}}} , "x-evidence": "probed-public"},
    "ActiveCategories": {"type": "object", "properties": {"total": {"type": "integer"}, "counts": {"type": "object", "additionalProperties": {"type": "integer"}, "description": "categoryId -> anuncios en el contexto filtrado", "example": {"23": 11, "24": 13, "29": 53}}}, "x-evidence": "observed-web-response"},
    "CatalogCounts": {"type": "object", "properties": {"all": {"type": "integer"}, "featured": {"type": "integer"}, "new": {"type": "integer"}, "promotion": {"type": "integer"}}, "x-evidence": "observed-web-response"},
    "PropertyAdSummary": {"type": "object", "additionalProperties": True, "description": "Forma parcial observada en tarjetas web/app; esquema completo por confirmar (Fase 2).", "x-evidence": "observed-web-html+cards", "properties": {"id": {"type": "integer"}, "title": {"type": "string"}, "operation": {"type": "string", "example": "Alquiler"}, "price": {"type": "number"}, "categoryId": {"type": "integer"}, "categoryName": {"type": "string"}, "image": {"type": "string", "format": "uri"}}},
    "PropertyOfferBuyer": {"type": "object", "additionalProperties": True, "x-evidence": "detected-model; campos por confirmar Fase 2", "properties": {"id": {"type": "integer"}, "name": {"type": "string"}}},
    "PropertyOfferProperty": {"type": "object", "additionalProperties": True, "x-evidence": "detected-model; campos por confirmar Fase 2", "properties": {"id": {"type": "integer"}, "title": {"type": "string"}}},
    "PropertyOfferHistoryItem": {"type": "object", "additionalProperties": True, "x-evidence": "detected-model; campos por confirmar Fase 2", "properties": {"amount": {"type": "number"}, "createdAt": {"type": "string", "format": "date-time"}}},
    "PropertyOffer": {"type": "object", "x-evidence": "reconstructed-from-dart-model-tokens (finding 13)", "properties": {
        "id": {"type": "integer", "description": "inferido"}, "buyer": ref("PropertyOfferBuyer"), "property": ref("PropertyOfferProperty"),
        "offeredAmount": {"type": "number", "description": "monto inicial del cliente"}, "currentAmount": {"type": "number", "description": "monto vigente tras contraofertas"},
        "agreedAmount": {"type": "number", "nullable": True, "description": "monto acordado al aceptar"}, "amount": {"type": "number"},
        "status": {"type": "string", "description": "valor crudo del servidor por confirmar; etiquetas UI: Pendiente/Enviada/Recibida/Aceptada/Rechazada/Cancelada"},
        "finalStatus": {"type": "string"}, "estatus": {"type": "string", "description": "clave en español vista en el snapshot (uso por confirmar)"},
        "expirationDate": {"type": "string", "format": "date-time"}, "expires": {"type": "string", "format": "date-time"}, "isExpired": {"type": "boolean"},
        "history": {"type": "array", "items": ref("PropertyOfferHistoryItem")}}},
    "CreateOfferRequest": {"type": "object", "required": ["offeredAmount"], "x-evidence": "inferred-from-ui (monto validado >0, 2 decimales)", "properties": {"offeredAmount": {"type": "number"}, "amount": {"type": "number"}, "conversationId": {"type": "string"}, "adId": {"type": "integer"}}},
    "CounterOfferRequest": {"type": "object", "required": ["amount"], "x-evidence": "inferred-from-ui (Monto de tu contraoferta)", "properties": {"amount": {"type": "number"}, "offeredAmount": {"type": "number"}}},
    "AuthRequest": {"type": "object", "additionalProperties": True, "x-evidence": "inferred; forma exacta por confirmar Fase 2"},
    "PublicationImportRequest": {"type": "object", "additionalProperties": True, "x-evidence": "detected-model PublicationImportPlan/Result + externalId; campos por confirmar Fase 2"},
    "CrmContact": {"type": "object", "additionalProperties": True, "x-evidence": "detected-model CrmContact.fromJson; campos inferidos de tokens del snapshot, por confirmar Fase 2", "properties": {"id": {"type": "integer"}, "name": {"type": "string"}, "fullName": {"type": "string"}, "contactName": {"type": "string"}, "email": {"type": "string"}, "phone": {"type": "string"}, "phoneNumber": {"type": "string"}}},
    "CrmDeal": {"type": "object", "additionalProperties": True, "x-evidence": "detected-model CrmDeal/DealStage.fromJson; campos inferidos, por confirmar Fase 2", "properties": {"id": {"type": "integer"}, "title": {"type": "string"}, "amount": {"type": "number"}, "stageId": {"type": "integer"}, "status": {"type": "string"}, "propertyId": {"type": "integer"}}},
    "DealStage": {"type": "object", "additionalProperties": True, "x-evidence": "detected-model; campos inferidos, por confirmar Fase 2", "properties": {"id": {"type": "integer"}, "name": {"type": "string"}, "stageName": {"type": "string"}, "order": {"type": "integer"}}},
    "JsonObject": {"type": "object", "description": "Objeto JSON de respuesta (campos exactos por confirmar en Fase 2).", "example": {}, "x-evidence": "fallback-documentado"},
    "AuthResponse": {"type": "object", "additionalProperties": True, "x-evidence": "inferred-from-tokens (accessToken/refreshToken/idToken en snapshot)", "properties": {"accessToken": {"type": "string"}, "refreshToken": {"type": "string"}, "idToken": {"type": "string"}, "tokenType": {"type": "string"}, "expiresIn": {"type": "integer"}, "user": ref("UserProfile")}},
    "UserProfile": {"type": "object", "additionalProperties": True, "x-evidence": "inferred-from-model-tokens (fullName/displayName/avatarUrl/photoUrl/profilePhoto)", "properties": {"id": {"type": "integer"}, "fullName": {"type": "string"}, "displayName": {"type": "string"}, "email": {"type": "string"}, "avatarUrl": {"type": "string"}, "photoUrl": {"type": "string"}, "profilePhoto": {"type": "string"}}},
    "BrokerProfile": {"type": "object", "additionalProperties": True, "x-evidence": "inferred-from-model-tokens (avatarUrl/photoUrl + perfil público web)", "properties": {"id": {"type": "integer"}, "name": {"type": "string"}, "fullName": {"type": "string"}, "displayName": {"type": "string"}, "email": {"type": "string"}, "phone": {"type": "string"}, "whatsapp": {"type": "string"}, "avatarUrl": {"type": "string"}, "photoUrl": {"type": "string"}, "brandId": {"type": "integer"}, "externalId": {"type": "string"}}},
    "AppVersionInfo": {"type": "object", "additionalProperties": True, "x-evidence": "inferred-from-app-version-model (tokens versionCode/appVersion)", "properties": {"latestVersion": {"type": "string"}, "versionCode": {"type": "integer"}, "minVersion": {"type": "string"}, "forceUpdate": {"type": "boolean"}}},
    "NotificationCount": {"type": "object", "properties": {"unreadCount": {"type": "integer"}}, "x-evidence": "inferred-from-route-name"},
    "PaginatedTotalCount": {"type": "object", "additionalProperties": True, "x-evidence": "convention-from-smart-search-observed", "properties": {"items": {"type": "array", "items": {"type": "object", "additionalProperties": True}}, "totalCount": {"type": "integer"}, "currentPage": {"type": "integer"}, "pageSize": {"type": "integer"}, "totalPages": {"type": "integer"}}},
}

# ---------- Asignacion de schemas de respuesta por grupo (tipado) ----------
_GENERIC = {"type": "object", "additionalProperties": True}
def _assign(path, schema):
    if path not in paths:
        print("WARN assign unknown path", path)
        return
    for _m, _o in paths[path].items():
        _o["responses"]["200"]["content"]["application/json"]["schema"] = schema

# Prefijos de ruta -> schema de respuesta (una sola tabla DRY)
for _prefix in ("/auth/", "/Auth/"):
    for _p in list(paths):
        if _p.startswith(_prefix):
            _assign(_p, ref("AuthResponse"))
for _p in list(paths):
    if _p.startswith(("/chats/", "/feed/", "/allies/", "/opportunities/", "/broker-website/properties")) or _p in ("/PropertyAd/featured", "/PropertyAdLikes/my-liked-ads", "/brands/mine"):
        _assign(_p, ref("PaginatedTotalCount"))
for _p, _schema in {
    "/brokers/me": ref("BrokerProfile"), "/brokers/profile": ref("BrokerProfile"),
    "/users/me": ref("UserProfile"), "/app-version/latest": ref("AppVersionInfo"),
    "/notifications/unread-count": ref("NotificationCount"),
}.items():
    _assign(_p, _schema)
# todo lo demas con el generico vacio -> JsonObject documentado (evita el render "property name* any")
for _p, _ops in paths.items():
    for _m, _o in _ops.items():
        _s = _o["responses"]["200"]["content"]["application/json"]["schema"]
        if _s == _GENERIC:
            _o["responses"]["200"]["content"]["application/json"]["schema"] = ref("JsonObject")

# ---------- Samples Dart estilo-app (x-codeSamples) ----------
def _placeholder(schema):
    if not isinstance(schema, dict):
        return "null"
    t = schema.get("type")
    return {"string": "'<string>'", "integer": "0", "number": "0.0", "boolean": "true", "array": "[]", "object": "{}"}.get(t, "null")

def dart_sample(method, path, o):
    p = path
    for prm in o.get("parameters") or []:
        if prm.get("in") == "path":
            p = p.replace("{" + prm["name"] + "}", f"<{prm['name']}>")
    lines = [
        "// Patrón de la app: instancia Dio compartida (core/network/dio_client.dart)",
        "// con interceptores Authorization + X-CCCBR-Client/Session/Visitor.",
        f"final response = await dio.{method}(",
        f"  '{p}',",
    ]
    qparams = [pr for pr in (o.get("parameters") or []) if pr.get("in") == "query"]
    if qparams:
        inner = ", ".join(f"'{pr['name']}': {_placeholder(pr.get('schema', {}))}" for pr in qparams)
        lines.append(f"  queryParameters: {{{inner}}},")
    body_ref = ((o.get("requestBody") or {}).get("content", {}).get("application/json", {}).get("schema", {}) or {}).get("$ref", "")
    if body_ref:
        name = body_ref.rsplit("/", 1)[-1]
        props = (schemas.get(name, {}).get("properties") or {})
        if props:
            inner = ", ".join(f"'{k}': {_placeholder(v)}" for k, v in list(props.items())[:12])
            lines.append(f"  data: {{{inner}}},")
        else:
            lines.append("  data: {...},  // payload según esquema")
    lines.append(");")
    lines.append("print(response.data);")
    return "\n".join(lines)

for _path, _ops in paths.items():
    for _method, _o in _ops.items():
        _o["x-codeSamples"] = [{"lang": "dart", "label": "Dio (app)", "source": dart_sample(_method, _path, _o)}]

spec = {
    "openapi": "3.0.3",
    "info": {
        "title": "CCCBR Marketplace API (reconstruida)",
        "version": "2026-12-13-reconstructed",
        "description": "Especificación reconstruida por ingeniería inversa de la app Flutter com.orbitas.cccbr_app y la web marketplace.camara.cr. Cada operación lleva x-evidence: observed-* (red/sonda en vivo), detected-strings (presente en libapp.so, método por confirmar), inferred (deducción de UI/modelos). La Fase 2 (Frida Gadget, 2026-12-13) verificó en claro el tráfico público de la app; métodos/payloads autenticados siguen por verificar.",
        "x-evidence-policy": "observed > probed > detected > inferred",
    },
    "servers": [{"url": "https://cccbr-prod-api.azurewebsites.net/api", "description": "Azure App Service (Express) — único host observado en vivo (Fase 1)"}],
    "tags": [{"name": t} for t in ["Catalogs", "PropertyAd", "PropertyListing", "Auth", "Chat", "CRM", "Offers", "Brokers", "Publication", "Analytics", "System"]],
    "security": [{"BearerAuth": []}],
    "paths": paths,
    "components": {
        "securitySchemes": {
            "BearerAuth": {"type": "http", "scheme": "bearer", "description": "Token de sesión (login correo/OTP/Google). Formato exacto por confirmar Fase 2."},
            "ApiKeyAuth": {"type": "apiKey", "in": "header", "name": "X-API-Key", "description": "Header permitido por CORS (preflight observado); uso por confirmar."},
        },
        "schemas": schemas,
    },
}

with open("website/openapi.json", "w") as f:
    json.dump(spec, f, indent=2, ensure_ascii=False)
print(f"paths={len(paths)} operations={sum(len(v) for v in paths.values())} schemas={len(schemas)}")
