/**
 * Tempo OS — lightweight, zero-dependency backend for the AI Coach.
 *
 * Serves the single-file app (index.html, in this same folder) and proxies
 * the AI Coach to Anthropic using a key kept only on the server (read from the
 * ANTHROPIC_API_KEY environment variable, never sent to the browser).
 *
 * No npm install needed — uses only Node's built-ins and the global `fetch`
 * available in Node 18+.  Run locally with:  node server.js
 *
 * Endpoints:
 *   GET  /            -> serves index.html
 *   POST /api/coach   -> { system, messages, model? } -> { text } | { error }
 *   GET  /api/health  -> { ok, keyConfigured, model }
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

/* ── tiny .env loader (no dependency; only used for local runs) ── */
(function loadEnv() {
  try {
    const p = path.join(__dirname, '.env');
    if (!fs.existsSync(p)) return;
    for (const raw of fs.readFileSync(p, 'utf8').split('\n')) {
      const line = raw.trim();
      if (!line || line.startsWith('#')) continue;
      const m = line.match(/^([\w.-]+)\s*=\s*(.*)$/);
      if (!m) continue;
      let v = m[2].trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
      if (!(m[1] in process.env)) process.env[m[1]] = v;
    }
  } catch (_) { /* ignore */ }
})();

const API_KEY = process.env.ANTHROPIC_API_KEY;
const DEFAULT_MODEL = process.env.TEMPO_MODEL || 'claude-sonnet-4-6';
const PORT = process.env.PORT || 3000;
const MAX_TOKENS = Number(process.env.TEMPO_MAX_TOKENS || 1024);
const APP = path.join(__dirname, 'index.html');

function sendJson(res, code, obj) {
  res.writeHead(code, { 'content-type': 'application/json' });
  res.end(JSON.stringify(obj));
}

function handleCoach(req, res) {
  if (!API_KEY) {
    return sendJson(res, 500, { error: "Server is missing ANTHROPIC_API_KEY. Add it in your host's environment settings and redeploy." });
  }
  let body = '';
  req.on('data', c => { body += c; if (body.length > 1e6) req.destroy(); });
  req.on('end', async () => {
    let payload;
    try { payload = JSON.parse(body || '{}'); } catch (_) { return sendJson(res, 400, { error: 'Invalid JSON in request body.' }); }
    const { messages, system, model } = payload;
    if (!Array.isArray(messages) || messages.length === 0) {
      return sendJson(res, 400, { error: 'Request must include a non-empty messages[] array.' });
    }
    try {
      const upstream = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': API_KEY,               // key stays on the server
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({ model: model || DEFAULT_MODEL, max_tokens: MAX_TOKENS, system: system || '', messages })
      });
      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok) {
        const msg = (data && data.error && data.error.message) || ('Anthropic API error (' + upstream.status + ').');
        return sendJson(res, upstream.status, { error: msg });
      }
      const text = (data.content || []).map(c => c.text || '').join('').trim();
      return sendJson(res, 200, { text: text || '(no response)' });
    } catch (e) {
      return sendJson(res, 502, { error: 'Backend could not reach Anthropic: ' + e.message });
    }
  });
}

const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/api/coach') return handleCoach(req, res);
  if (req.method === 'GET' && req.url === '/api/health') return sendJson(res, 200, { ok: true, keyConfigured: !!API_KEY, model: DEFAULT_MODEL });
  if (req.method === 'GET') {
    // Single-file app: only ever serve index.html. This never exposes other
    // files (server.js, .env, etc.) no matter what path is requested.
    return fs.readFile(APP, (err, data) => {
      if (err) { res.writeHead(404, { 'content-type': 'text/plain' }); return res.end('index.html not found'); }
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(data);
    });
  }
  res.writeHead(405, { 'content-type': 'text/plain' }); res.end('Method not allowed');
});

server.listen(PORT, () => {
  console.log('\n  Tempo OS  ->  http://localhost:' + PORT);
  console.log('  AI Coach key configured: ' + (API_KEY ? 'yes' : 'NO  (set ANTHROPIC_API_KEY)'));
  console.log('  Model: ' + DEFAULT_MODEL + '\n');
});
