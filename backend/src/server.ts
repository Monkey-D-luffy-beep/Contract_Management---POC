import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { config, validateConfig } from './config.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import sowsRouter from './routes/sows.js';
import compareRouter from './routes/compare.js';

// ESM __dirname equivalent
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Validate configuration
validateConfig();

const app = express();

// Middleware
app.use(cors({
  origin: [config.frontendUrl, 'http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
  });
});

// Dashboard stats endpoint
app.get('/api/dashboard/stats', async (req, res) => {
  // This would be computed from actual data
  res.json({
    total: 0,
    byStatus: {
      'Started': 0,
      'Reviewed': 0,
      'Approved': 0,
      'Sent for Signature': 0,
      'Signed by Client': 0,
      'Signed by BairesDev': 0,
      'Completed': 0,
    },
    expiringSoon: 0,
    completedThisMonth: 0,
  });
});

// API Routes
app.use('/api/sows', sowsRouter);
app.use('/api/compare', compareRouter);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
const server = app.listen(config.port, '0.0.0.0', () => {
  console.log(`
🚀 Contract Management Backend
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📍 Server: http://localhost:${config.port}
🔧 Environment: ${config.nodeEnv}
📂 Upload Dir: ${config.upload.uploadDir}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

API Endpoints:
  GET  /api/health              - Health check
  GET  /api/dashboard/stats     - Dashboard statistics
  
  POST /api/sows/upload         - Upload SOW PDF
  GET  /api/sows                - List all SOWs
  GET  /api/sows/expiring/soon  - Get expiring SOWs
  GET  /api/sows/:id            - Get SOW details
  PUT  /api/sows/:id            - Update SOW
  DEL  /api/sows/:id            - Delete SOW
  PUT  /api/sows/:id/status     - Update status
  GET  /api/sows/:id/history    - Get status history
  GET  /api/sows/:id/signatories - Get signatories
  POST /api/sows/:id/signatories - Add signatory
  PUT  /api/sows/:id/signatories/:sigId/sign - Sign
  
  POST /api/compare             - Compare two SOWs
  GET  /api/compare/:id         - Get comparison result
  `);
});

// Handle server errors
server.on('error', (err: NodeJS.ErrnoException) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${config.port} is already in use`);
  } else {
    console.error('Server error:', err);
  }
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

export default app;
