import { Router } from 'express';
import { validateDownloadRequest } from '../middleware/validator.js';
import {
  processUrl,
  downloadVideo,
  downloadAudio,
  getSessionInfo
} from '../controllers/downloadController.js';

const router = Router();

// POST /api/download - Process TikTok URL and get metadata
router.post('/', validateDownloadRequest, processUrl);

// GET /api/download/:id - Get session info
router.get('/:id', getSessionInfo);

// GET /api/download/:id/video - Download video as MP4
router.get('/:id/video', downloadVideo);

// GET /api/download/:id/audio - Download audio as MP3
router.get('/:id/audio', downloadAudio);

export default router;
