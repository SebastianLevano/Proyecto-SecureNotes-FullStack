# Deploy

Objetivo:

- Frontend en Vercel.
- Backend en Render.
- Base de datos MySQL online.

## 1. Preparar Base de Datos Online

Puedes usar un proveedor MySQL como Railway, Aiven, Clever Cloud u otro servicio compatible con MySQL.

Necesitas guardar estos datos:

```txt
DB_HOST=
DB_PORT=3306
DB_USER=
DB_PASSWORD=
DB_NAME=secure_notes
```

Luego ejecuta el SQL de:

```txt
backend/database/schema.sql
```

Si el proveedor no permite `CREATE DATABASE`, crea la base desde su panel y ejecuta solo las tablas.

## 2. Deploy Backend en Render

Root directory:

```txt
backend
```

Build command:

```bash
npm install && npm run build
```

Start command:

```bash
npm run start
```

Variables de entorno:

```txt
PORT=4000
NODE_ENV=production
ALLOWED_ORIGINS=https://tu-frontend.vercel.app

DB_HOST=tu-host-mysql
DB_PORT=3306
DB_USER=tu-usuario
DB_PASSWORD=tu-password
DB_NAME=secure_notes

JWT_SECRET=una_clave_larga_privada_y_aleatoria
JWT_EXPIRES_IN=7d
```

Cuando Render publique el backend, valida:

```txt
https://tu-backend.onrender.com/health
```

Debe responder:

```json
{
  "status": "ok"
}
```

## 3. Deploy Frontend en Vercel

Root directory:

```txt
frontend
```

Build command:

```bash
npm run build
```

Output directory:

```txt
dist
```

Variable de entorno:

```txt
VITE_API_URL=https://tu-backend.onrender.com/api
```

## 4. Conectar CORS

Después de tener la URL final de Vercel, vuelve a Render y actualiza:

```txt
ALLOWED_ORIGINS=https://tu-frontend.vercel.app
```

Si necesitas permitir local y producción al mismo tiempo:

```txt
ALLOWED_ORIGINS=http://localhost:5173,https://tu-frontend.vercel.app
```

## 5. Checklist Final

- `/health` del backend responde `200`.
- Registro funciona desde Vercel.
- Login funciona desde Vercel.
- Crear nota funciona.
- Editar nota funciona.
- Eliminar nota funciona.
- Usuario B no ve notas de usuario A.

## 6. Comandos Locales Antes de Deploy

Ejecuta desde la raíz:

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

Si todo pasa, el proyecto está listo para subir.
