import express from "express";
import cors from "cors";
import { env } from "./env.js";
import { health } from "./routes/health.js";
import { authRoutes } from "./routes/auth.js";
import { projectsRoutes } from "./routes/projects.js";
import { tasksRoutes } from "./routes/tasks.js";

const app = express();
app.set("trust proxy", true);
app.use(cors({ origin: env.corsOrigin === "*" ? true : env.corsOrigin, credentials: true }));
app.use(express.json());

app.use("/api", health);
app.use("/api", authRoutes);
app.use("/api", projectsRoutes);
app.use("/api", tasksRoutes);

app.listen(env.port, () => {
  console.log(`[api] listening on :${env.port}`);
});

