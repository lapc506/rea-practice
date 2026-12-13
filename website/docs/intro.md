---
id: intro
title: Introducción
sidebar_position: 1
---

# CCCBR Marketplace — API reconstruida

Documentación reconstruida por ingeniería inversa de la app Flutter `com.orbitas.cccbr_app` (v1.1.4)
y de la web `marketplace.camara.cr`, con verificación en vivo el **2026-12-13**.

## Base URL

```
https://cccbr-prod-api.azurewebsites.net/api
```

- Host único observado en vivo para app y web (Fase 1: 90 handshakes TLS; verificado con SNI).
- Backend **Node/Express** sobre Azure App Service (`x-powered-by: Express`, cookies `ARRAffinity*`; verificado también por el cuerpo de error 404 estilo Express). TypeScript vs JavaScript: indeterminable desde fuera.
- CORS (preflight observado): métodos `GET,POST,PUT,PATCH,DELETE,OPTIONS`; headers permitidos `Content-Type, Authorization, X-API-Key, X-CCCBR-Client, X-CCCBR-Session, X-CCCBR-Visitor, X-CCCBR-App-Version`; origen web exacto `https://marketplace.camara.cr`.
- Dos convenciones de rutas conviven bajo el mismo host:
  - **PascalCase** (controladores): `PropertyAd/smart-search`, `Category/get-all`, `Auth/login`…
  - **minúsculas** (funcionales): `exchange-rate/current`, `crm/deals`, `chats/groups`…

## Evidencia por endpoint

| Marca | Significado |
|---|---|
| **Observado en red** | Capturado en vivo (web con DevTools MCP, o sonda pública con respuesta 200) |
| **Detectado en strings** | Ruta presente en `libapp.so` (snapshot Dart); método/auth por confirmar en Fase 2 |
| **Inferido** | Deducido de nombres/modelos; confirmar en Fase 2 (SSL en claro) |

## Autenticación (detectada)

- Esquema `Authorization: Bearer <token>` (string en el cliente Dio de la app).
- Registro/login por correo con OTP (`auth/send-otp`, `auth/verify-otp`, `auth/refresh`, …).
- Google Sign-In: `auth/social-signin|signup` + Firebase (`identitytoolkit…signInWithIdp` observado en vivo durante el registro).
- Login de corredor separado: `auth/broker-login`.
- Los catálogos de esta documentación responden **sin autenticación** (200 verificado).

## Alcance y límites

- Cobertura cliente (rol comprador/inquilino) ejercitada en vivo; flujos de broker inferidos de strings/modelos.
- Consentimiento: sondas solo de lectura a catálogos públicos y uso de cuenta propia del investigador.
