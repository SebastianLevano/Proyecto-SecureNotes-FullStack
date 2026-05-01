# Contrato de API

Base local:

```txt
http://localhost:4000
```

Base de rutas:

```txt
/api
```

Formato:

- Request body: JSON.
- Response body: JSON, excepto `DELETE /notes/:id`, que responde `204 No Content`.
- Auth: JWT por header `Authorization`.

## Health

### GET /health

Verifica que la API esté corriendo.

Response `200`:

```json
{
  "status": "ok"
}
```

## Auth

### POST /api/auth/register

Crea un usuario y devuelve token.

Body:

```json
{
  "name": "Sebastian",
  "email": "sebastian@example.com",
  "password": "password123"
}
```

Response `201`:

```json
{
  "user": {
    "id": 1,
    "name": "Sebastian",
    "email": "sebastian@example.com",
    "created_at": "2026-05-01T04:00:00.000Z",
    "updated_at": "2026-05-01T04:00:00.000Z"
  },
  "token": "jwt_token"
}
```

Errores:

- `400`: datos inválidos.
- `409`: email ya registrado.
- `500`: error interno.

### POST /api/auth/login

Inicia sesión con email y contraseña.

Body:

```json
{
  "email": "sebastian@example.com",
  "password": "password123"
}
```

Response `200`:

```json
{
  "user": {
    "id": 1,
    "name": "Sebastian",
    "email": "sebastian@example.com",
    "created_at": "2026-05-01T04:00:00.000Z",
    "updated_at": "2026-05-01T04:00:00.000Z"
  },
  "token": "jwt_token"
}
```

Errores:

- `400`: datos inválidos.
- `401`: credenciales inválidas.
- `500`: error interno.

### GET /api/auth/me

Devuelve el usuario autenticado.

Headers:

```txt
Authorization: Bearer jwt_token
```

Response `200`:

```json
{
  "user": {
    "id": 1,
    "name": "Sebastian",
    "email": "sebastian@example.com",
    "created_at": "2026-05-01T04:00:00.000Z",
    "updated_at": "2026-05-01T04:00:00.000Z"
  }
}
```

Errores:

- `401`: token requerido, inválido o expirado.
- `404`: usuario no encontrado.

## Notes

Todas las rutas de notas requieren:

```txt
Authorization: Bearer jwt_token
```

### GET /api/notes

Lista solo las notas del usuario autenticado.

Response `200`:

```json
{
  "notes": [
    {
      "id": 1,
      "user_id": 1,
      "title": "Pendientes",
      "content": "Preparar deploy",
      "created_at": "2026-05-01T04:00:00.000Z",
      "updated_at": "2026-05-01T04:00:00.000Z"
    }
  ]
}
```

### POST /api/notes

Crea una nota para el usuario autenticado.

Body:

```json
{
  "title": "Pendientes",
  "content": "Preparar deploy"
}
```

Response `201`:

```json
{
  "note": {
    "id": 1,
    "user_id": 1,
    "title": "Pendientes",
    "content": "Preparar deploy",
    "created_at": "2026-05-01T04:00:00.000Z",
    "updated_at": "2026-05-01T04:00:00.000Z"
  }
}
```

Errores:

- `400`: datos inválidos.
- `401`: token requerido, inválido o expirado.

### PUT /api/notes/:id

Edita una nota del usuario autenticado.

Body:

```json
{
  "title": "Pendientes actualizados",
  "content": "Deploy y documentación"
}
```

Response `200`:

```json
{
  "note": {
    "id": 1,
    "user_id": 1,
    "title": "Pendientes actualizados",
    "content": "Deploy y documentación",
    "created_at": "2026-05-01T04:00:00.000Z",
    "updated_at": "2026-05-01T04:20:00.000Z"
  }
}
```

Errores:

- `400`: ID o datos inválidos.
- `401`: token requerido, inválido o expirado.
- `404`: nota no encontrada o no pertenece al usuario.

### DELETE /api/notes/:id

Elimina una nota del usuario autenticado.

Response:

```txt
204 No Content
```

Errores:

- `400`: ID inválido.
- `401`: token requerido, inválido o expirado.
- `404`: nota no encontrada o no pertenece al usuario.

## Regla de Seguridad Principal

El backend nunca consulta, actualiza ni elimina notas solo por `id`.

Siempre usa:

```sql
WHERE id = ? AND user_id = ?
```

Eso asegura que un usuario no pueda acceder a notas de otro usuario aunque conozca el ID.
