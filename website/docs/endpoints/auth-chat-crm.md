---
id: auth-chat-crm
title: Auth · Chat · CRM · Ofertas
sidebar_position: 3
---

# Auth, chat en tiempo real, CRM y ofertas

## Autenticación — dos familias conviven (PascalCase y minúsculas)

| Ruta | Fuente |
|---|---|
| `Auth/login`, `Auth/register`, `Auth/forgot-password`, `Auth/reset-password-with-otp`, `Auth/resend-verification`, `Auth/social-signin`, `Auth/social-status` | Strings app |
| `auth/login`, `auth/register`, `auth/email-signin`, `auth/broker-login`, `auth/refresh`, `auth/send-otp`, `auth/verify-otp`, `auth/forgot-password`, `auth/reset-password-with-otp`, `auth/social-signin`, `auth/social-signup` | Strings app |
| `users/me`, `brokers/me`, `brokers/profile`, `brokers/active`, `brokers/province/count` | Strings app |
| Verificación por correo: enlace web `marketplace.camara.cr/auth/verify-email?token=…&email=…` (válido 24 h), remitente `soporte@orbitacr.net` vía Microsoft 365 | Observado (correo real 2026-12-13) |
| Firebase `identitytoolkit.googleapis.com/v1/accounts:signInWithIdp` | Observado en vivo (registro con Google, Fase 1) |

## Chat y tiempo real

| Ruta / canal | Rol |
|---|---|
| `chats/direct`, `chats/groups`, `chats/discover`, `chats/online/users` | Conversaciones directas/grupales y presencia |
| `feed/posts`, `feed/posts/`, `feed/comments/` | Muro/comunidad de corredores |
| **Socket.IO** (`socket_io_client` en la app; namespace y eventos por confirmar en Fase 2/3) | Chat en vivo y presencia (`chatPresenceProvider`) |
| `notifications/read-all`, `notifications/unread-count` | Notificaciones in-app |

## CRM del corredor (la app sí llama a un CRM)

| Ruta | Modelos Dart asociados |
|---|---|
| `crm/contacts`, `crm/contacts/` | `CrmContact.fromJson`, `CrmContactsResult` |
| `crm/deals`, `crm/deals/` | `CrmDeal.fromJson`, `CrmDealsResult` |
| `crm/deal-stages` | `DealStage.fromJson` (etapas del pipeline) |
| `Appointment/create`, `Appointment/my` | Citas del broker (CRUD en `appointments_tab`) |

En la **web pública** no se observaron rutas `/crm/` (superficie de cliente). El CRM externo de
las agencias es **WASI**: las propiedades llegan importadas (`IMP-*`) — ver finding 09.

## Ofertas (negociación de precio, sin contrato)

`property-offers/ad/`, `property-offers/conversation/`, `property-offers/received` +
modelo `PropertyOffer` / servicio `property_offer_service`:
enviar oferta → contraoferta del corredor → aceptar/rechazar/cancelar → se registra un
«negocio» (deal) en el CRM. **No hay paso contractual**: sin contrato, depósito ni pago en la app
(dossier legal, finding 12 del diario).
