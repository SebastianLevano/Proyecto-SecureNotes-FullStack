import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "../app.js";
import { db } from "../config/db.js";
import type { Note, User } from "../types.js";

const testRunId = Date.now();
const emailPrefix = `test-${testRunId}`;
const password = "password123";

type RegisterResponse = {
  user: Omit<User, "password_hash">;
  token: string;
};

type NoteResponse = {
  note: Note;
};

async function cleanupTestUsers() {
  await db.query("DELETE FROM users WHERE email LIKE ?", [`${emailPrefix}%`]);
}

async function registerUser(label: string) {
  const email = `${emailPrefix}-${label}@example.com`;

  const response = await request(app).post("/api/auth/register").send({
    name: `Test ${label}`,
    email,
    password
  });

  expect(response.status).toBe(201);

  return response.body as RegisterResponse;
}

beforeAll(async () => {
  await cleanupTestUsers();
});

afterAll(async () => {
  await cleanupTestUsers();
  await db.end();
});

describe("auth", () => {
  it("registers a user without exposing the password hash", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "Test Auth",
      email: `${emailPrefix}-auth@example.com`,
      password
    });

    expect(response.status).toBe(201);
    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user).toMatchObject({
      name: "Test Auth",
      email: `${emailPrefix}-auth@example.com`
    });
    expect(response.body.user.password_hash).toBeUndefined();
  });

  it("rejects duplicated emails", async () => {
    const email = `${emailPrefix}-duplicate@example.com`;

    await request(app).post("/api/auth/register").send({
      name: "Duplicate One",
      email,
      password
    });

    const response = await request(app).post("/api/auth/register").send({
      name: "Duplicate Two",
      email,
      password
    });

    expect(response.status).toBe(409);
    expect(response.body.message).toBe("Este email ya está registrado");
  });

  it("logs in and returns the current user with a token", async () => {
    const email = `${emailPrefix}-login@example.com`;

    await request(app).post("/api/auth/register").send({
      name: "Login User",
      email,
      password
    });

    const loginResponse = await request(app).post("/api/auth/login").send({
      email,
      password
    });

    expect(loginResponse.status).toBe(200);
    expect(loginResponse.body.token).toEqual(expect.any(String));

    const meResponse = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${loginResponse.body.token}`);

    expect(meResponse.status).toBe(200);
    expect(meResponse.body.user.email).toBe(email);
  });

  it("protects private auth routes", async () => {
    const response = await request(app).get("/api/auth/me");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Token requerido");
  });
});

describe("notes", () => {
  it("creates, updates, lists and deletes notes for the authenticated user", async () => {
    const { token } = await registerUser("notes-owner");

    const createResponse = await request(app)
      .post("/api/notes")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Primera nota",
        content: "Contenido inicial"
      });

    expect(createResponse.status).toBe(201);
    const createdNote = (createResponse.body as NoteResponse).note;
    expect(createdNote.title).toBe("Primera nota");

    const updateResponse = await request(app)
      .put(`/api/notes/${createdNote.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Nota actualizada",
        content: "Contenido actualizado"
      });

    expect(updateResponse.status).toBe(200);
    expect(updateResponse.body.note.title).toBe("Nota actualizada");

    const listResponse = await request(app)
      .get("/api/notes")
      .set("Authorization", `Bearer ${token}`);

    expect(listResponse.status).toBe(200);
    expect(listResponse.body.notes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: createdNote.id,
          title: "Nota actualizada"
        })
      ])
    );

    const deleteResponse = await request(app)
      .delete(`/api/notes/${createdNote.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(deleteResponse.status).toBe(204);
  });

  it("keeps notes isolated between users", async () => {
    const owner = await registerUser("owner");
    const outsider = await registerUser("outsider");

    const createResponse = await request(app)
      .post("/api/notes")
      .set("Authorization", `Bearer ${owner.token}`)
      .send({
        title: "Nota privada",
        content: "Solo la debe ver el owner"
      });

    const privateNote = (createResponse.body as NoteResponse).note;

    const outsiderListResponse = await request(app)
      .get("/api/notes")
      .set("Authorization", `Bearer ${outsider.token}`);

    expect(outsiderListResponse.status).toBe(200);
    expect(outsiderListResponse.body.notes).toEqual([]);

    const outsiderUpdateResponse = await request(app)
      .put(`/api/notes/${privateNote.id}`)
      .set("Authorization", `Bearer ${outsider.token}`)
      .send({
        title: "Intento externo",
        content: "No debe actualizarse"
      });

    expect(outsiderUpdateResponse.status).toBe(404);

    const ownerListResponse = await request(app)
      .get("/api/notes")
      .set("Authorization", `Bearer ${owner.token}`);

    expect(ownerListResponse.body.notes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: privateNote.id,
          title: "Nota privada"
        })
      ])
    );
  });

  it("requires authentication for notes", async () => {
    const response = await request(app).get("/api/notes");

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("Token requerido");
  });
});
