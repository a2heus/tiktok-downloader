# TikTok Downloader

A simple web application to download TikTok videos as MP4 or extract audio as MP3.

![Screenshot](screenshot.png)

## Features

- Download TikTok videos in HD quality (no watermark)
- Extract audio as MP3
- View video metadata (title, author, statistics, music info)
- Clean, minimalist UI
- No FFmpeg required

## Quick Start

```bash
# Clone the repository
git clone https://github.com/a2heus/tiktok-downloader.git
cd tiktok-downloader

# Install dependencies
npm install

# Start the server
npm start

# Or for development with auto-reload
npm run dev
```

Open http://localhost:3000 in your browser.

## Usage

1. Copy a TikTok video URL
2. Paste it in the input field
3. Click "Fetch" or press Enter
4. View video preview and metadata
5. Click "Download MP4" or "Download MP3"

## Supported URL Formats

- `https://www.tiktok.com/@username/video/123456789`
- `https://vm.tiktok.com/ABC123/`
- `https://m.tiktok.com/v/123456789`

## Configuration

Create a `.env` file (optional):

```env
PORT=3000
NODE_ENV=development
```

## Tech Stack

- **Backend**: Express.js
- **TikTok API**: [@tobyg74/tiktok-api-dl](https://www.npmjs.com/package/@tobyg74/tiktok-api-dl)
- **Frontend**: Vanilla HTML/CSS/JS

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/download` | Submit TikTok URL, returns metadata |
| GET | `/api/download/:id/video` | Download video as MP4 |
| GET | `/api/download/:id/audio` | Download audio as MP3 |

## License

MIT
