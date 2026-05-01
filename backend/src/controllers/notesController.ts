import type { RowDataPacket } from "mysql2";
import { z } from "zod";
import { db } from "../config/db.js";
import type { Note } from "../types.js";
import { AppError, asyncHandler } from "../utils/errors.js";

const noteSchema = z.object({
  title: z.string().trim().min(1).max(150),
  content: z.string().trim().min(1)
});

export const getNotes = asyncHandler(async (req, res) => {
  const [rows] = await db.query<RowDataPacket[]>(
    "SELECT id, user_id, title, content, created_at, updated_at FROM notes WHERE user_id = ? ORDER BY updated_at DESC",
    [req.userId]
  );

  res.json({ notes: rows as Note[] });
});

export const createNote = asyncHandler(async (req, res) => {
  const data = noteSchema.parse(req.body);

  const [result] = await db.query(
    "INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)",
    [req.userId, data.title, data.content]
  );

  const insertId = Number((result as { insertId: number }).insertId);
  const [rows] = await db.query<RowDataPacket[]>(
    "SELECT id, user_id, title, content, created_at, updated_at FROM notes WHERE id = ? AND user_id = ?",
    [insertId, req.userId]
  );

  res.status(201).json({ note: rows[0] as Note });
});

export const updateNote = asyncHandler(async (req, res) => {
  const noteId = Number(req.params.id);
  const data = noteSchema.parse(req.body);

  if (!Number.isInteger(noteId)) {
    throw new AppError(400, "ID de nota inválido");
  }

  const [result] = await db.query(
    "UPDATE notes SET title = ?, content = ? WHERE id = ? AND user_id = ?",
    [data.title, data.content, noteId, req.userId]
  );

  if ((result as { affectedRows: number }).affectedRows === 0) {
    throw new AppError(404, "Nota no encontrada");
  }

  const [rows] = await db.query<RowDataPacket[]>(
    "SELECT id, user_id, title, content, created_at, updated_at FROM notes WHERE id = ? AND user_id = ?",
    [noteId, req.userId]
  );

  res.json({ note: rows[0] as Note });
});

export const deleteNote = asyncHandler(async (req, res) => {
  const noteId = Number(req.params.id);

  if (!Number.isInteger(noteId)) {
    throw new AppError(400, "ID de nota inválido");
  }

  const [result] = await db.query("DELETE FROM notes WHERE id = ? AND user_id = ?", [
    noteId,
    req.userId
  ]);

  if ((result as { affectedRows: number }).affectedRows === 0) {
    throw new AppError(404, "Nota no encontrada");
  }

  res.status(204).send();
});
