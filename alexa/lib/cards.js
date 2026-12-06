/**
 * Boxed reply frames for the auto* / anti* families and data read-outs.
 *
 * Geometry matches the Pixel reference (pixel/lib/cards.js) so both bots print
 * the same boxes:
 *
 *   ╭━━•›〘 @ ANTILINK 〙━•⩵꙰ཱི࿐
 *   │ 🔗 *Antilink*
 *   │ Status: *❌ OFF*
 *   │ Action: *warn*
 *   │
 *   │ .antilink on
 *   ╰━ ━ ━ ━ ━ ━ ━•⩵꙰ཱི࿐
 */

export const FLOURISH = '⩵꙰ཱི࿐'
export const BAR = '│'
export const BOTTOM = `╰━ ━ ━ ━ ━ ━ ━•${FLOURISH}`

const top = (name) => `╭━━•›〘 @ ${String(name || '').toUpperCase()} 〙━•${FLOURISH}`

/**
 * Status card: header, one title line, status lines, a blank gutter row, then
 * the available commands.
 */
export function commandCard({ name, emoji = '', title, status = [], commands = [], note = '' }) {
  const out = [top(name)]
  out.push(`${BAR} ${emoji ? emoji + ' ' : ''}*${String(title || name)}*`)
  for (const line of status) out.push(`${BAR} ${line}`)
  if (commands.length) out.push(BAR)
  for (const cmd of commands) out.push(`${BAR} ${cmd}`)
  if (note) out.push(`${BAR} _${note}_`)
  out.push(BOTTOM)
  return out.join('\n')
}

/** Same frame for data read-outs. An empty string yields a bare gutter row. */
export function frameCard({ name, emoji = '', title, lines = [], note = '' }) {
  const out = [top(name)]
  if (title) out.push(`${BAR} ${emoji ? emoji + ' ' : ''}*${title}*`)
  for (const line of lines) out.push(line === '' ? BAR : `${BAR} ${line}`)
  if (note) out.push(`${BAR} _${note}_`)
  out.push(BOTTOM)
  return out.join('\n')
}

/**
 * Toggle card for the auto* / anti* commands: on/off state plus the actions the
 * command accepts.
 */
export function toggleCard({ name, emoji = '', title, on, extra = [], commands = [], note = '' }) {
  return commandCard({
    name,
    emoji,
    title: title || name,
    status: [`Status: *${on ? '✅ ON' : '❌ OFF'}*`, ...extra],
    commands,
    note,
  })
}
