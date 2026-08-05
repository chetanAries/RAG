import { Router } from "express";
import { runQuery } from "../services/query.js";

const queryRouter = Router();

queryRouter.post("/", async (req, res) => {
  try {
    const query =
      typeof req.body?.query === "string"
        ? req.body.query
        : typeof req.body?.question === "string"
          ? req.body.question
          : null;

    if (!query) {
      res.status(400).json({
        success: false,
        message: 'Request body must include a string "query" field.',
      });
      return;
    }

    const result = await runQuery(query);
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown query error";
    console.error("Query failed:", error);
    res.status(500).json({
      success: false,
      message,
    });
  }
});

export default queryRouter;
