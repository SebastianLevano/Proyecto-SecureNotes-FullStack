import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { authRoutes } from "./routes/authRoutes.js";
import { notesRoutes } from "./routes/notesRoutes.js";
import { errorHandler } from "./utils/errors.js";

export const app = express();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.ALLOWED_ORIGINS.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Origen no permitido por CORS"));
    }
  })
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/notes", notesRoutes);
app.use(errorHandler);
