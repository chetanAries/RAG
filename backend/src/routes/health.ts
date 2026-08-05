import { Router } from "express";
import { buildHealthReport } from "../services/health.js";

const healthRouter = Router();

healthRouter.get("/", async (_req, res) => {
  try {
    const report = await buildHealthReport();
    res.status(200).json(report);
  } catch (error) {
    console.error("Health check failed:", error);
    res.status(500).json({
      api: true,
      chroma: false,
      groq: false,
      embeddings: false,
      documents: 0,
      chunks: 0,
    });
  }
});

export default healthRouter;
