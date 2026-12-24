import cors from "cors";
import express from "express";
import helmet from "helmet";
import { config } from "./config.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { healthRouter } from "./routes/health.js";
import { metaRouter } from "./routes/meta.js";

export const app = express();

app.use(helmet());
app.use(cors({ origin: config.corsOrigins }));
app.use(express.json());

app.use("/api", healthRouter);
app.use("/api", metaRouter);
app.use("/api", notFoundHandler);
app.use(errorHandler);
