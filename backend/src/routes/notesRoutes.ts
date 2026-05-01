import { Router } from "express";
import {
  createNote,
  deleteNote,
  getNotes,
  updateNote
} from "../controllers/notesController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

export const notesRoutes = Router();

notesRoutes.use(authMiddleware);
notesRoutes.get("/", getNotes);
notesRoutes.post("/", createNote);
notesRoutes.put("/:id", updateNote);
notesRoutes.delete("/:id", deleteNote);
