import { Downloader } from '@tobyg74/tiktok-api-dl';
import { TikTokApiError } from '../middleware/errorHandler.js';

/**
 * Get video information from TikTok URL
 * @param {string} url - TikTok video URL
 * @returns {Promise<Object>} Video metadata
 */
export const getVideoInfo = async (url) => {
  try {
    // Fetch both v1 (for metadata) and v3 (for HD no-watermark URLs) in parallel
    const [resultV1, resultV3] = await Promise.all([
      Downloader(url, { version: 'v1' }),
      Downloader(url, { version: 'v3' })
    ]);

    // Debug: log responses
    console.log('[TikTokService] API Response (v1):', JSON.stringify(resultV1, null, 2));
    console.log('[TikTokService] API Response (v3):', JSON.stringify(resultV3, null, 2));

    // Use v1 for metadata, v3 for download URLs
    const dataV1 = resultV1.status === 'success' ? resultV1.result : null;
    const dataV3 = resultV3.status === 'success' ? resultV3.result : null;

    if (!dataV1 && !dataV3) {
      throw new TikTokApiError('Failed to fetch video information');
    }

    // Primary data source is v1 (has all metadata)
    const data = dataV1 || dataV3;

    // Handle different response formats
    if (!data) {
      throw new TikTokApiError('No video data returned');
    }

    // Extract video info based on content type (video or slideshow)
    const isSlideshow = data.type === 'image';

    // Helper to extract first URL from array or string
    const getFirstUrl = (value) => {
      if (!value) return null;
      if (typeof value === 'string') return value;
      if (Array.isArray(value) && value.length > 0) return value[0];
      return null;
    };

    // Video structure varies by API version:
    // v1: data.video is object with playAddr[], downloadAddr[], cover[]
    // v3: data.videoHD, data.videoSD, data.videoWatermark are direct strings
    let videoDownloadUrl = null;
    let videoWithWatermark = null;
    let coverUrl = null;
    let duration = 0;

    if (!isSlideshow) {
      // PRIORITY: Use v3 for video URLs (HD, no watermark)
      if (dataV3 && (dataV3.videoHD || dataV3.videoSD)) {
        videoDownloadUrl = dataV3.videoHD || dataV3.videoSD; // Prefer HD, no watermark
        videoWithWatermark = dataV3.videoWatermark || null;
      }
      // Fallback to v1 format: video is an object
      else if (data.video && typeof data.video === 'object') {
        // playAddr is WITHOUT watermark (for playback)
        // downloadAddr has watermark
        videoDownloadUrl = getFirstUrl(data.video.playAddr);
        videoWithWatermark = getFirstUrl(data.video.downloadAddr);
      }
      // Direct string (fallback)
      else if (typeof data.video === 'string') {
        videoDownloadUrl = data.video;
      }

      // Get cover and duration from v1 data
      if (data.video && typeof data.video === 'object') {
        coverUrl = getFirstUrl(data.video.cover) || getFirstUrl(data.video.dynamicCover) || getFirstUrl(data.video.originCover);
        duration = data.video.duration || 0;
        // Duration is in milliseconds, convert to seconds
        if (duration > 1000) {
          duration = Math.round(duration / 1000);
        }
      }

      // v3 may have separate cover field (fallback)
      if (!coverUrl && data.cover) {
        coverUrl = getFirstUrl(data.cover);
      }
    }

    // Music structure varies:
    // v1: data.music is object with playUrl[]
    // v3: data.music might be string or might not exist
    let audioUrl = null;
    if (data.music) {
      if (typeof data.music === 'string') {
        audioUrl = data.music;
      } else if (typeof data.music === 'object') {
        audioUrl = getFirstUrl(data.music.playUrl) || getFirstUrl(data.music.play_url);
      }
    }

    // Author avatar - v3 has data.author.avatar as string
    let avatarUrl = null;
    let authorName = 'Unknown';
    if (data.author) {
      if (typeof data.author === 'object') {
        avatarUrl = data.author.avatar || getFirstUrl(data.author.avatarThumb) || getFirstUrl(data.author.avatarMedium);
        authorName = data.author.nickname || data.author.uniqueId || data.author.username || 'Unknown';
        // v3 format has @username in nickname
        if (authorName.startsWith('@')) {
          authorName = authorName.substring(1);
        }
      }
    }

    return {
      id: data.id || Date.now().toString(),
      type: isSlideshow ? 'slideshow' : 'video',
      title: data.desc || data.description || 'TikTok Video',
      author: {
        username: authorName,
        avatar: avatarUrl
      },
      statistics: {
        plays: data.statistics?.playCount || 0,
        likes: data.statistics?.likeCount || 0,
        comments: data.statistics?.commentCount || 0,
        shares: data.statistics?.shareCount || 0
      },
      music: {
        title: data.music?.title || 'Original Sound',
        author: data.music?.author || 'Unknown',
        url: audioUrl
      },
      video: isSlideshow ? null : {
        duration: duration,
        cover: coverUrl,
        downloadUrl: videoDownloadUrl,          // Sans watermark (playAddr)
        downloadUrlWatermark: videoWithWatermark // Avec watermark (downloadAddr)
      },
      images: isSlideshow ? (data.images || []) : null
    };
  } catch (error) {
    if (error instanceof TikTokApiError) {
      throw error;
    }
    console.error('[TikTokService] Error:', error.message);
    throw new TikTokApiError(`Failed to fetch video: ${error.message}`);
  }
};

/**
 * Get direct download URL for video
 * @param {Object} videoInfo - Video info object from getVideoInfo
 * @returns {string|null} Download URL
 */
export const getVideoDownloadUrl = (videoInfo) => {
  if (videoInfo.type === 'slideshow') {
    return null;
  }
  return videoInfo.video?.downloadUrl || videoInfo.video?.withWatermark || null;
};

/**
 * Get direct download URL for audio
 * @param {Object} videoInfo - Video info object from getVideoInfo
 * @returns {string|null} Audio URL
 */
export const getAudioDownloadUrl = (videoInfo) => {
  return videoInfo.music?.url || null;
};
