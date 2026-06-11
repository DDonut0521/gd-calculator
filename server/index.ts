import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import process from "node:process";
import { analyzePdfRouter } from "./routes/analyzePdf.js";

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 8787;

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://127.0.0.1:5173",
  }),
);
app.use(express.json());

app.get("/api/health", (_request, response) => {
  response.json({ ok: true });
});

app.use("/api/analyze-pdf", analyzePdfRouter);

app.listen(port, () => {
  console.log(`AI PDF analyzer API listening on http://127.0.0.1:${port}`);
});
