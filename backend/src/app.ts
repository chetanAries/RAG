import express from "express";
import cors from "cors";
import ingestRouter from "./routes/ingest.js";
import queryRouter from "./routes/query.js";
import statusRouter from "./routes/status.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/status", statusRouter);
app.use("/api/ingest", ingestRouter);
app.use("/api/query", queryRouter);

export default app;
