// Load environment variables FIRST - before any other imports
import './env.js';

import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import * as Sentry from '@sentry/node';
import connectDB from './db/connect.js';
import { createSecurityMiddleware } from './middleware/security.js';
import { validateConfig } from './utils/config-validator.js';
import { errorMiddleware } from './utils/error-handler.js';
import authRoutes from './api/auth.js';
import userRoutes from './api/users.js';
import messageRoutes from './api/messages.js';
import { setupSocketHandlers } from './websocket/socket.js';
import { authMiddleware } from './auth/jwt.js';
import rateLimit from 'express-rate-limit';

// Validate environment variables (loaded in env.js)
const config = validateConfig();

// ✅ Initialize Sentry for Node/Express (safe init)
try {
  if (config.SENTRY_DSN) {
    Sentry.init({
      dsn: config.SENTRY_DSN,
      environment: config.NODE_ENV,
      tracesSampleRate: 1.0,
    });
    console.log('Sentry initialized');
  } else {
    console.warn('Sentry DSN not provided; skipping Sentry initialization');
  }
} catch (err) {
  console.error('Failed to initialize Sentry:', err);
}

const app = express();
const server = http.createServer(app);

// ✅ Sentry request + tracing middleware (only if initialized)
if (config.SENTRY_DSN && Sentry.Handlers) {
  app.use(Sentry.Handlers.requestHandler());
  app.use(Sentry.Handlers.tracingHandler());
}

// Apply security middleware
createSecurityMiddleware(app);

// Rate limiting
const limiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS,
  max: config.RATE_LIMIT_MAX,
  message: { error: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api/', limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.get('/', (req, res) => {
  res.json({ message: '✅ Nodelink API is running securely', version: '1.0.0' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/messages', authMiddleware, messageRoutes);

// ✅ Sentry error handler must be before your custom error handler (only if initialized)
if (config.SENTRY_DSN && Sentry.Handlers) {
  app.use(Sentry.Handlers.errorHandler());
}

// Your custom error handler (logs + response shaping)
app.use(errorMiddleware);

// WebSocket setup
const io = new Server(server, {
  cors: {
    origin: config.NODE_ENV === 'production'
      ? [config.HOST || 'https://nodelink.app']
      : [
        config.HOST || 'http://localhost:8081',
        'http://localhost:3000'
      ],
    credentials: true
  },
  pingTimeout: 60000,
  pingInterval: 25000
});
setupSocketHandlers(io);

// Database connection
connectDB();

// Global process-level error capture
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
  Sentry.captureException(reason);
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  Sentry.captureException(err);
});

const PORT = config.PORT || 4000;
try {
  server.listen(PORT, () => {
    console.log(`🚀 Nodelink server running securely on port ${PORT}`);
    console.log(`🔒 Environment: ${config.NODE_ENV}`);
  });
} catch (err) {
  console.error(`Failed to start server on port ${PORT}:`, err);
  Sentry.captureException(err);
  process.exit(1);
}

export default app;
