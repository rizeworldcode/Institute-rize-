const path = require('path');
const express = require('express');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const hpp = require('hpp');
const xss = require('xss-clean');
const mongoSanitize = require('express-mongo-sanitize');

const { connectDB } = require('./db/dbconnection.js');
const AppError = require('./src/utils/AppError');
const globalErrorHandler = require('./src/middleware/errorMiddleware');
const logger = require('./src/utils/logger');

// Load environment variables
dotenv.config();

const app = express();

// 1. GLOBAL MIDDLEWARES

// Security HTTP headers
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Development logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));
}

// Limit requests from same API
const limiter = rateLimit({
  max: 20000, // Further increased to eliminate 429 errors during load tests
  windowMs: 15 * 60 * 1000,
  message: 'Too many requests from this IP, please try again later'
});
app.use('/health', (req, res, next) => next()); // Skip limiting for health checks
app.use('/api', limiter);

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// Data sanitization against XSS (blog routes apply dedicated HTML sanitizer preserving safe article markup)
const xssMiddleware = xss();
app.use((req, res, next) => {
  if (req.path.startsWith('/admin/blogs')) {
    return next();
  }
  return xssMiddleware(req, res, next);
});

// Prevent parameter pollution
app.use(hpp({
  whitelist: [] // Add parameters to whitelist if needed
}));

// Compression
app.use(compression());

// CORS configuration
const allowedOrigins = [
  'https://rizeworldinstitute.in',
  'https://admin.rizeworldinstitute.in',
  'rizeworldinstitute.vercel.app',
  'referralinstitue.vercel.app',
  'https://instituterizworld-git-main-rizeworld.vercel.app',
  'https://instituterizworld.vercel.app',
  'https://adminrizeworldinstitute.vercel.app'
];

app.use(cors({
  origin: function(origin, callback) {
    if (!origin || allowedOrigins.includes(origin) || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

// Serving static files
app.use(express.static(path.join(__dirname, 'public')));
app.use('/certificates', express.static(path.join(__dirname, 'public/certificates')));
app.use('/certificates', express.static(path.join(__dirname, 'public/uploads/certificates')));
app.use('/certificates', express.static(path.join(__dirname, '../frontend-admin/public/certificates')));
app.use('/certificates', express.static(path.join(__dirname, '../frontend-main/public/certificates')));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Dedicated certificate file handler
app.get('/certificates/:fileName', (req, res) => {
  const fileName = path.basename(req.params.fileName);
  const searchDirs = [
    path.join(__dirname, 'public/certificates'),
    path.join(__dirname, 'public/uploads/certificates'),
    path.join(__dirname, '../frontend-admin/public/certificates'),
    path.join(__dirname, '../frontend-main/public/certificates'),
    path.join(__dirname, 'uploads')
  ];
  for (const d of searchDirs) {
    const fullPath = path.join(d, fileName);
    if (fs.existsSync(fullPath)) {
      return res.sendFile(fullPath);
    }
  }
  return res.status(404).json({ success: false, message: 'Certificate file not found' });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'success', message: 'Server is healthy' });
});

// 2. ROUTES

app.use("/", require("./src/routes/adminvalidation.js"));
app.use("/", require("./src/routes/addStudent.js"));
app.use("/", require("./src/routes/addtechers.js"));
app.use("/", require("./src/routes/admin_dashbord.js"));
app.use("/", require("./src/routes/studentValidation.js"));
app.use("/", require("./src/routes/studentdataGet.js"));
app.use("/", require("./src/routes/refferel/reffereValidation.js"));
app.use("/", require("./src/routes/refferel/refferelDashboard.js"));
app.use("/", require("./src/routes/inquiry.js"));
app.use("/", require("./src/routes/certificate.js"));
app.use("/", require("./src/routes/studentLead.js"));
app.use("/", require("./src/routes/batchRoutes.js"));
app.use("/", require("./src/routes/blogRoutes.js"));

// Handle unhandled routes
app.all('*', (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global Error Handling Middleware
app.use(globalErrorHandler);

// Setup view engine
app.set('views', path.join(__dirname, 'src/views'));
app.set('view engine', 'ejs');

// 3. START SERVER
connectDB();

const schedule = require('node-schedule');
const { checkAndGenerateEligibleCertificates } = require('./src/utils/certificateGenerator');

const PORT = process.env.PORT || 3001;
const server = app.listen(PORT, '0.0.0.0', 2048, () => {
  logger.info(`Server is running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);

  // Automated midnight certificate check (Runs every night at 00:01)
  schedule.scheduleJob('1 0 * * *', async () => {
    logger.info('Running automated midnight certificate generation check...');
    try {
      await checkAndGenerateEligibleCertificates();
    } catch (err) {
      logger.error('Error in automated certificate scheduler:', err);
    }
  });

  // Run an initial check 10 seconds after server start
  setTimeout(async () => {
    try {
      await checkAndGenerateEligibleCertificates();
    } catch (err) {
      logger.error('Error during initial certificate check on server boot:', err);
    }
  }, 10000);
});


// Increase keep-alive timeout for high-concurrency
server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error('UNHANDLED REJECTION! 💥 Shutting down...');
  logger.error(err.name, err.message);
  server.close(() => {
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  logger.error(err.name, err.message);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('👋 SIGTERM RECEIVED. Shutting down gracefully');
  server.close(() => {
    logger.info('💥 Process terminated!');
  });
});
