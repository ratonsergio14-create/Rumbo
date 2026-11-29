# Rumbo

**Itinerarios y gastos en grupo en un enlace. Listos para la calle.**

SPA en React + TypeScript, API con Hono en Cloudflare Pages Functions y persistencia en D1. Incluye directorio de guías clonables, itinerario colaborativo, gastos compartidos, checklist, modo En Ruta y soporte PWA.

## Desarrollo local

```sh
npm install
npm run dev
```

Para ejecutar la API con D1 local, inicializa primero la base local y arranca Pages:

```sh
npx wrangler d1 execute rumbo-db --local --file=./schema.sql
npx wrangler d1 execute rumbo-db --local --file=./seed.sql
npm run build
npx wrangler pages dev dist
```

## Crear y desplegar en Cloudflare Pages

Desde la raíz del repositorio:

```sh
npm install
npx wrangler login
npx wrangler d1 create rumbo-db
```

Copia el `database_id` que devuelve el último comando y sustituye `REEMPLAZA_CON_TU_DATABASE_ID` en `wrangler.toml`. El nombre de base de datos y el binding `DB` ya están configurados.

Crea las tablas y carga las guías de ejemplo en la base remota:

```sh
npx wrangler d1 execute rumbo-db --remote --file=./schema.sql
npx wrangler d1 execute rumbo-db --remote --file=./seed.sql
```

Crea el proyecto de Pages y publica el build:

```sh
npm run build
npx wrangler pages project create rumbo --production-branch main
npx wrangler pages deploy dist --project-name=rumbo
```

Para actualizaciones posteriores basta con:

```sh
npm run build
npx wrangler pages deploy dist --project-name=rumbo
```

## Afiliación

Los helpers de enlaces están centralizados en `src/config/affiliates.ts`. Si tienes identificadores de afiliado, configura `VITE_GYG_ID`, `VITE_CIVITATIS_ID`, `VITE_BOOKING_ID`, `VITE_HOLAFLY_ID` y `VITE_IATI_ID` en el entorno de build de Pages. Sin identificador, Rumbo usa enlaces públicos de búsqueda o del proveedor.
