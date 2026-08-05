import express from "express";
import cors from "cors";
import ingestRouter from "./routes/ingest.js";
import queryRouter from "./routes/query.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/ingest", ingestRouter);
app.use("/api/query", queryRouter);

export default app;
