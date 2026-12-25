import cors from "cors";
import express from "express";
import helmet from "helmet";
import { config } from "./config.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { healthRouter } from "./routes/health.js";
import { metaRouter } from "./routes/meta.js";
import { statesRouter } from "./routes/states.js";
import { summaryRouter } from "./routes/summary.js";
import { geoRouter } from "./routes/geo.js";
import { rankingRouter } from "./routes/ranking.js";
import { projectsRouter } from "./routes/projects.js";

export const app = express();

app.use(helmet());
app.use(cors({ origin: config.corsOrigins }));
app.use(express.json());

app.use("/api", healthRouter);
app.use("/api", metaRouter);
app.use("/api/states", statesRouter);
app.use("/api", summaryRouter);
app.use("/api/geo", geoRouter);
app.use("/api/indicators", rankingRouter);
app.use("/api", projectsRouter);
app.use("/api", notFoundHandler);
app.use(errorHandler);
