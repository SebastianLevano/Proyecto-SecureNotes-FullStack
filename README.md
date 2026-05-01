# Secure Notes Fullstack

Proyecto principal fullstack: sistema de notas privadas por usuario.

## Stack

- Frontend: React + TypeScript + Vite
- Backend: Node.js + Express + TypeScript
- Base de datos: MySQL
- Seguridad: bcrypt + JWT

## Estructura

```txt
backend/   API REST, auth, middleware, controladores, MySQL
frontend/  React TS, contexto de auth, páginas y componentes
```

## Primer arranque local

1. Instala dependencias:

```bash
npm install
```

2. Crea la base de datos MySQL y ejecuta:

```bash
mysql -u root -p < backend/database/schema.sql
```

3. Copia variables de entorno:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

4. Edita `backend/.env` con tus credenciales reales de MySQL.

5. Ejecuta todo:

```bash
npm run dev
```

## Validación profesional

```bash
npm run typecheck
npm run build
npm run lint
npm run test --workspace backend
```

Las pruebas del backend usan la base configurada en `backend/.env`, crean usuarios con emails temporales y limpian solo esos usuarios al finalizar.

## Rutas API

Auth:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

Notas:

- `GET /api/notes`
- `POST /api/notes`
- `PUT /api/notes/:id`
- `DELETE /api/notes/:id`

Todas las rutas de notas requieren header:

```txt
Authorization: Bearer <token>
```

Documentación completa:

- [Plan de trabajo](docs/01-plan-de-trabajo.md)
- [Contrato de API](docs/02-api.md)
- [Deploy](docs/03-deploy.md)
