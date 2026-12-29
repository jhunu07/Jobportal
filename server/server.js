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

const allowedOrigins = (process.env.ALLOWED_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many requests, please try again later" },
});

(async () => {
  try {
    // Connect to MongoDB and Cloudinary
    await connection();
    await connectCloudinary();

    // Security middleware
    app.use(helmet());
    app.use(cors({
      origin: (origin, callback) => {
        // Allow requests with no origin (e.g. webhooks, mobile apps, curl)
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error("Not allowed by CORS"));
      },
      credentials: true,
    }));

    // Raw body parser for Clerk/Svix webhook signature verification (must be before express.json)
    app.post('/webhooks', express.raw({ type: 'application/json' }), clerkWebhooks);

    app.use(express.json({ limit: '1mb' }));
    app.use(clerkMiddleware());
    app.use('/api', apiLimiter);

    // Health check
    app.get('/', (_req, res) => res.send('SERVER WORKING'));

    // API routes
    app.use('/api/company', companyRoutes);
    app.use('/api/jobs', jobRoutes);
    app.use('/api/users', userRoutes);

    // Global error handler (handles multer errors, CORS errors, etc. without leaking stack traces)
    app.use((err, _req, res, _next) => {
      if (err?.message === "Not allowed by CORS") {
        return res.status(403).json({ success: false, message: "Origin not allowed" });
      }
      if (err?.name === "MulterError" || err?.message?.includes("Only JPEG") || err?.message?.includes("Only PDF")) {
        return res.status(400).json({ success: false, message: err.message });
      }
      console.error("Unhandled server error:", err?.message || err);
      return res.status(500).json({ success: false, message: "Internal server error" });
    });

    // Start server
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server failed to start:", error);
    process.exit(1);
  }
})();
