#!/usr/bin/env node
// ============================================================
//   scripts/api-key.js
//   Manage API keys for the /v1 API.
//
//     node scripts/api-key.js create --name owner [--limit 60]
//     node scripts/api-key.js list
//     node scripts/api-key.js revoke <name>
//
//   The key text is printed once on create and only its SHA-256
//   hash is stored, so it cannot be recovered later.
// ============================================================
'use strict';

const crypto = require('crypto');
const { loadKeys, saveKeys, sha256 } = require('../helper/api');

function arg(flag, fallback = null) {
  const i = process.argv.indexOf(flag);
  return i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const cmd = (process.argv[2] || '').toLowerCase();
const store = loadKeys();

if (cmd === 'create') {
  const name = arg('--name', 'default');
  const limit = Number(arg('--limit', '60'));
  if (store.keys.some((k) => k.name === name && !k.revoked)) {
    console.error(`a live key named "${name}" already exists; revoke it first or pick another name`);
    process.exit(1);
  }
  const plaintext = 'vx_' + crypto.randomBytes(24).toString('hex');
  store.keys.push({
    name,
    hash: sha256(plaintext),
    createdAt: new Date().toISOString(),
    limitPerMin: Number.isFinite(limit) && limit > 0 ? limit : 60,
    revoked: false,
  });
  saveKeys(store);
  console.log('created. this is the only time the key is shown:\n');
  console.log('  ' + plaintext + '\n');
  console.log(`name: ${name}   limit: ${limit}/min`);
} else if (cmd === 'list') {
  if (!store.keys.length) {
    console.log('no keys yet — create one with: node scripts/api-key.js create --name owner');
    process.exit(0);
  }
  for (const k of store.keys) {
    console.log(`${k.revoked ? 'REVOKED' : 'active '}  ${k.name.padEnd(16)} ${k.limitPerMin}/min  created ${k.createdAt}`);
  }
} else if (cmd === 'revoke') {
  const name = process.argv[3];
  if (!name) {
    console.error('usage: node scripts/api-key.js revoke <name>');
    process.exit(1);
  }
  let hit = 0;
  for (const k of store.keys) {
    if (k.name === name && !k.revoked) {
      k.revoked = true;
      k.revokedAt = new Date().toISOString();
      hit += 1;
    }
  }
  if (!hit) {
    console.error(`no live key named "${name}"`);
    process.exit(1);
  }
  saveKeys(store);
  console.log(`revoked ${hit} key(s) named "${name}"`);
} else {
  console.log('usage:\n  node scripts/api-key.js create --name <name> [--limit 60]\n  node scripts/api-key.js list\n  node scripts/api-key.js revoke <name>');
}
