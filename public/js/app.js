/**
 * Main Application for TikTok Downloader
 */
(function() {
  // Current download session
  let currentDownloadId = null;

  /**
   * Initialize the application
   */
  function init() {
    UI.init();
    bindEvents();
    UI.focusInput();
  }

  /**
   * Bind event listeners
   */
  function bindEvents() {
    // Fetch button click
    UI.elements.fetchBtn.addEventListener('click', handleFetch);

    // Enter key in input
    UI.elements.urlInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        handleFetch();
      }
    });

    // Paste event - auto-fetch
    UI.elements.urlInput.addEventListener('paste', (e) => {
      // Wait for paste to complete
      setTimeout(() => {
        const url = UI.getUrlInput();
        if (isValidTikTokUrl(url)) {
          handleFetch();
        }
      }, 100);
    });

    // Download MP4 button
    UI.elements.downloadMp4.addEventListener('click', () => {
      if (currentDownloadId) {
        triggerDownload(API.getVideoDownloadUrl(currentDownloadId));
      }
    });

    // Download MP3 button
    UI.elements.downloadMp3.addEventListener('click', () => {
      if (currentDownloadId) {
        triggerDownload(API.getAudioDownloadUrl(currentDownloadId));
      }
    });
  }

  /**
   * Basic TikTok URL validation
   * @param {string} url
   * @returns {boolean}
   */
  function isValidTikTokUrl(url) {
    if (!url) return false;
    return /tiktok\.com/i.test(url);
  }

  /**
   * Handle fetch button click
   */
  async function handleFetch() {
    const url = UI.getUrlInput();

    // Validate input
    if (!url) {
      UI.showError('Please enter a TikTok URL');
      return;
    }

    if (!isValidTikTokUrl(url)) {
      UI.showError('Please enter a valid TikTok URL');
      return;
    }

    // Reset state
    UI.hideError();
    UI.hidePreview();
    UI.showLoading();
    currentDownloadId = null;

    try {
      // Fetch video info
      const data = await API.fetchVideoInfo(url);

      // Store download ID
      currentDownloadId = data.downloadId;

      // Show preview
      UI.showPreview(data);
    } catch (error) {
      UI.showError(error.message || 'Failed to fetch video. Please try again.');
    } finally {
      UI.hideLoading();
    }
  }

  /**
   * Trigger file download
   * @param {string} url - Download URL
   */
  function triggerDownload(url) {
    const link = document.createElement('a');
    link.href = url;
    link.download = '';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
