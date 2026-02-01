// TikTok URL patterns
const TIKTOK_PATTERNS = [
  // Standard video URL: https://www.tiktok.com/@username/video/1234567890
  /^https?:\/\/(www\.)?tiktok\.com\/@[\w.-]+\/video\/\d+/i,
  // Short URL: https://vm.tiktok.com/ABC123/
  /^https?:\/\/vm\.tiktok\.com\/[\w-]+\/?/i,
  // Mobile URL: https://m.tiktok.com/v/1234567890
  /^https?:\/\/m\.tiktok\.com\/v\/\d+/i,
  // Short URL variant: https://tiktok.com/t/ABC123/
  /^https?:\/\/(www\.)?tiktok\.com\/t\/[\w-]+\/?/i,
  // Direct video URL without @: https://www.tiktok.com/video/1234567890
  /^https?:\/\/(www\.)?tiktok\.com\/video\/\d+/i
];

/**
 * Check if URL is a valid TikTok URL
 * @param {string} url - URL to validate
 * @returns {boolean}
 */
export const isValidTikTokUrl = (url) => {
  if (!url || typeof url !== 'string') {
    return false;
  }

  return TIKTOK_PATTERNS.some(pattern => pattern.test(url.trim()));
};

/**
 * Clean and normalize TikTok URL
 * @param {string} url - URL to clean
 * @returns {string}
 */
export const cleanTikTokUrl = (url) => {
  return url.trim().split('?')[0]; // Remove query parameters
};
