import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import compression from "compression";
import cookieParser from "cookie-parser";

import { errorHandler, notFound, handleUnhandledRejection, handleUncaughtException } from "./middlewares/errorHandler";
import bullBoardAdapter from "./queues/queue-dashboard";

// Load environment variables
dotenv.config();

const app = express();

// ---------- Middlewares ----------
app.use(
  cors({
    origin: [
      "http://localhost:3000", // backend
      "http://localhost:9002", // frontend dev server
      "http://127.0.0.1:9002", // alternative localhost
      "http://127.0.0.1:3000", // alternative backend
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
  })
);

// Add CORS debugging middleware
app.use((req, res, next) => {
  console.log(`[CORS] ${req.method} ${req.url} - Origin: ${req.headers.origin}`);
  next();
});

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(morgan("dev"));
app.use(express.json());
app.use(cookieParser());
app.use(compression());

// ---------- Health check ----------
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "OK", service: "MiloKhelo API" });
});

// ---------- Routes ----------
import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";
import matchRoutes from "./routes/match.routes";
import teamRoutes from "./routes/team.routes";
import reviewRoutes from "./routes/review.routes";
import chatRoutes from "./routes/chat.routes";
import notificationRoutes from "./routes/notification.routes";

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/matches", matchRoutes);
app.use("/api/v1/teams", teamRoutes);
app.use("/api/v1/reviews", reviewRoutes);
app.use("/api/v1/chat", chatRoutes);
app.use("/api/v1/notifications", notificationRoutes);

// ---------- Admin Queue Dashboard ----------
app.use("/admin/queues", bullBoardAdapter.getRouter());

// ---------- Fallbacks ----------
app.use(notFound);
app.use(errorHandler);

// ---------- Global Error Handling ----------
process.on('unhandledRejection', handleUnhandledRejection);
process.on('uncaughtException', handleUncaughtException);

// Example: With proxy, just use relative path
const matchData = {
  // Add appropriate properties for a match, e.g.:
  teamA: "Team A",
  teamB: "Team B",
  date: "2024-06-01",
  location: "Stadium XYZ"
};

// Example usage of fetch inside an async function (remove or move to appropriate place if not needed here)
async function createMatch() {
  await fetch('/api/v1/matches', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(matchData),
  });
}
// Uncomment below to call the function if needed
// createMatch();

export default app;

// src/app/create-match/page.tsx or similar
async function postMatch() {
  await fetch('/api/v1/matches', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(matchData),
  });
}
// Uncomment below to call the function if needed
// postMatch();
