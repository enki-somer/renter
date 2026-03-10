import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import path from 'path';
import http from 'http';
import fs from 'fs';
import { Server } from 'socket.io';
import cron from 'node-cron';
import { initializeSocketIO } from './utils/socket';

// Import database connection and services
import pool from './config/database';
import { DatabaseService } from './services/database.service';
import buildingRoutes from './routes/building.routes';
import renterRoutes from './routes/renter.routes';
import collectorRoutes from './routes/collector.routes';
import ownerRoutes from './routes/owner.routes';
import authRoutes from './routes/auth.routes';
import expenseRoutes from './routes/expense.routes';
import insuranceRoutes from './routes/insurance.routes';
import fcmRoutes from './routes/fcm.routes';
import advanceRoutes from './routes/advance.routes';
import advanceReceiptRoutes from './routes/advance-receipt.routes';
import tenantRoutes from './routes/tenant.routes';
import complaintRoutes from './routes/complaint.routes';
import utilityBillRoutes from './routes/utility-bill.routes';
import contractRoutes from './routes/contract.routes';
import employeeRoutes from './routes/employee.routes';
import { RentReminderService } from './services/rent-reminder.service';
import { LeaseExpirationService } from './services/lease-expiration.service';
import { RenterService } from './services/renter.service';
import { authenticate } from './middleware/auth.middleware';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.IO server
const io = new Server(server, {
  cors: {
    origin: process.env.NODE_ENV === 'production' 
      ? (process.env.FRONTEND_URL || 'http://localhost:3000')
      : true,
    credentials: true,
    methods: ['GET', 'POST'],
  },
  transports: ['polling', 'websocket'],
});

// Initialize socket utility with the io instance
initializeSocketIO(io);

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('Socket client connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('Socket client disconnected:', socket.id);
  });
});

// Trust proxy - Required when behind reverse proxy (Coolify/nginx)
// This allows Express to trust X-Forwarded-* headers
app.set('trust proxy', true);

// Security middleware - Configure helmet to allow images from all origins
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "http:", "https:", "*"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
    },
  },
}));

// CORS configuration - Allow all origins in development for mobile testing
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, Postman, etc)
    if (!origin) return callback(null, true);
    
    // In development, allow all
    if (process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    
    // In production, allow specific origins and Capacitor apps
    const allowedOrigins = [
      process.env.FRONTEND_URL,
      'https://mobile.almalakya.sbs',  // Mobile web browser
      'http://localhost:3000',
      'http://localhost',
      'https://localhost',  // Capacitor apps use https://localhost
      'capacitor://localhost',
      'ionic://localhost',
    ].filter(Boolean); // Remove undefined values
    
    // Check if origin matches allowed origins or is a Capacitor app
    const isAllowed = allowedOrigins.some(allowed => 
      allowed && (origin === allowed || origin.startsWith(allowed))
    ) || origin.startsWith('capacitor://') || origin.startsWith('ionic://');
    
    if (isAllowed) {
      callback(null, true);
    } else {
      // Log rejected origin for debugging
      console.log(`[CORS] Rejected origin: ${origin}`);
      // Don't throw error, just reject
      callback(null, false);
    }
  },
  credentials: true,
}));

// Rate limiting (disabled in development)
if (process.env.NODE_ENV === 'production') {
  const limiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'), // limit each IP to 100 requests per windowMs
    message: {
      error: 'Too many requests from this IP, please try again later.',
      message_ar: 'عدد كبير جداً من الطلبات من هذا العنوان، يرجى المحاولة لاحقاً.'
    },
    // Custom key generator to properly handle X-Forwarded-For header when behind reverse proxy
    // This prevents the trust proxy warning by manually extracting the real client IP
    keyGenerator: (req) => {
      // Get the real IP from X-Forwarded-For header (first IP in the chain)
      const forwardedFor = req.headers['x-forwarded-for'];
      if (forwardedFor) {
        const ips = Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor;
        return ips.split(',')[0].trim();
      }
      // Fallback to connection remote address
      return req.ip || req.socket.remoteAddress || 'unknown';
    },
    // Skip rate limiting for health check endpoint
    skip: (req) => {
      return req.path === '/api/health';
    }
  });
  app.use(limiter);
} else {
  console.log('🚀 Rate limiting disabled in development mode');
}

// Cookie parser middleware
app.use(cookieParser());

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Middleware to allow public access to static upload files (bypass auth)
// This ensures /api/uploads/* and /api/public/uploads/* paths are accessible without authentication
app.use((req, res, next) => {
  // Allow public access to static upload files
  if (req.path.startsWith('/api/uploads/') || req.path.startsWith('/api/public/uploads/') || req.path.startsWith('/uploads/')) {
    // Set CORS headers for static files
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
    
    // Handle preflight requests
    if (req.method === 'OPTIONS') {
      return res.status(200).end();
    }
  }
  next();
});

// Static file options with CORS headers for native apps
const staticOptions = {
  setHeaders: (res: express.Response) => {
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'GET');
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
  }
};

// Serve static files for uploaded expense receipts
// Use environment variable for upload directory if set (for persistent volumes), otherwise use default
const expensesUploadDir = process.env.UPLOAD_DIR 
  ? path.join(process.env.UPLOAD_DIR, 'expenses')
  : path.join(process.cwd(), 'uploads', 'expenses');

// Log upload directory for debugging
console.log(`📁 Serving expense receipts from: ${expensesUploadDir}`);

// Serve static files at both /api/uploads/expenses (for Next.js rewrite) and /uploads/expenses (direct access)
app.use('/api/uploads/expenses', express.static(expensesUploadDir, staticOptions));
app.use('/uploads/expenses', express.static(expensesUploadDir, staticOptions));

// Serve advance receipt files
const advancesUploadDir = process.env.ADVANCE_RECEIPTS_UPLOAD_DIR 
  ? process.env.ADVANCE_RECEIPTS_UPLOAD_DIR
  : path.join(process.cwd(), 'uploads', 'advances');

console.log(`📁 Serving advance receipts from: ${advancesUploadDir}`);

app.use('/api/uploads/advances', express.static(advancesUploadDir, staticOptions));
app.use('/uploads/advances', express.static(advancesUploadDir, staticOptions));

// Serve complaint images
const complaintsUploadDir = process.env.UPLOAD_DIR 
  ? path.join(process.env.UPLOAD_DIR, 'complaints')
  : path.join(process.cwd(), 'uploads', 'complaints');

console.log(`📁 Serving complaint images from: ${complaintsUploadDir}`);

app.use('/api/uploads/complaints', express.static(complaintsUploadDir, staticOptions));
app.use('/uploads/complaints', express.static(complaintsUploadDir, staticOptions));

// Serve utility bill images
const billsUploadDir = process.env.UPLOAD_DIR 
  ? path.join(process.env.UPLOAD_DIR, 'bills')
  : path.join(process.cwd(), 'uploads', 'bills');

console.log(`📁 Serving utility bill images from: ${billsUploadDir}`);

app.use('/api/uploads/bills', express.static(billsUploadDir, staticOptions));
app.use('/uploads/bills', express.static(billsUploadDir, staticOptions));

// Authenticated image proxy endpoints (for Flutter app)
// NOTE: If Coolify blocks /api/* requests before they reach Express, these endpoints won't work.
// Coolify must be configured to allow /api/images/* paths OR use a different path outside /api/*
console.log(`📁 Setting up authenticated image proxy endpoints for mobile app access`);

// Test endpoint to verify image proxy is accessible (for debugging)
app.get('/api/images/test', authenticate, (req, res) => {
  res.json({ 
    success: true, 
    message: 'Image proxy endpoint is accessible',
    user: req.user,
    timestamp: new Date().toISOString()
  });
});

// Debug endpoint to check headers (no auth required for debugging)
app.get('/api/images/debug', (req, res) => {
  res.json({
    path: req.path,
    method: req.method,
    headers: req.headers,
    cookies: req.cookies,
    authorization: req.headers.authorization,
    xAuthorization: req.headers['x-authorization']
  });
});

// Alternative: Try serving images without /api prefix (if Coolify routes root paths)
// This might work if Coolify is configured to route all paths to Express
app.get('/images/bills/:filename', authenticate, (req, res) => {
  try {
    const filename = req.params.filename;
    const filepath = path.join(billsUploadDir, filename);
    
    if (!fs.existsSync(filepath)) {
      return res.status(404).json({ error: 'Image not found' });
    }
    
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
    res.set('Content-Type', getContentType(filename));
    res.sendFile(filepath);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Bills images proxy
app.get('/api/images/bills/:filename', authenticate, (req, res) => {
  try {
    const filename = req.params.filename;
    const filepath = path.join(billsUploadDir, filename);
    
    console.log(`📸 Image request: ${filename}, path: ${filepath}, exists: ${fs.existsSync(filepath)}`);
    
    if (!fs.existsSync(filepath)) {
      console.error(`❌ Image not found: ${filepath}`);
      return res.status(404).json({ 
        error: 'Image not found',
        message_ar: 'الصورة غير موجودة',
        filename: filename,
        filepath: filepath
      });
    }
    
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
    res.set('Content-Type', getContentType(filename));
    res.set('Cache-Control', 'public, max-age=31536000'); // Cache for 1 year
    console.log(`✅ Serving image: ${filename}`);
    res.sendFile(filepath);
  } catch (error: any) {
    console.error(`❌ Error serving image:`, error);
    res.status(500).json({ 
      error: 'Failed to serve image',
      message_ar: 'فشل في تحميل الصورة',
      details: error.message
    });
  }
});

// Expenses images proxy
app.get('/api/images/expenses/:filename', authenticate, (req, res) => {
  const filename = req.params.filename;
  const filepath = path.join(expensesUploadDir, filename);
  
  if (!fs.existsSync(filepath)) {
    return res.status(404).json({ 
      error: 'Image not found',
      message_ar: 'الصورة غير موجودة'
    });
  }
  
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Cross-Origin-Resource-Policy', 'cross-origin');
  res.set('Content-Type', getContentType(filename));
  res.sendFile(filepath);
});

// Complaints images proxy
app.get('/api/images/complaints/:filename', authenticate, (req, res) => {
  const filename = req.params.filename;
  const filepath = path.join(complaintsUploadDir, filename);
  
  if (!fs.existsSync(filepath)) {
    return res.status(404).json({ 
      error: 'Image not found',
      message_ar: 'الصورة غير موجودة'
    });
  }
  
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Cross-Origin-Resource-Policy', 'cross-origin');
  res.set('Content-Type', getContentType(filename));
  res.sendFile(filepath);
});

// Advances images proxy
app.get('/api/images/advances/:filename', authenticate, (req, res) => {
  const filename = req.params.filename;
  const filepath = path.join(advancesUploadDir, filename);
  
  if (!fs.existsSync(filepath)) {
    return res.status(404).json({ 
      error: 'Image not found',
      message_ar: 'الصورة غير موجودة'
    });
  }
  
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Cross-Origin-Resource-Policy', 'cross-origin');
  res.set('Content-Type', getContentType(filename));
  res.sendFile(filepath);
});

// Helper function to determine content type from filename
function getContentType(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  const contentTypes: { [key: string]: string } = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
  };
  return contentTypes[ext] || 'application/octet-stream';
}

// Logging middleware
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('combined'));
}

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    // Test database connection
    const isConnected = await DatabaseService.checkConnection();
    const stats = await DatabaseService.getStats();
    
    res.status(200).json({
      status: 'success',
      message: 'Server is running and database is connected',
      message_ar: 'الخادم يعمل وقاعدة البيانات متصلة',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      database: {
        connected: isConnected,
        stats: stats
      }
    });
  } catch (error) {
    console.error('Database connection error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Database connection failed',
      message_ar: 'فشل في الاتصال بقاعدة البيانات',
      timestamp: new Date().toISOString()
    });
  }
});

// Test endpoint to manually trigger rent reminder notifications
// Only available in development mode for security
app.post('/api/test/rent-reminders', async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({
      success: false,
      message: 'This endpoint is only available in development mode',
      message_ar: 'هذه النقطة متاحة فقط في وضع التطوير',
      timestamp: new Date().toISOString()
    });
  }

  try {
    console.log('🧪 Manual rent reminder trigger requested');
    await RentReminderService.sendRentReminders();
    
    res.status(200).json({
      success: true,
      message: 'Rent reminder job executed successfully',
      message_ar: 'تم تنفيذ مهمة تذكير الإيجار بنجاح',
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('Error in manual rent reminder trigger:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to execute rent reminder job',
      message_ar: 'فشل في تنفيذ مهمة تذكير الإيجار',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// API routes
app.use('/api', authRoutes);
app.use('/api', buildingRoutes);
app.use('/api', renterRoutes);
app.use('/api', collectorRoutes);
app.use('/api', ownerRoutes);
app.use('/api', expenseRoutes);
app.use('/api', insuranceRoutes);
app.use('/api', fcmRoutes);
app.use('/api/advances', advanceRoutes);
app.use('/api/advance-receipts', advanceReceiptRoutes);
app.use('/api/tenant', tenantRoutes);
app.use('/api', complaintRoutes);
app.use('/api', utilityBillRoutes);
app.use('/api', contractRoutes);
app.use('/api', employeeRoutes);

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    error: 'API endpoint not found',
    message_ar: 'نقطة النهاية غير موجودة'
  });
});

// Global error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Global error:', err);
  
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
    message_ar: 'خطأ في الخادم الداخلي',
    timestamp: new Date().toISOString()
  });
});

// Initialize rent reminder cron job
// Schedule can be set via environment variables:
// - RENT_REMINDER_CRON: Full cron expression (e.g., '0 14 * * *' for 2:00 PM)
// - RENT_REMINDER_TIME: Simple time format (e.g., '14:00' for 2:00 PM, '09:30' for 9:30 AM)
// - RENT_REMINDER_TIMEZONE: Timezone (default: 'Asia/Baghdad')
const getCronSchedule = (): string => {
  // If full cron expression is provided, use it
  if (process.env.RENT_REMINDER_CRON) {
    return process.env.RENT_REMINDER_CRON;
  }
  
  // If time format is provided (HH:MM), convert to cron expression
  if (process.env.RENT_REMINDER_TIME) {
    const timeMatch = process.env.RENT_REMINDER_TIME.match(/^(\d{1,2}):(\d{2})$/);
    if (timeMatch) {
      const hour = parseInt(timeMatch[1], 10);
      const minute = parseInt(timeMatch[2], 10);
      if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
        return `${minute} ${hour} * * *`;
      }
    }
    console.warn('⚠️  Invalid RENT_REMINDER_TIME format. Expected HH:MM (e.g., 14:00). Using default 2:00 PM.');
  }
  
  // Default: 2:00 PM
  return '0 14 * * *';
};

const cronSchedule = getCronSchedule();
const timezone = process.env.RENT_REMINDER_TIMEZONE || 'Asia/Baghdad';

// Parse and display the schedule in human-readable format
const scheduleInfo = (() => {
  if (process.env.RENT_REMINDER_CRON) {
    return `Custom cron: ${process.env.RENT_REMINDER_CRON}`;
  } else if (process.env.RENT_REMINDER_TIME) {
    return `Time: ${process.env.RENT_REMINDER_TIME}`;
  } else {
    return 'Default: 14:00 (2:00 PM)';
  }
})();

cron.schedule(cronSchedule, async () => {
  console.log('⏰ Rent reminder cron job triggered at', new Date().toISOString());
  await RentReminderService.sendRentReminders();
}, {
  scheduled: true,
  timezone: timezone
});

console.log(`⏰ Rent reminder cron job scheduled: ${scheduleInfo} → ${cronSchedule} (timezone: ${timezone})`);

// Initialize lease expiration cron job
// Uses same schedule as rent reminders
cron.schedule(cronSchedule, async () => {
  console.log('⏰ Lease expiration cron job triggered at', new Date().toISOString());
  await LeaseExpirationService.sendAdminNotifications();
}, {
  scheduled: true,
  timezone: timezone
});

console.log(`⏰ Lease expiration cron job scheduled: ${scheduleInfo} → ${cronSchedule} (timezone: ${timezone})`);

// Purge soft-deleted renters after 60 days (runs daily at 3:00 AM)
cron.schedule('0 3 * * *', async () => {
  console.log('🗑️ Purge expired renters cron job triggered at', new Date().toISOString());
  try {
    const purged = await RenterService.purgeExpiredRenters();
    if (purged > 0) {
      console.log(`🗑️ Permanently deleted ${purged} renter(s) after 60-day retention period`);
    }
  } catch (error) {
    console.error('🗑️ Purge expired renters cron job failed:', error);
  }
}, {
  scheduled: true,
  timezone: timezone
});

console.log(`⏰ Renter purge cron job scheduled: daily at 03:00 (timezone: ${timezone})`);

// Start server
// In development, listen on 0.0.0.0 to allow network access (for Capacitor emulator)
// In production, listen on all interfaces by default
const listenCallback = () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  if (process.env.NODE_ENV === 'development') {
    console.log(`🌐 Network access enabled - accessible from network IP on port ${PORT}`);
  }
  console.log(`🔌 Socket.IO server initialized`);
};

if (process.env.NODE_ENV === 'development') {
  // Listen on all interfaces (0.0.0.0) to allow network access
  server.listen({ port: PORT, host: '0.0.0.0' }, listenCallback);
} else {
  server.listen(PORT, listenCallback);
}

export default app;
