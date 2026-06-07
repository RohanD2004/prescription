import express from 'express';
import { httpLogger } from './config/logger.js';
import healthRouter from './routes/v1/health.routes.js';
import errorMiddleware from './middlewares/error.middleware.js';
import dotenv from 'dotenv';
import prouter from './routes/user.route.js';
dotenv.config();

const app = express();


// Parse JSON bodies
app.use(express.json());

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

// Security middleware
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';

// Security headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"]
    }
  }
}));

// CORS configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.ALLOWED_ORIGINS?.split(',') || []
    : '*',
  credentials: true
}));



// Welcome route
app.get('/', (req, res) => {
  res.json({
    message: '🚀 Server is running!',
    timestamp: new Date().toISOString(),
    docs: '/api/v1/health'
  });
});

// API routes
app.use('/api/health', healthRouter);
app.use('/api',prouter);

// Error handling must be last
app.use(errorMiddleware);
app.use(httpLogger);
// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
    timestamp: new Date().toISOString()
  });
});

export default app;
