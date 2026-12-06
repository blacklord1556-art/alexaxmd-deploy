/**
 * Country data: every country in the world, searchable by name.
 *
 * Source is countriesnow.space — keyless, 220+ countries, and it carries
 * capital, currency and dial code. It rate-limits hard (HTTP 429), so the whole
 * table is fetched once and cached in memory for 12 hours; a failed refresh
 * keeps serving the previous copy rather than erroring.
 *
 * The old backend (eliteprotech-apis.zone.id/search/countries) is dead — it
 * answers 404 DEPLOYMENT_NOT_FOUND — and restcountries v1-v4 was retired, with
 * v5 requiring an API key. That is why population, region, area and languages
 * are gone from the reply: no keyless source here provides them, and inventing
 * them is not an option.
 */

const ROOT = 'https://countriesnow.space/api/v0.1/countries'
const TTL_FULL_MS = 12 * 60 * 60 * 1000   // complete table: refresh twice a day
const TTL_PARTIAL_MS = 5 * 60 * 1000      // a sub-fetch was rate-limited: retry soon

let cache = null
let loadedAt = 0
let inflight = null

const norm = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/**
 * The source answers 429 quickly and often. Sequential calls with backoff are
 * slower but far more reliable than four parallel requests.
 */
async function getJson(url, tries = 3) {
  let lastErr = null
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { accept: 'application/json' } })
      if (res.status === 429) throw new Error('rate_limited')
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const body = await res.json()
      if (body && body.error) throw new Error(body.msg || 'error')
      return body
    } catch (err) {
      lastErr = err
      if (i < tries - 1) await sleep(1200 * (i + 1))
    }
  }
  throw new Error(`${url} -> ${lastErr && lastErr.message}`)
}

async function build() {
  // Sequential, not parallel: parallel requests trip the rate limit and leave
  // capitals empty, which silently degraded the first version of this.
  const base = await getJson(ROOT)
  let partial = false
  const soft = async (url) => {
    try {
      await sleep(400)
      return await getJson(url, 2)
    } catch (err) {
      partial = true
      console.log('[COUNTRIES] sub-fetch failed:', err.message)
      return { data: [] }
    }
  }
  const caps = await soft(`${ROOT}/capital`)
  const curs = await soft(`${ROOT}/currency`)
  const codes = await soft(`${ROOT}/codes`)

  const byName = new Map()
  for (const c of (caps.data || [])) byName.set(norm(c.name), { capital: c.capital })
  for (const c of (curs.data || [])) {
    const k = norm(c.name)
    byName.set(k, { ...(byName.get(k) || {}), currency: c.currency })
  }
  for (const c of (codes.data || [])) {
    const k = norm(c.name)
    byName.set(k, { ...(byName.get(k) || {}), dialCode: c.dial_code })
  }

  const countries = (base.data || []).map((c) => {
    const extra = byName.get(norm(c.country)) || {}
    return {
      name: c.country,
      iso2: c.iso2 || '',
      iso3: c.iso3 || '',
      capital: extra.capital || '',
      currency: extra.currency || '',
      dialCode: extra.dialCode || '',
    }
  })

  if (!countries.length) throw new Error('country source returned no rows')
  if (partial) console.log('[COUNTRIES] loaded partial table, will retry shortly')
  return { countries, partial, loadedAt: Date.now() }
}

/** Load (or reuse) the country table. Throws only when there is nothing cached. */
export async function ensureCountries() {
  const ttl = cache && cache.partial ? TTL_PARTIAL_MS : TTL_FULL_MS
  if (cache && Date.now() - loadedAt < ttl) return cache
  if (!inflight) {
    inflight = build()
      .then((fresh) => {
        cache = fresh
        loadedAt = fresh.loadedAt
        return fresh
      })
      .catch((err) => {
        if (cache) {
          console.log('[COUNTRIES] refresh failed, serving cached table:', err.message)
          return cache
        }
        throw err
      })
      .finally(() => { inflight = null })
  }
  return inflight
}

/** Rank matches: exact, then starts-with, then contains. */
export async function searchCountries(query, limit = 12) {
  const { countries } = await ensureCountries()
  const q = norm(query)
  if (!q) return []
  const exact = []
  const starts = []
  const contains = []
  for (const c of countries) {
    const n = norm(c.name)
    if (n === q) exact.push(c)
    else if (n.startsWith(q)) starts.push(c)
    else if (n.includes(q)) contains.push(c)
  }
  return [...exact, ...starts, ...contains].slice(0, limit)
}

export async function allCountries() {
  const { countries } = await ensureCountries()
  return countries.slice().sort((a, b) => a.name.localeCompare(b.name))
}

/** Flag image by ISO-2 code; flagcdn serves PNG at any width. */
export function flagUrl(iso2) {
  const code = String(iso2 || '').toLowerCase()
  return /^[a-z]{2}$/.test(code) ? `https://flagcdn.com/w320/${code}.png` : ''
}

export function formatPopulation(n) {
  const v = Number(n)
  return Number.isFinite(v) && v > 0 ? v.toLocaleString('en-US') : ''
}
