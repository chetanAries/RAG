import express from "express";
import cors from "cors";
import { config } from "./config/env.js";
import healthRouter from "./routes/health.js";
import ingestRouter from "./routes/ingest.js";
import queryRouter from "./routes/query.js";
import statusRouter from "./routes/status.js";

const app = express();

const corsOptions =
  config.corsOrigin === "*"
    ? undefined
    : {
        origin: config.corsOrigin.split(",").map((value) => value.trim()),
      };

app.use(cors(corsOptions));
app.use(express.json());

/** Production / Docker health probe — detailed dependency report */
app.use("/health", healthRouter);

/** Existing frontend-compatible lightweight health endpoint */
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "rag-explorer-backend",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/status", statusRouter);
app.use("/api/ingest", ingestRouter);
app.use("/api/query", queryRouter);

export default app;
