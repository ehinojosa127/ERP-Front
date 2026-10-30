# erp-front

SPA del **ERP Confecciones Erika**. Es la interfaz que usan los operadores: login, dashboard, clientes, proveedores, inventario, compras, pedidos, pagos, envíos, roles, usuarios y el módulo de facturación (consulta de comprobantes).

No habla con SUNAT ni con BillingService. Toda la persistencia y las reglas de negocio pasan por **erp-api**.

```text
Navegador / App Capacitor  →  erp-front (Vue 3 + Vite)
                                    │  /api  y  /storage  (web)
                                    │  https://host/api   (móvil)
                                    ▼
                                 erp-api
```

## Stack

- Vue 3, TypeScript, Vite, Pinia, Vue Router, Tailwind CSS
- Autenticación JWT (access + refresh) contra erp-api
- Permisos con la directiva `v-permission`
- Capacitor 7 (Android / iOS)

## Desarrollo local (web)

```bash
cp .env.example .env
npm install
npm run dev
```

Por defecto Vite sirve en `http://localhost:5173` y proxea `/api` y `/storage` a `http://127.0.0.1:8000` (`VITE_API_PROXY_TARGET`).

| Variable | Uso |
|---|---|
| `VITE_API_BASE_URL` | Prefijo HTTP del adapter (`/api` en web; URL absoluta en móvil) |
| `VITE_API_PROXY_TARGET` | Solo desarrollo web: URL de erp-api |

## Producción (Docker web)

La imagen hace `npm run build` y sirve `dist` con **nginx**, proxy `/api` y `/storage` hacia `erp-api`.

## App móvil (Capacitor / APK)

API fija para la app (no afecta el web Docker):

```env
# erp-front/.env.mobile
VITE_API_BASE_URL=https://api.confecciones-erika.tech/api
```

Generar APK de depuración:

```bash
cd erp-front
npm run cap:apk
# → android/app/build/outputs/apk/debug/app-debug.apk
```

O abrir Android Studio:

```bash
npm run cap:android
```

Requisitos: JDK 17+, Android Studio / SDK. Tras cambios de Vue: `npm run cap:sync`.

## Scripts

```bash
npm run dev            # Vite web
npm run build          # build web (Docker)
npm run build:mobile   # build con .env.mobile
npm run cap:sync       # build móvil + cap sync
npm run cap:android    # sync + Android Studio
npm run cap:ios        # sync + Xcode
```
