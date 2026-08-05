import { Router } from "express";
import { runIngestion } from "../services/ingest.js";

const ingestRouter = Router();

ingestRouter.post("/", async (_req, res) => {
  try {
    const result = await runIngestion();
    res.status(200).json({
      success: true,
      message: "Ingestion completed",
      ...result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown ingestion error";
    console.error("Ingestion failed:", error);
    res.status(500).json({
      success: false,
      message,
    });
  }
});

export default ingestRouter;
