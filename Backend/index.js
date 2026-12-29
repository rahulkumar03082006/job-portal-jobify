import express, { urlencoded } from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { connectDB } from "./config/dbConnection.js";
import { isCloudinaryConfigured } from "./config/runtimeConfig.js";
import userRoutes from "./routes/user.routes.js";
import companyRoutes from "./routes/company.routes.js";
import jobRoutes from "./routes/job.routes.js";
import applicationRoutes from "./routes/application.routes.js";
import { v2 as cloudinary } from "cloudinary";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDistPath = path.resolve(__dirname, "../Frontend/dist");

const app = express();

// Trust Render / reverse proxy so req.secure and X-Forwarded-Proto are accurate
app.set("trust proxy", 1);

// Middleware
app.use(express.json({ limit: "5mb" }));
app.use(urlencoded({ extended: true, limit: "5mb" }));
app.use(cookieParser());

const normalizeOrigin = (origin) => origin.trim().replace(/\/+$/, "");

const configuredOrigins = [
  "http://localhost:3000",
  "http://localhost:5173",
  "https://job-portal-wine-seven.vercel.app",
  ...(process.env.FRONTEND_URL || "").split(","),
  ...(process.env.CORS_ORIGINS || "").split(","),
]
  .map((o) => normalizeOrigin(o))
  .filter(Boolean);

const isAllowedOrigin = (origin) => {
  if (!origin) return true; // same-origin / server-to-server / curl
  const clean = normalizeOrigin(origin);
  if (configuredOrigins.includes(clean)) return true;
  // Allow HTTPS Vercel preview deployments for this project
  if (/^https:\/\/job-portal-[a-z0-9-]+\.vercel\.app$/i.test(clean)) return true;
  // Allow AI Studio preview origins
  if (/^https:\/\/ais-(dev|pre)-[a-z0-9-]+\.[a-z0-9-]+\.run\.app$/i.test(clean)) return true;
  return false;
};

const corsOptions = {
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
};

app.use(cors(corsOptions));

const PORT = Number(process.env.PORT) || 3000;

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

// Health check for Render
app.get("/api/health", (req, res) => {
  res.status(200).json({ ok: true });
});

// API endpoints
app.use("/api/user", userRoutes);
app.use("/api/company", companyRoutes);
app.use("/api/job", jobRoutes);
app.use("/api/application", applicationRoutes);

// Serve built frontend when present
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.use((req, res, next) => {
    if (req.method === "GET" && !req.path.startsWith("/api")) {
      return res.sendFile(path.join(frontendDistPath, "index.html"));
    }
    next();
  });
}

// Error handler (including Multer & Mongoose errors)
app.use((err, req, res, next) => {
  if (err?.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      message: "File size must be under 5MB",
      success: false,
    });
  }
  if (
    err?.name === "MongooseError" ||
    err?.name === "MongoNetworkError" ||
    err?.message?.includes("buffering timed out")
  ) {
    console.warn("[Server] Database offline — returning fallback response");
    if (req.method === "GET") {
      return res.status(503).json({
        message: "Database temporarily unavailable",
        success: false,
      });
    }
    return res.status(503).json({
      message: "Service temporarily unavailable (database offline)",
      success: false,
    });
  }
  console.error("Unhandled server error:", err);
  return res.status(500).json({ message: "Internal server error", success: false });
});

app.listen(PORT, "0.0.0.0", () => {
  connectDB();
  console.log(`Server is running on port ${PORT}`);
});
