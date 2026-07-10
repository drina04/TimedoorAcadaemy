const fs = require('fs');
const http = require('http');
const path = require('path');

const PORT = process.env.PORT || 3000;
const BUILD_DIR = path.join(__dirname, 'build');
const INDEX_FILE = path.join(BUILD_DIR, 'index.html');

const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
};

const send = (res, status, content, contentType = 'text/plain; charset=utf-8', cacheControl) => {
  res.writeHead(status, {
    'Content-Type': contentType,
    'Cache-Control': cacheControl || (status === 200 ? 'public, max-age=300' : 'no-store'),
  });
  res.end(content);
};

const serveConfig = (res) => {
  const apiUrl = process.env.API_URL || process.env.REACT_APP_API_URL || '';
  send(
    res,
    200,
    `window.__TIMEDOOR_CONFIG__ = ${JSON.stringify({ API_URL: apiUrl })};`,
    'text/javascript; charset=utf-8',
    'no-store'
  );
};

const serveFile = (res, filePath) => {
  fs.readFile(filePath, (error, data) => {
    if (error) return send(res, 404, 'Not found');
    send(res, 200, data, mimeTypes[path.extname(filePath)] || 'application/octet-stream');
  });
};

http.createServer((req, res) => {
  if (req.url === '/config.js') return serveConfig(res);

  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  const requestedPath = path.normalize(path.join(BUILD_DIR, urlPath));

  if (!requestedPath.startsWith(BUILD_DIR)) return send(res, 403, 'Forbidden');
  if (fs.existsSync(requestedPath) && fs.statSync(requestedPath).isFile()) {
    return serveFile(res, requestedPath);
  }

  return serveFile(res, INDEX_FILE);
}).listen(PORT, '0.0.0.0', () => {
  console.log(`Timedoor Academy frontend running on port ${PORT}`);
});
