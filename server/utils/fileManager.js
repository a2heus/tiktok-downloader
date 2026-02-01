import fs from 'fs/promises';
import path from 'path';
import config from '../config/index.js';

/**
 * Ensure temp directory exists
 */
export const ensureTempDir = async () => {
  try {
    await fs.access(config.tempDir);
  } catch {
    await fs.mkdir(config.tempDir, { recursive: true });
  }
};

/**
 * Clean up old files in temp directory
 * @param {number} maxAge - Maximum file age in milliseconds
 */
export const cleanupOldFiles = async (maxAge = config.maxFileAge) => {
  try {
    const files = await fs.readdir(config.tempDir);
    const now = Date.now();

    for (const file of files) {
      if (file === '.gitkeep') continue;

      const filePath = path.join(config.tempDir, file);
      const stats = await fs.stat(filePath);
      const fileAge = now - stats.mtimeMs;

      if (fileAge > maxAge) {
        await fs.unlink(filePath);
        console.log(`[Cleanup] Deleted old file: ${file}`);
      }
    }
  } catch (error) {
    console.error('[Cleanup] Error cleaning up files:', error.message);
  }
};

/**
 * Delete a specific file safely
 * @param {string} filePath - Path to file to delete
 */
export const deleteFile = async (filePath) => {
  try {
    await fs.unlink(filePath);
  } catch (error) {
    // Ignore if file doesn't exist
    if (error.code !== 'ENOENT') {
      console.error(`[FileManager] Error deleting file: ${error.message}`);
    }
  }
};

/**
 * Generate a unique file path in temp directory
 * @param {string} id - Unique identifier
 * @param {string} extension - File extension (e.g., 'mp4', 'mp3')
 * @returns {string}
 */
export const generateFilePath = (id, extension) => {
  return path.join(config.tempDir, `${id}.${extension}`);
};
