import express from "express";

import { ApiError } from "./utils/ApiError.js";
import { ApiResponse } from "./utils/ApiResponse.js";

import { errorHandler } from "./middlewares/error.middleware.js";

import auditRoutes from "./routes/audit.routes.js";

const app = express();

app.disable("x-powered-by");

app.use(
  express.json({
    limit: "10kb",
  }),
);

app.use(express.static("public"));

app.get("/api/health", (req, res) => {
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        status: "running",
      },
      "SEO Intelligence API is running",
    ),
  );
});

app.use("/api/audit", auditRoutes);

app.use((req, res, next) => {
  next(new ApiError(404, "Route not found"));
});

app.use(errorHandler);

export { app };
