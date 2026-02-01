import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';

import config from './config/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import downloadRoutes from './routes/download.js';
import { ensureTempDir, cleanupOldFiles } from './utils/fileManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false, // Allow inline scripts for simplicity
  crossOriginEmbedderPolicy: false
}));

// CORS
app.use(cors(config.cors));

// Body parsing
app.use(express.json());

// Serve static files
app.use(express.static(path.join(__dirname, '..', 'public')));

// API rate limiting
app.use('/api', apiLimiter);

// Routes
app.use('/api/download', downloadRoutes);

// Serve index.html for root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

// Global error handler
app.use(errorHandler);

// Initialize
const startServer = async () => {
  // Ensure temp directory exists
  await ensureTempDir();

  // Schedule cleanup every 5 minutes
  setInterval(() => {
    cleanupOldFiles();
  }, 5 * 60 * 1000);

  app.listen(config.port, () => {
    console.log(`
╔═══════════════════════════════════════════════════╗
║         TikTok Downloader Server Started          ║
╠═══════════════════════════════════════════════════╣
║  URL: http://localhost:${config.port}                      ║
║  Environment: ${config.nodeEnv.padEnd(33)}║
╚═══════════════════════════════════════════════════╝
    `);
  });
};

startServer().catch(console.error);
