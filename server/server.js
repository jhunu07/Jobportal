import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import dotenv from "dotenv";
dotenv.config();

import connection from './config/db.js';
import connectCloudinary from './config/cloudinary.js';
import companyRoutes from './routes/companyRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import userRoutes from './routes/userRoutes.js';
import { clerkMiddleware } from '@clerk/express';
import clerkWebhooks from './controllers/webhooks.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Required behind Vercel / reverse proxies for express-rate-limit and client IP detection
app.set('trust proxy', 1);

const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

// Ensure DB & Cloudinary connect once per cold start (never before CORS middleware)
let initPromise = null;
const ensureConnections = async () => {
  if (!initPromise) {
    initPromise = (async () => {
      await connection();
      await connectCloudinary();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
};

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many requests, please try again later" },
});

// Security middleware (registered synchronously for Vercel serverless compatibility)
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser requests (webhooks, curl, mobile apps)
    if (!origin) return callback(null, true);

    const normalized = origin.replace(/\/$/, '');

    // If ALLOWED_ORIGINS is configured, enforce it strictly
    if (allowedOrigins.length > 0) {
      if (allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    }

    // Fallback when ALLOWED_ORIGINS is not yet set in Vercel env vars
    return callback(null, true);
  },
  credentials: true,
}));

// Raw body parser for Clerk/Svix webhook signature verification (must be before express.json)
app.post('/webhooks', express.raw({ type: 'application/json' }), async (req, res, next) => {
  try {
    await ensureConnections();
    return clerkWebhooks(req, res, next);
  } catch (err) {
    return next(err);
  }
});

app.use(express.json({ limit: '1mb' }));
app.use(clerkMiddleware());
app.use('/api', apiLimiter);

// Health check
app.get('/', (_req, res) => res.send('SERVER WORKING'));

// Ensure DB/Cloudinary are connected before handling API routes
app.use('/api', async (_req, _res, next) => {
  try {
    await ensureConnections();
    next();
  } catch (err) {
    next(err);
  }
});

// API routes
app.use('/api/company', companyRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/users', userRoutes);

// Global error handler
app.use((err, _req, res, _next) => {
  if (err?.message === "Not allowed by CORS") {
    return res.status(403).json({ success: false, message: "Origin not allowed" });
  }
  if (
    err?.name === "MulterError" ||
    err?.message?.includes("Only JPEG") ||
    err?.message?.includes("Only PDF")
  ) {
    return res.status(400).json({ success: false, message: err.message });
  }
  console.error("Unhandled server error:", err?.message || err);
  return res.status(500).json({ success: false, message: "Internal server error" });
});

// Local server startup (Vercel imports the exported app instead)
if (!process.env.VERCEL) {
  ensureConnections()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
      });
    })
    .catch((error) => {
      console.error("Server failed to start:", error);
      process.exit(1);
    });
}

export default app;
