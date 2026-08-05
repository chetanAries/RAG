import express from "express";
import cors from "cors";
import { config } from "./config/env.js";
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

function healthHandler(_req: express.Request, res: express.Response) {
  res.json({
    status: "ok",
    service: "rag-explorer-backend",
    timestamp: new Date().toISOString(),
  });
}

/** Container / probe health endpoint */
app.get("/health", healthHandler);

/** Existing frontend-compatible health endpoint */
app.get("/api/health", healthHandler);

app.use("/api/status", statusRouter);
app.use("/api/ingest", ingestRouter);
app.use("/api/query", queryRouter);

export default app;
