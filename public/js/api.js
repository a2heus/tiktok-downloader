/**
 * API Client for TikTok Downloader
 */
const API = {
  baseUrl: '/api',

  /**
   * Fetch video information from TikTok URL
   * @param {string} url - TikTok URL
   * @returns {Promise<Object>}
   */
  async fetchVideoInfo(url) {
    const response = await fetch(`${this.baseUrl}/download`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ url })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || 'Failed to fetch video information');
    }

    return data.data;
  },

  /**
   * Get video download URL
   * @param {string} downloadId - Download session ID
   * @returns {string}
   */
  getVideoDownloadUrl(downloadId) {
    return `${this.baseUrl}/download/${downloadId}/video`;
  },

  /**
   * Get audio download URL
   * @param {string} downloadId - Download session ID
   * @returns {string}
   */
  getAudioDownloadUrl(downloadId) {
    return `${this.baseUrl}/download/${downloadId}/audio`;
  }
};
