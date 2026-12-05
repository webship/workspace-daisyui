#!/usr/bin/env node
'use strict';

// The static server of the daisyUI demo site off DDEV (Docker Compose, Podman, Kubernetes): the web container's own server
// (rt_serve), Node.js's standard library only. Serves the files of one folder as they are: a folder's index.html, the
// type of each file by its extension, 404 for what is not there, never a file outside the folder or a hidden one.
// Written by the daisyUI plugin of the Webship Workspace; the builder copies it into the project's .webship-daisyui/.
//   node daisyui-serve.js <folder> <port>

const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(process.argv[2] || '.');
const port = Number(process.argv[3] || 8080);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.map': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.pdf': 'application/pdf', '.txt': 'text/plain; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff',
};

function send(res, status, body, type) {
  res.writeHead(status, { 'Content-Type': type || 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
  res.end(body);
}

http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed\n');
  let rel;
  try {
    rel = decodeURIComponent(new URL(req.url, 'http://site').pathname);
  } catch (e) {
    return send(res, 400, 'Bad request\n');
  }
  if (rel.split('/').some((part) => part.startsWith('.'))) return send(res, 404, 'Not found\n');
  let file = path.resolve(root, `.${rel}`);
  if (file !== root && !file.startsWith(root + path.sep)) return send(res, 404, 'Not found\n');
  fs.stat(file, (err, st) => {
    if (!err && st.isDirectory()) {
      if (!rel.endsWith('/')) { res.writeHead(301, { Location: `${rel}/` }); return res.end(); }
      file = path.join(file, 'index.html');
    }
    fs.readFile(file, (readErr, data) => {
      if (readErr) return send(res, 404, 'Not found\n');
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
      res.end(req.method === 'HEAD' ? undefined : data);
    });
  });
}).listen(port, '0.0.0.0', () => {
  console.log(`Serving ${root} on port ${port}`);
});
