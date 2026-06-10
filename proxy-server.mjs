import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DIST_DIR = path.join(__dirname, 'dist');
const MOCK_HOST = process.env.MOCK_SERVER_HOST || 'mock-server';
const MOCK_PORT = Number(process.env.MOCK_SERVER_PORT || 4002);
const API_PREFIX = '/api';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.mjs':  'application/javascript; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg':  'image/svg+xml',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif':  'image/gif',
  '.ico':  'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2':'font/woff2',
  '.ttf':  'font/ttf',
  '.map':  'application/json; charset=utf-8',
  '.txt':  'text/plain; charset=utf-8',
};

function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME[ext] || 'application/octet-stream';
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(500);
      res.end('Internal Server Error');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

function serveStatic(req, res) {
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';
  const filePath = path.join(DIST_DIR, urlPath);
  const normalized = path.normalize(filePath);

  if (!normalized.startsWith(DIST_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(normalized, (err, stat) => {
    if (!err && stat.isFile()) {
      sendFile(res, normalized);
      return;
    }
    const fallback = path.join(DIST_DIR, 'index.html');
    fs.stat(fallback, (ferr) => {
      if (!ferr) {
        sendFile(res, fallback);
      } else {
        res.writeHead(404);
        res.end('Not Found');
      }
    });
  });
}

function proxyApi(req, res) {
  const targetPath = req.url.slice(API_PREFIX.length) || '/';
  const options = {
    hostname: MOCK_HOST,
    port: MOCK_PORT,
    path: targetPath,
    method: req.method,
    headers: {
      ...req.headers,
      host: `${MOCK_HOST}:${MOCK_PORT}`,
      connection: 'close',
    },
  };

  const proxyReq = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
    proxyRes.pipe(res);
  });

  proxyReq.on('error', (err) => {
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Bad Gateway', message: err.message }));
  });

  req.pipe(proxyReq);
}

const server = http.createServer((req, res) => {
  if (req.url.startsWith(API_PREFIX)) {
    proxyApi(req, res);
  } else {
    serveStatic(req, res);
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`proxy-server listening on 0.0.0.0:${PORT}`);
  console.log(`  static files -> ${DIST_DIR}`);
  console.log(`  ${API_PREFIX}/*   -> http://${MOCK_HOST}:${MOCK_PORT}/*`);
});
