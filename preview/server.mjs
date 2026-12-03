#!/usr/bin/env node
/**
 * Tiny preview server for the rendered film.
 *
 *   node preview/server.mjs            # http://0.0.0.0:8080
 *   PORT=3000 node preview/server.mjs
 *
 * Serves the page, the MP4 with HTTP range support (so seeking works), and
 * attachment downloads for the video and captions. No framework, no deps.
 */
import http from 'node:http';
import { createReadStream, statSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const PAGE = join(ROOT, 'preview', 'index.html');
const MEDIA = join(ROOT, 'skill', 'deliverables');
const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || '0.0.0.0';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.mp4': 'video/mp4',
  '.srt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

function sendFile(req, res, filePath, { download = null, cache = 'no-store' } = {}) {
  if (!existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found\n');
    return;
  }

  const stat = statSync(filePath);
  const ext = filePath.slice(filePath.lastIndexOf('.'));
  const baseHeaders = {
    'Content-Type': TYPES[ext] || 'application/octet-stream',
    'Accept-Ranges': 'bytes',
    'Cache-Control': cache,
    'Content-Disposition': download ? `attachment; filename="${download}"` : 'inline',
  };

  const range = req.headers.range;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (!match) {
      res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
      res.end();
      return;
    }
    let start = match[1] === '' ? null : Number(match[1]);
    let end = match[2] === '' ? null : Number(match[2]);

    if (start === null && end === null) {
      res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
      res.end();
      return;
    }
    if (start === null) {
      // suffix range: last N bytes
      start = Math.max(0, stat.size - end);
      end = stat.size - 1;
    } else if (end === null || end >= stat.size) {
      end = stat.size - 1;
    }
    if (start > end || start >= stat.size) {
      res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
      res.end();
      return;
    }

    res.writeHead(206, {
      ...baseHeaders,
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Content-Length': end - start + 1,
    });
    if (req.method === 'HEAD') return res.end();
    createReadStream(filePath, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, { ...baseHeaders, 'Content-Length': stat.size });
  if (req.method === 'HEAD') return res.end();
  createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const path = decodeURIComponent(url.pathname);

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end();
  }

  if (path === '/' || path === '/index.html') {
    return sendFile(req, res, PAGE);
  }
  if (path === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    return res.end('ok\n');
  }
  if (path === '/media/final_video.mp4') {
    return sendFile(req, res, join(MEDIA, 'final_video.mp4'), { cache: 'public, max-age=3600' });
  }
  if (path === '/download/video') {
    return sendFile(req, res, join(MEDIA, 'final_video.mp4'), { download: 'the-worst-escape-in-prison-history.mp4' });
  }
  if (path === '/download/captions') {
    return sendFile(req, res, join(MEDIA, 'subtitles.srt'), { download: 'the-worst-escape-in-prison-history.srt' });
  }
  if (path === '/archive/two-minutes.mp4') {
    return sendFile(req, res, join(ROOT, 'preview', 'archive', 'two-minutes.mp4'), { cache: 'public, max-age=3600' });
  }
  if (path === '/archive/two-minutes.srt') {
    return sendFile(req, res, join(ROOT, 'preview', 'archive', 'two-minutes.srt'), { download: 'two-minutes-then-you-can-quit.srt' });
  }
  if (path === '/archive/two-minutes-sheet.png') {
    return sendFile(req, res, join(ROOT, 'preview', 'archive', 'two-minutes-character-sheet.png'));
  }
  if (path === '/character-sheet.png') {
    return sendFile(req, res, join(MEDIA, 'character_sheet.png'));
  }
  if (path === '/storyboard.png') {
    return sendFile(req, res, join(MEDIA, 'storyboard_contact_sheet.png'));
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found\n');
});

server.listen(PORT, HOST, () => {
  console.log(`Preview ready on http://${HOST}:${PORT}`);
});
