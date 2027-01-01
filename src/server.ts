import os from "os";
import cors from "cors";
import dotenv from "dotenv";
import express, { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { connectDB } from "./config/dbConnect.js";
import config from "./config/default.js";
import errorHandler from "./middleware/error.js";
import authRouter from "./routes/authRoute.js";
import projectRouter from "./routes/projectRoute.js";
import templateRouter from "./routes/templateRoute.js";
import snippetRouter from "./routes/snippetRoute.js";
import adminRouter from "./routes/adminRoute.js";
import userRouter from "./routes/userRoute.js";
import codeRouter from "./routes/codeRoute.js";
import { v2 as cloudinary } from "cloudinary";
import fileUpload from "express-fileupload";

// Initialize environment variables
dotenv.config();

// Create Express application
const app = express();

// middleware setup
app.use(express.json());
app.use(fileUpload({ useTempFiles: true, tempFileDir: os.tmpdir() }));

// enable cors
app.use(cors({ origin: config.clientUrl, credentials: true }));

// Ensure DB connection is ready for serverless invocations
app.use(async (req: Request, res: Response, next: NextFunction) => {
  if (req.path === "/health" || req.path === "/") {
    return next();
  }
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

// cloudinary configuration
cloudinary.config({
  cloud_name: config.cloudinarySettings.cloudName,
  api_key: config.cloudinarySettings.apiKey,
  api_secret: config.cloudinarySettings.apiSecret,
});

// Root route
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    status: "ok",
    message: "CodeIDE Backend API is running",
  });
});

// Health check route
app.get("/health", async (req: Request, res: Response) => {
  try {
    await connectDB();
  } catch {
    // readyState below will reflect disconnected state
  }
  const dbStatus = mongoose.connection.readyState === 1 ? "connected" : "disconnected";
  res.status(200).json({
    status: "ok",
    dbStatus,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

//Route setup
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/templates", templateRouter);
app.use("/api/v1/projects", projectRouter);
app.use("/api/v1/snippets", snippetRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/code", codeRouter);

//Error handling middleware
app.use(errorHandler);

const start = async () => {
  try {
    await connectDB();

    app.listen(config.port, () => {
      console.log(`Server is listening on port : ${config.port}`);
    });
  } catch (error) {
    console.log(error);
  }
};

if (!process.env.VERCEL) {
  start();
}

export default app;
