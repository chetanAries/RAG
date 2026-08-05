import { Router } from "express";
import { getSystemStatus } from "../services/status.js";

const statusRouter = Router();

statusRouter.get("/", async (_req, res) => {
  try {
    const status = await getSystemStatus();
    res.status(200).json(status);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to collect system status";
    console.error("Status check failed:", error);
    res.status(500).json({
      checkedAt: new Date().toISOString(),
      overall: "down",
      services: [],
      message,
    });
  }
});

export default statusRouter;
