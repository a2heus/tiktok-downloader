import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  tempDir: path.join(__dirname, '..', 'temp'),
  maxFileAge: 15 * 60 * 1000, // 15 minutes
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20 // requests per window
  },
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST']
  },
  tiktok: {
    cookie: process.env.TIKTOK_COOKIE || ''
  }
};
