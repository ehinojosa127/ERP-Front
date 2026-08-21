# erp-front

SPA del **ERP Confecciones Erika**. Es la interfaz que usan los operadores: login, dashboard, clientes, proveedores, inventario, compras, pedidos, pagos, envíos, roles, usuarios y el módulo de facturación (consulta de comprobantes).

No habla con SUNAT ni con BillingService. Toda la persistencia y las reglas de negocio pasan por **erp-api**.

```text
Navegador  →  erp-front (Vue 3 + Vite)
                    │  /api  y  /storage
                    ▼
                 erp-api
```

## Stack

- Vue 3, TypeScript, Vite, Pinia, Vue Router, Tailwind CSS
- Autenticación JWT (access + refresh) contra erp-api
- Permisos con la directiva `v-permission`

## Desarrollo local

```bash
cp .env.example .env
npm install
npm run dev
```

Por defecto Vite sirve en `http://localhost:5173` y proxea `/api` y `/storage` a `http://127.0.0.1:8000` (`VITE_API_PROXY_TARGET`).

| Variable | Uso |
|---|---|
| `VITE_API_BASE_URL` | Prefijo HTTP del adapter (`/api` en dev y en Docker) |
| `VITE_API_PROXY_TARGET` | Solo desarrollo: URL de erp-api |

## Producción (Docker)

La imagen hace `npm run build` y sirve `dist` con **nginx**, proxy `/api` y `/storage` hacia `erp-api`.

Orquestación: ver `BillingService/stack/README.md` (los 3 repos como hermanos + `docker-compose up`).

UI: `http://localhost` (o la IP del servidor).

## Scripts

```bash
npm run dev      # Vite
npm run build    # vue-tsc + Vite
npm run preview  # preview local del build
```
