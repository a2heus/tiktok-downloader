import { v4 as uuidv4 } from 'uuid';
import https from 'https';
import http from 'http';
import { getVideoInfo, getVideoDownloadUrl, getAudioDownloadUrl } from '../services/tiktokService.js';
import { NotFoundError, TikTokApiError } from '../middleware/errorHandler.js';
import { cleanTikTokUrl } from '../utils/urlParser.js';

// In-memory store for download sessions
const downloads = new Map();

// Session expiry time (15 minutes)
const SESSION_EXPIRY = 15 * 60 * 1000;

/**
 * Clean up expired sessions periodically
 */
setInterval(() => {
  const now = Date.now();
  for (const [id, session] of downloads.entries()) {
    if (now - session.createdAt > SESSION_EXPIRY) {
      downloads.delete(id);
    }
  }
}, 60 * 1000); // Check every minute

/**
 * Process TikTok URL and return video metadata
 */
export const processUrl = async (req, res, next) => {
  try {
    const url = cleanTikTokUrl(req.body.url);

    // Fetch video info
    const videoInfo = await getVideoInfo(url);

    // Generate download ID
    const downloadId = uuidv4();

    // Store session
    downloads.set(downloadId, {
      videoInfo,
      originalUrl: url,
      createdAt: Date.now()
    });

    // Return metadata with download ID
    res.json({
      success: true,
      data: {
        downloadId,
        type: videoInfo.type,
        title: videoInfo.title,
        author: videoInfo.author,
        statistics: videoInfo.statistics,
        music: {
          title: videoInfo.music.title,
          author: videoInfo.music.author
        },
        cover: videoInfo.video?.cover || (videoInfo.images?.[0] || null),
        duration: videoInfo.video?.duration || 0,
        hasVideo: !!getVideoDownloadUrl(videoInfo),
        hasAudio: !!getAudioDownloadUrl(videoInfo),
        isSlideshow: videoInfo.type === 'slideshow'
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Stream file from URL to response
 */
const streamFromUrl = (url, res, filename, contentType) => {
  return new Promise((resolve, reject) => {
    // Validate URL is a string
    if (!url || typeof url !== 'string') {
      reject(new TikTokApiError(`Invalid download URL: ${typeof url}`));
      return;
    }

    const protocol = url.startsWith('https') ? https : http;

    const request = protocol.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': 'https://www.tiktok.com/'
      }
    }, (response) => {
      // Handle redirects
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        streamFromUrl(response.headers.location, res, filename, contentType)
          .then(resolve)
          .catch(reject);
        return;
      }

      if (response.statusCode !== 200) {
        reject(new TikTokApiError(`Failed to download: HTTP ${response.statusCode}`));
        return;
      }

      // Set response headers
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

      if (response.headers['content-length']) {
        res.setHeader('Content-Length', response.headers['content-length']);
      }

      // Pipe the response
      response.pipe(res);

      response.on('end', resolve);
      response.on('error', reject);
    });

    request.on('error', reject);
    request.setTimeout(30000, () => {
      request.destroy();
      reject(new TikTokApiError('Download timeout'));
    });
  });
};

/**
 * Download video as MP4
 */
export const downloadVideo = async (req, res, next) => {
  try {
    const { id } = req.params;
    const session = downloads.get(id);

    if (!session) {
      throw new NotFoundError('Download session expired or not found. Please fetch the video again.');
    }

    const downloadUrl = getVideoDownloadUrl(session.videoInfo);

    if (!downloadUrl) {
      throw new NotFoundError('Video download URL not available');
    }

    // Generate filename
    const safeTitle = session.videoInfo.title
      .replace(/[^a-zA-Z0-9\s-]/g, '')
      .substring(0, 50)
      .trim() || 'tiktok_video';
    const filename = `${safeTitle}.mp4`;

    await streamFromUrl(downloadUrl, res, filename, 'video/mp4');
  } catch (error) {
    next(error);
  }
};

/**
 * Download audio as MP3
 */
export const downloadAudio = async (req, res, next) => {
  try {
    const { id } = req.params;
    const session = downloads.get(id);

    if (!session) {
      throw new NotFoundError('Download session expired or not found. Please fetch the video again.');
    }

    const audioUrl = getAudioDownloadUrl(session.videoInfo);

    if (!audioUrl) {
      throw new NotFoundError('Audio download URL not available');
    }

    // Generate filename
    const musicTitle = session.videoInfo.music.title
      .replace(/[^a-zA-Z0-9\s-]/g, '')
      .substring(0, 50)
      .trim() || 'tiktok_audio';
    const filename = `${musicTitle}.mp3`;

    await streamFromUrl(audioUrl, res, filename, 'audio/mpeg');
  } catch (error) {
    next(error);
  }
};

/**
 * Get download session info
 */
export const getSessionInfo = async (req, res, next) => {
  try {
    const { id } = req.params;
    const session = downloads.get(id);

    if (!session) {
      throw new NotFoundError('Download session expired or not found');
    }

    res.json({
      success: true,
      data: {
        downloadId: id,
        hasVideo: !!getVideoDownloadUrl(session.videoInfo),
        hasAudio: !!getAudioDownloadUrl(session.videoInfo),
        expiresIn: Math.max(0, SESSION_EXPIRY - (Date.now() - session.createdAt))
      }
    });
  } catch (error) {
    next(error);
  }
};
