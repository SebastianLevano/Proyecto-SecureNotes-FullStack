# Plan de trabajo profesional

Este proyecto se trabaja como si fuera una primera experiencia laboral real: por hitos, con validaciones y sin saltarse configuración.

## Hito 1: Base del proyecto

Estado: completado.

- Monorepo con `backend` y `frontend`.
- Backend Express con TypeScript.
- Frontend React con TypeScript.
- Scripts compartidos desde la raíz.
- Build, typecheck y lint configurados.

Comandos de validación:

```bash
npm run typecheck
npm run build
npm run lint
```

## Hito 2: Base de datos local

Estado: pendiente en tu máquina.

Necesitas tener MySQL instalado y corriendo. Luego ejecutas:

```bash
mysql -u root -p < backend/database/schema.sql
```

Después crea el archivo real de variables:

```bash
cp backend/.env.example backend/.env
```

Edita estos valores:

```txt
DB_USER=root
DB_PASSWORD=tu_password
JWT_SECRET=una_frase_larga_segura_de_al_menos_20_caracteres
```

## Hito 3: Backend

Estado: implementado, pendiente de probar contra MySQL real.

Responsabilidades:

- `routes`: define endpoints.
- `controllers`: ejecuta casos de uso.
- `middleware`: protege rutas con JWT.
- `config`: centraliza `.env` y conexión MySQL.
- `database/schema.sql`: estructura de tablas.

Flujo esperado:

```bash
npm run dev --workspace backend
```

API local:

```txt
http://localhost:4000
```

## Hito 4: Frontend

Estado: implementado.

Incluye:

- Login.
- Registro.
- Logout.
- Ruta protegida.
- Crear, editar, eliminar y listar notas.
- Estado global de autenticación.
- Servicio API con token automático.

Flujo esperado:

```bash
cp frontend/.env.example frontend/.env
npm run dev --workspace frontend
```

App local:

```txt
http://localhost:5173
```

## Hito 5: Pruebas manuales funcionales

Checklist:

- Registrar usuario A.
- Crear dos notas.
- Cerrar sesión.
- Registrar usuario B.
- Confirmar que usuario B no ve notas de A.
- Crear nota con usuario B.
- Volver a usuario A y confirmar que sus notas siguen aisladas.
- Editar una nota.
- Eliminar una nota.

## Hito 6: Deploy

Frontend:

- Vercel.
- Variable: `VITE_API_URL=https://tu-backend.onrender.com/api`.

Backend:

- Render.
- Variables: `PORT`, `FRONTEND_URL`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `JWT_EXPIRES_IN`.

Base de datos online:

- PlanetScale, Railway, Aiven, Clever Cloud u otro proveedor MySQL.
- Ejecutar `backend/database/schema.sql` en la base online.

## Hito 7: Mejoras de nivel laboral

Siguientes mejoras recomendadas:

- Tests de backend con Jest/Vitest y Supertest.
- Refresh tokens o expiración corta con renovación.
- Rate limiting en login.
- Validación visual de errores por campo en frontend.
- Paginación/búsqueda de notas.
- Docker Compose para MySQL local.
- CI con GitHub Actions.
