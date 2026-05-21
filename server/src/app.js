import cors from "cors";
import express from "express";

import aiRoutes from "./routes/aiRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import pdfRoutes from "./routes/pdfRoutes.js";
import resumeRoutes from "./routes/resumeRoutes.js";

export const createApp = () => {
  const app = express();

  app.use(
    cors()
  )

  app.use(express.json({ limit: "2mb" }));
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
  });

  app.get("/api/health", (_, res) => {
    res.json({ ok: true });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/resumes", resumeRoutes);
  app.use("/api/ai", aiRoutes);
  app.use("/api/pdf", pdfRoutes);

  app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).json({
      message: err.message || "Internal Server Error",
    });
  });

  return app;
};