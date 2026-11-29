# Rumbo

Itinerarios y gastos en grupo en un enlace. Listos para la calle.

## Desarrollo local

```sh
npm install
npm run dev
```

Para probar API + D1 local:
```sh
npx wrangler pages dev dist --d1 DB=rumbo-db
```

Configura los IDs opcionales de afiliación con variables `VITE_GYG_ID`, `VITE_CIVITATIS_ID`, `VITE_BOOKING_ID`, `VITE_HOLAFLY_ID` y `VITE_IATI_ID`.
