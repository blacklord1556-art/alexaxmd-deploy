// ============================================================
//   helper/api.js
//   Public /v1 API for the bot: API-key auth, per-key rate
//   limiting, and a deliberately narrow set of endpoints.
//
//   Keys are stored as SHA-256 hashes in database/api_keys.json.
//   The plaintext key is shown once by scripts/api-key.js and is
//   never recoverable afterwards.
//
//   POST /v1/messages only accepts the numbers already linked to
//   the bot. Without that restriction the endpoint would be an
//   open WhatsApp spam relay for anyone holding a key.
// ============================================================
'use strict';

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const KEYS_FILE = path.join(__dirname, '..', 'database', 'api_keys.json');

const DEFAULT_LIMIT = 60;     // requests per minute, per key
const SEND_LIMIT = 10;        // messages per minute, per key

function sha256(s) {
  return crypto.createHash('sha256').update(String(s)).digest('hex');
}

function loadKeys() {
  try {
    const raw = fs.readFileSync(KEYS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.keys) ? parsed : { keys: [] };
  } catch {
    return { keys: [] };
  }
}

function saveKeys(store) {
  fs.mkdirSync(path.dirname(KEYS_FILE), { recursive: true });
  fs.writeFileSync(KEYS_FILE, JSON.stringify(store, null, 2) + '\n', 'utf8');
}

function safeEqualHex(a, b) {
  const ba = Buffer.from(String(a), 'hex');
  const bb = Buffer.from(String(b), 'hex');
  if (ba.length !== bb.length || ba.length === 0) return false;
  return crypto.timingSafeEqual(ba, bb);
}

/** Digits only, for comparing phone numbers regardless of formatting. */
const digits = (s) => String(s || '').replace(/\D/g, '');

const mask = (phone) => {
  const d = digits(phone);
  if (d.length < 6) return '***';
  return d.slice(0, 3) + '*'.repeat(Math.max(3, d.length - 6)) + d.slice(-3);
};

function apiRouter({ activeSockets, settings, botStartTime, log = console.log }) {
  const express = require('express');
  const router = express.Router();

  // keyHash -> { count, windowStart, key }
  const buckets = new Map();

  function resolvedKey(headerValue) {
    const presented = String(headerValue || '').replace(/^Bearer\s+/i, '').trim();
    if (!presented) return null;
    const hash = sha256(presented);
    const store = loadKeys();
    for (const entry of store.keys) {
      if (entry.revoked) continue;
      if (safeEqualHex(entry.hash, hash)) return { entry, hash, presented };
    }
    return null;
  }

  function rateLimit(hash, limit) {
    const now = Date.now();
    let b = buckets.get(hash);
    if (!b || now - b.windowStart > 60_000) {
      b = { count: 0, windowStart: now };
      buckets.set(hash, b);
    }
    b.count += 1;
    if (b.count > limit) {
      return { ok: false, retryAfter: Math.ceil((60_000 - (now - b.windowStart)) / 1000) };
    }
    return { ok: true, remaining: limit - b.count };
  }

  // ── auth ──────────────────────────────────────────────────
  function auth(req, res, next) {
    const key = resolvedKey(req.get('x-api-key') || req.get('authorization'));
    if (!key) {
      return res.status(401).json({
        error: { code: 'unauthorized', message: 'send a valid key as X-API-Key or Authorization: Bearer <key>' },
      });
    }
    const limit = key.entry.limitPerMin || DEFAULT_LIMIT;
    const rl = rateLimit(key.hash, limit);
    if (!rl.ok) {
      res.set('Retry-After', String(rl.retryAfter));
      return res.status(429).json({
        error: { code: 'rate_limited', message: `over ${limit} requests/min`, retryAfterSeconds: rl.retryAfter },
      });
    }
    req.apiKey = key;
    res.set('X-RateLimit-Remaining', String(rl.remaining));
    next();
  }

  const sockets = () => [...activeSockets.entries()];
  const liveNumbers = () => sockets().map(([id]) => digits(id));

  function pickSocket() {
    const entries = sockets();
    return entries.length ? entries[0][1] : null;
  }

  // ── endpoints ─────────────────────────────────────────────
  router.get('/me', auth, (req, res) => {
    res.json({
      name: req.apiKey.entry.name,
      createdAt: req.apiKey.entry.createdAt,
      limitPerMin: req.apiKey.entry.limitPerMin || DEFAULT_LIMIT,
    });
  });

  router.get('/status', auth, (_req, res) => {
    res.json({
      name: settings.BOT_NAME,
      version: settings.BOT_VERSION,
      uptime: formatUptime(Date.now() - botStartTime),
      sessions: activeSockets.size,
      connected: activeSockets.size > 0,
    });
  });

  router.get('/sessions', auth, (_req, res) => {
    res.json({
      count: activeSockets.size,
      sessions: sockets().map(([id]) => ({ number: mask(id), connected: true })),
    });
  });

  router.get('/countries', auth, (req, res) => {
    try {
      const all = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'public', 'countries.json'), 'utf8'));
      const q = String(req.query.q || '').trim().toLowerCase();
      const rows = q ? all.filter((c) => c.name.toLowerCase().includes(q) || c.dial.replace(/\D/g, '').startsWith(q.replace(/\D/g, ''))) : all;
      res.json({ count: rows.length, countries: rows });
    } catch (err) {
      res.status(500).json({ error: { code: 'countries_unavailable', message: err.message } });
    }
  });

  router.post('/messages', auth, async (req, res) => {
    const body = req.body || {};
    const to = digits(body.to);
    const text = String(body.text || '').trim();

    if (!to || !text) {
      return res.status(400).json({ error: { code: 'bad_request', message: 'body needs { to, text }' } });
    }
    if (text.length > 4000) {
      return res.status(400).json({ error: { code: 'bad_request', message: 'text over 4000 characters' } });
    }

    // Only numbers already linked to this bot may be messaged.
    if (!liveNumbers().includes(to)) {
      return res.status(403).json({
        error: {
          code: 'recipient_not_linked',
          message: 'this API can only message numbers already paired with the bot',
        },
      });
    }

    const sendRl = rateLimit(req.apiKey.hash + ':send', SEND_LIMIT);
    if (!sendRl.ok) {
      res.set('Retry-After', String(sendRl.retryAfter));
      return res.status(429).json({
        error: { code: 'rate_limited', message: `over ${SEND_LIMIT} messages/min`, retryAfterSeconds: sendRl.retryAfter },
      });
    }

    const sock = pickSocket();
    if (!sock) {
      return res.status(409).json({ error: { code: 'no_session', message: 'no connected WhatsApp session' } });
    }

    try {
      const sent = await sock.sendMessage(`${to}@s.whatsapp.net`, { text });
      log('[API] message sent to', mask(to));
      res.json({ ok: true, id: sent && sent.key ? sent.key.id : null, to: mask(to) });
    } catch (err) {
      res.status(502).json({ error: { code: 'send_failed', message: err.message } });
    }
  });

  return router;
}

// Local copy so the module does not depend on index.js internals.
function formatUptime(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${d ? d + 'd ' : ''}${h}h ${m}m`;
}

module.exports = { apiRouter, loadKeys, saveKeys, sha256, KEYS_FILE, mask };
