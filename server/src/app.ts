import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";

import { env } from "./config/env.js";

import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

import { healthRouter } from "./routes/health.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { adminRouter } from "./routes/admin.routes.js";
import { bookRouter } from "./routes/book.routes.js";
import { aiRouter } from "./routes/ai.routes.js";
import { recommendationRouter } from "./routes/recommendation.routes.js";

export const app = express();

app.disable("x-powered-by");

app.use(helmet());

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(
  express.urlencoded({
    extended: true
  })
);

app.use(
  morgan(
    env.NODE_ENV === "production"
      ? "combined"
      : "dev"
  )
);

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message:
      "Library Management System API",
    version: "1.0.0"
  });
});

app.use("/api/health", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/books", bookRouter);
app.use("/api/ai", aiRouter);
app.use("/api/recommendations",recommendationRouter);

app.use(notFound);
app.use(errorHandler);

