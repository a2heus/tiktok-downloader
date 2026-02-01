import { ValidationError } from './errorHandler.js';
import { isValidTikTokUrl } from '../utils/urlParser.js';

export const validateDownloadRequest = (req, res, next) => {
  const { url } = req.body;

  if (!url) {
    return next(new ValidationError('URL is required'));
  }

  if (typeof url !== 'string') {
    return next(new ValidationError('URL must be a string'));
  }

  if (!isValidTikTokUrl(url)) {
    return next(new ValidationError('Invalid TikTok URL. Please provide a valid TikTok video URL.'));
  }

  next();
};
