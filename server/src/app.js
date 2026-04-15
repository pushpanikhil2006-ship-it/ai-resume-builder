import cors from "cors";
import express from "express";
import aiRoutes from "./routes/aiRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import pdfRoutes from "./routes/pdfRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";

export const createApp = () => {
  const app = express();
  app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_, res) => res.json({ ok: true }));
  app.use("/api/auth", authRoutes);
  app.use("/api/resumes", resumeRoutes);
  app.use("/api/ai", aiRoutes);
  app.use("/api/pdf", pdfRoutes);
  app.use((err, _req, res, _next) => res.status(500).json({ message: err.message || "Internal Server Error" }));
  return app;
};
