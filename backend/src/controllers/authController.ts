import bcrypt from "bcryptjs";
import type { RowDataPacket } from "mysql2";
import { z } from "zod";
import { db } from "../config/db.js";
import type { SafeUser, User } from "../types.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { signToken } from "../utils/jwt.js";

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(150).toLowerCase(),
  password: z.string().min(8).max(72)
});

const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1)
});

function toSafeUser(user: User): SafeUser {
  const { password_hash, ...safeUser } = user;
  return safeUser;
}

export const register = asyncHandler(async (req, res) => {
  const data = registerSchema.parse(req.body);

  const [existingRows] = await db.query<RowDataPacket[]>(
    "SELECT id FROM users WHERE email = ? LIMIT 1",
    [data.email]
  );

  if (existingRows.length > 0) {
    throw new AppError(409, "Este email ya está registrado");
  }

  const passwordHash = await bcrypt.hash(data.password, 12);

  const [result] = await db.query(
    "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
    [data.name, data.email, passwordHash]
  );

  const insertId = Number((result as { insertId: number }).insertId);
  const [rows] = await db.query<RowDataPacket[]>(
    "SELECT id, name, email, created_at, updated_at FROM users WHERE id = ?",
    [insertId]
  );

  const user = rows[0] as SafeUser;
  const token = signToken({ userId: user.id });

  res.status(201).json({ user, token });
});

export const login = asyncHandler(async (req, res) => {
  const data = loginSchema.parse(req.body);

  const [rows] = await db.query<RowDataPacket[]>(
    "SELECT * FROM users WHERE email = ? LIMIT 1",
    [data.email]
  );

  const user = rows[0] as User | undefined;

  if (!user) {
    throw new AppError(401, "Credenciales inválidas");
  }

  const passwordMatches = await bcrypt.compare(data.password, user.password_hash);

  if (!passwordMatches) {
    throw new AppError(401, "Credenciales inválidas");
  }

  const token = signToken({ userId: user.id });
  res.json({ user: toSafeUser(user), token });
});

export const getMe = asyncHandler(async (req, res) => {
  const [rows] = await db.query<RowDataPacket[]>(
    "SELECT id, name, email, created_at, updated_at FROM users WHERE id = ? LIMIT 1",
    [req.userId]
  );

  const user = rows[0] as SafeUser | undefined;

  if (!user) {
    throw new AppError(404, "Usuario no encontrado");
  }

  res.json({ user });
});
