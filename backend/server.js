const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');

// Load environment variables
dotenv.config();

const { connectDB } = require('./config/db');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

const app = express();

// Trust proxy for Vercel and reverse proxies
app.set('trust proxy', 1);

// Security HTTP headers
app.use(helmet());

// Enable CORS for localhost, Vercel deployments, and custom domains
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    
    // Always allow Vercel domains and local environments
    if (
      origin.endsWith('.vercel.app') ||
      origin.includes('localhost') ||
      origin.includes('127.0.0.1')
    ) {
      return callback(null, true);
    }

    const allowed = corsOrigin.split(',').map((o) => o.trim());
    if (
      allowed.includes(origin) ||
      (process.env.NODE_ENV !== 'production' &&
        (origin.startsWith('http://localhost:') ||
          origin.startsWith('http://127.0.0.1:') ||
          origin.startsWith('http://192.168.') ||
          origin.startsWith('http://10.') ||
          origin.startsWith('http://172.')))
    ) {
      return callback(null, true);
    }
    
    // Allow by default to prevent blocking on production custom domains
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Global Rate Limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 1000 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes',
  },
});
app.use('/api/', apiLimiter);

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Painting Business Management API is running',
    version: '1.0.0',
    healthCheck: '/api/health',
    frontendUrl: 'http://localhost:5173',
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Painting Business Management API is operational',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || 'development',
    system: 'Trichy Painting Contractor Management Platform',
  });
});

// Serverless database connection assurance middleware
const mongoose = require('mongoose');
app.use(async (req, res, next) => {
  try {
    if (mongoose.connection.readyState < 1) {
      await connectDB();
    }
    next();
  } catch (err) {
    console.error('[DB Middleware Error]:', err.message);
    next(err);
  }
});

// Import and Mount Routes
const authRoutes = require('./routes/auth.routes');
const customerRoutes = require('./routes/customer.routes');
const leadRoutes = require('./routes/lead.routes');
const quotationRoutes = require('./routes/quotation.routes');
const projectRoutes = require('./routes/project.routes');
const dailyReportRoutes = require('./routes/dailyReport.routes');
const workerRoutes = require('./routes/worker.routes');
const attendanceRoutes = require('./routes/attendance.routes');
const inventoryRoutes = require('./routes/inventory.routes');
const expenseRoutes = require('./routes/expense.routes');
const invoiceRoutes = require('./routes/invoice.routes');
const paymentRoutes = require('./routes/payment.routes');
const reportRoutes = require('./routes/report.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const notificationRoutes = require('./routes/notification.routes');
const settingsRoutes = require('./routes/settings.routes');
const loyaltyTokenRoutes = require('./routes/loyaltyToken.routes');

const mountAllRoutes = (prefix = '/api') => {
  app.use(`${prefix}/auth`, authRoutes);
  app.use(`${prefix}/customers`, customerRoutes);
  app.use(`${prefix}/leads`, leadRoutes);
  app.use(`${prefix}/quotations`, quotationRoutes);
  app.use(`${prefix}/projects`, projectRoutes);
  app.use(`${prefix}/daily-work-reports`, dailyReportRoutes);
  app.use(`${prefix}/workers`, workerRoutes);
  app.use(`${prefix}/attendance`, attendanceRoutes);
  app.use(`${prefix}/inventory`, inventoryRoutes);
  app.use(`${prefix}/expenses`, expenseRoutes);
  app.use(`${prefix}/invoices`, invoiceRoutes);
  app.use(`${prefix}/payments`, paymentRoutes);
  app.use(`${prefix}/reports`, reportRoutes);
  app.use(`${prefix}/dashboard`, dashboardRoutes);
  app.use(`${prefix}/notifications`, notificationRoutes);
  app.use(`${prefix}/settings`, settingsRoutes);
  app.use(`${prefix}/loyalty-tokens`, loyaltyTokenRoutes);
};

mountAllRoutes('/api');
mountAllRoutes('');

// Catch 404
app.use(notFoundHandler);

// Centralized error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

let server = null;

if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  connectDB().then(() => {
    server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`[Server] Painting Business API listening on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
    });
  }).catch((err) => {
    console.error('[Server] Failed to connect to DB:', err);
    process.exit(1);
  });
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('[Server] SIGTERM received. Shutting down gracefully...');
  if (server) {
    server.close(() => {
      console.log('[Server] Process terminated.');
    });
  }
});

module.exports = app;
