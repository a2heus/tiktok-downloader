/**
 * UI Module for TikTok Downloader
 */
const UI = {
  elements: null,

  /**
   * Initialize UI element references
   */
  init() {
    this.elements = {
      urlInput: document.getElementById('url-input'),
      fetchBtn: document.getElementById('fetch-btn'),
      btnText: document.querySelector('.btn-text'),
      btnLoader: document.querySelector('.btn-loader'),
      errorContainer: document.getElementById('error-container'),
      errorMessage: document.getElementById('error-message'),
      previewSection: document.getElementById('preview-section'),
      thumbnail: document.getElementById('thumbnail'),
      duration: document.getElementById('duration'),
      videoTitle: document.getElementById('video-title'),
      videoAuthor: document.getElementById('video-author'),
      videoStats: document.getElementById('video-stats'),
      musicInfo: document.getElementById('music-info'),
      downloadMp4: document.getElementById('download-mp4'),
      downloadMp3: document.getElementById('download-mp3'),
      slideshowNotice: document.getElementById('slideshow-notice')
    };
  },

  /**
   * Show loading state
   */
  showLoading() {
    this.elements.fetchBtn.disabled = true;
    this.elements.btnText.classList.add('hidden');
    this.elements.btnLoader.classList.remove('hidden');
  },

  /**
   * Hide loading state
   */
  hideLoading() {
    this.elements.fetchBtn.disabled = false;
    this.elements.btnText.classList.remove('hidden');
    this.elements.btnLoader.classList.add('hidden');
  },

  /**
   * Show error message
   * @param {string} message
   */
  showError(message) {
    this.elements.errorMessage.textContent = message;
    this.elements.errorContainer.classList.remove('hidden');
    this.hidePreview();
  },

  /**
   * Hide error message
   */
  hideError() {
    this.elements.errorContainer.classList.add('hidden');
  },

  /**
   * Format number with K/M suffix
   * @param {number} num
   * @returns {string}
   */
  formatNumber(num) {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  },

  /**
   * Format duration in seconds to MM:SS
   * @param {number} seconds
   * @returns {string}
   */
  formatDuration(seconds) {
    if (!seconds) return '';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  },

  /**
   * Show video preview with metadata
   * @param {Object} data
   */
  showPreview(data) {
    // Set thumbnail
    if (data.cover) {
      this.elements.thumbnail.src = data.cover;
      this.elements.thumbnail.alt = data.title;
    } else {
      this.elements.thumbnail.src = '';
      this.elements.thumbnail.alt = 'No preview';
    }

    // Set duration
    if (data.duration) {
      this.elements.duration.textContent = this.formatDuration(data.duration);
      this.elements.duration.classList.remove('hidden');
    } else {
      this.elements.duration.classList.add('hidden');
    }

    // Set title and author
    this.elements.videoTitle.textContent = data.title || 'TikTok Video';
    this.elements.videoAuthor.textContent = `@${data.author?.username || 'unknown'}`;

    // Set stats
    const stats = data.statistics || {};
    this.elements.videoStats.innerHTML = `
      <span>${this.formatNumber(stats.plays || 0)} views</span>
      <span>${this.formatNumber(stats.likes || 0)} likes</span>
      <span>${this.formatNumber(stats.comments || 0)} comments</span>
    `;

    // Set music info
    if (data.music?.title) {
      this.elements.musicInfo.textContent = `♪ ${data.music.title} - ${data.music.author || 'Unknown'}`;
      this.elements.musicInfo.classList.remove('hidden');
    } else {
      this.elements.musicInfo.classList.add('hidden');
    }

    // Handle download buttons
    this.elements.downloadMp4.disabled = !data.hasVideo;
    this.elements.downloadMp3.disabled = !data.hasAudio;

    // Show slideshow notice if applicable
    if (data.isSlideshow) {
      this.elements.slideshowNotice.classList.remove('hidden');
    } else {
      this.elements.slideshowNotice.classList.add('hidden');
    }

    // Show preview section
    this.elements.previewSection.classList.remove('hidden');
  },

  /**
   * Hide video preview
   */
  hidePreview() {
    this.elements.previewSection.classList.add('hidden');
  },

  /**
   * Reset form to initial state
   */
  reset() {
    this.elements.urlInput.value = '';
    this.hideError();
    this.hidePreview();
    this.hideLoading();
  },

  /**
   * Get URL input value
   * @returns {string}
   */
  getUrlInput() {
    return this.elements.urlInput.value.trim();
  },

  /**
   * Focus URL input
   */
  focusInput() {
    this.elements.urlInput.focus();
  }
};
