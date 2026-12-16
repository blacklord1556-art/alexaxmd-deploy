/**
 * Fake WhatsApp status quote.
 *
 * The quoted key points at status@broadcast and carries its own 140x140
 * thumbnail instead of referencing a real message id. WhatsApp renders that
 * preview from the embedded content, so a reply never falls back to
 * "Waiting for this message" — the symptom you get when a real message id is
 * quoted together with substituted content.
 *
 * The thumbnail is derived from the bundled menu image on first use and kept in
 * memory. If jimp or the image is unavailable the quote degrades to a plain text
 * status instead of breaking the send.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

// helper/style.js is CommonJS at the project root; reuse its map so the status
// caption matches the typography of every other reply.
const require = createRequire(import.meta.url)
const { stylize } = require('../../helper/style.js')

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PIC = path.join(__dirname, '..', 'database', 'elitepropic.jpg')

let _thumb = null
let _resolved = false

async function loadThumb() {
  if (_resolved) return _thumb
  _resolved = true
  try {
    if (!fs.existsSync(PIC)) return (_thumb = null)
    const { Jimp } = await import('jimp')
    const img = await Jimp.read(PIC)
    img.resize({ w: 140, h: 140 })
    // A jpegThumbnail should be a few KB: at default quality this image came out
    // at 46,312 bytes, which is far heavier than the preview needs. quality 60
    // lands at ~7.3 KB, measured on the deployed box.
    const buf = await img.getBuffer('image/jpeg', { quality: 60 })
    _thumb = buf && buf.length ? buf : null
  } catch (err) {
    console.log('[STATUS-QUOTE] thumbnail unavailable:', err.message)
    _thumb = null
  }
  return _thumb
}

/** Warm the cache at startup so the first menu is not the one that pays for it. */
export async function warmStatusQuote() {
  await loadThumb()
}

export function resetStatusQuote() {
  _thumb = null
  _resolved = false
}

/**
 * Build a quoted-object for sendMessage(). Never throws: on any failure it
 * returns the text-only form, which still renders as a status quote.
 */
export async function statusQuote(name = '🏀...⃪ͥ͢ ᷟ𐏓⃝⃪🏀𝑽𝒂𝒓𝒏𝒐𝒙 𝑿 𝑼𝒍𝒕𝒓𝒂𐏓⋆͙̈⍨⃝🏀') {
  const key = { fromMe: false, participant: '0@s.whatsapp.net', remoteJid: 'status@broadcast' }
  const plain = String(name || '🏀...⃪ͥ͢ ᷟ𐏓⃝⃪🏀𝑽𝒂𝒓𝒏𝒐𝒙 𝑿 𝑼𝒍𝒕𝒓𝒂𐏓⋆͙̈⍨⃝🏀').replace(/[\r\n]+/g, ' ').trim() || '🏀...⃪ͥ͢ ᷟ𐏓⃝⃪🏀𝑽𝒂𝒓𝒏𝒐𝒙 𝑿 𝑼𝒍𝒕𝒓𝒂𐏓⋆͙̈⍨⃝🏀'
  const caption = stylize(plain)
  let thumb = null
  try {
    thumb = await loadThumb()
  } catch {
    thumb = null
  }
  if (!thumb) return { key, message: { conversation: caption } }
  return {
    key,
    message: {
      imageMessage: {
        mimetype: 'image/jpeg',
        jpegThumbnail: thumb,
        width: 140,
        height: 140,
        fileLength: thumb.length,
        caption,
      },
    },
  }
}
