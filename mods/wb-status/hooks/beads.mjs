// Asking beads, only when it changed.
//
// Every bd command, --readonly included, waits for one exclusive lock on the
// Dolt database, so many sessions polling one repository queue behind each
// other. Dolt names the database's state in a small file, its manifest: the
// content moves on every write, whoever makes it (this session, a subagent, a
// terminal, `bd dolt pull`), and on no read. Its modification time and bd's
// own .beads/last-touched move on reads too, so neither can stand for it.
// Reading the manifest takes no lock.
//
// An answer is kept with the manifest it was read under, and is good while the
// manifest says the same, for 15 minutes at most in case the manifest misleads.
// Where there is no manifest to read (a Dolt server), bd is asked every time.
//
// Answers are also left for the user's other sessions, so a change costs one
// reading of beads and not one per session: a JSON file per database and
// question under the mod's own folder, { version, database, question,
// manifest, at, issues }. Two sessions asking at once both leave a true answer
// and the later one stays. A file is written aside and renamed, so a session
// that dies halfway leaves no half-written answer and holds nothing up.
//
// While a busy database moves every few seconds, an answer under 30 seconds
// old is taken as it is, except after this session's own write. That bounds
// how often all the sessions together ask, and how late a band can be: one
// poll plus 30 seconds.
//
// When bd does not answer, the newest answer anyone has stands in for it, however
// old, and the rest of that reading does not wait for bd again where it need not.
//
// The host reads $.noun.method(...) from source, so they are spelled
// literally, and helpers that take $ are top-level functions.

import { ownDir, sweep } from './files.mjs'
import { parseJsonArray } from './model.mjs'

const KEEP_MS = 15 * 60 * 1000
const RECENT_MS = 30 * 1000
const SHARED_KEEP_MS = 24 * 60 * 60 * 1000
const VERSION = 1
// Long, because a bd cut short loses its place in the queue for the lock.
const BD_WAIT_MS = 60 * 1000

// Answers per directory and question: { manifest, at, issues }.
const answers = new Map()
// The embedded database directory per root, or null when it is not embedded.
const databases = new Map()

// When this session last wrote, and when it last asked for a fresh reading.
let wroteAt = 0
let forgotAt = 0
let isSwept = false
// Whether bd failed to answer during this reading.
let isMissed = false

/** A new reading: bd is given another chance to answer. */
export function beginReading() {
  isMissed = false
}

/** bd did not answer something this reading asked. */
export function noteMiss() {
  isMissed = true
}

export function hasMissed() {
  return isMissed
}

/** Ask bd again for everything, whatever the manifest says. */
export async function forgetAnswers($) {
  answers.clear()
  forgotAt = (await timeNow($)) ?? forgotAt
}

/** This session may have written to beads: a recent answer no longer does, only a current one. */
export async function noteWrite($) {
  wroteAt = (await timeNow($)) ?? wroteAt
}

async function timeNow($) {
  try {
    return await $.clock.now()
  } catch {
    return null
  }
}

/** Whether an answer still does at `now`, with the database at `manifest`. */
function isGood(answer, manifest, now) {
  if (answer === null || answer.at < forgotAt) return false
  const age = now - answer.at
  return (answer.manifest === manifest && age < KEEP_MS) || (answer.at >= wroteAt && age < RECENT_MS)
}

/** `bd list` with these filters, run from `root`: the kept answer while the database is unchanged. */
export async function bdList($, root, filters) {
  const key = JSON.stringify([root, filters])
  // Read before bd runs: a write that lands meanwhile makes the next look ask again.
  const manifest = await readManifest($, root)
  const now = await timeNow($)
  if (manifest === null || now === null) return await askBd($, root, filters)
  const database = databases.get(root)
  const held = answers.get(key) ?? null
  if (isGood(held, manifest, now)) return held.issues
  const left = await readShared($, database, filters)
  if (isGood(left, manifest, now)) {
    answers.set(key, left)
    return left.issues
  }
  const older = held !== null && (left === null || held.at > left.at) ? held : left
  if (isMissed && older !== null) return older.issues
  try {
    const answer = { manifest, at: now, issues: await askBd($, root, filters) }
    answers.set(key, answer)
    await leaveShared($, database, filters, answer)
    return answer.issues
  } catch (error) {
    noteMiss()
    if (older === null) throw error
    return older.issues
  }
}

/** The answer another session left for this question, or null. */
async function readShared($, database, question) {
  try {
    const path = `${await ownDir($, 'beads')}/${sharedName(database, question)}`
    if (!(await $.fs.exists(path))) return null
    const left = JSON.parse(await $.fs.read(path))
    const isAnswer = left?.version === VERSION && left.database === database && JSON.stringify(left.question) === JSON.stringify(question) && Array.isArray(left.issues)
    return isAnswer ? { manifest: left.manifest, at: Number(left.at), issues: left.issues } : null
  } catch {
    return null
  }
}

/** Leave an answer for the user's other sessions, readable by the user alone. */
async function leaveShared($, database, question, answer) {
  try {
    const dir = await ownDir($, 'beads')
    const path = `${dir}/${sharedName(database, question)}`
    const aside = `${path}.${String(await $.session.id()).replace(/[^\w-]/g, '')}.tmp`
    await $.fs.write(aside, JSON.stringify({ version: VERSION, database, question, ...answer }))
    await $.process.run(['sh', '-c', 'chmod 600 "$1" && mv -f "$1" "$2"', 'sh', aside, path], { timeoutMs: 10000 })
    if (isSwept) return
    isSwept = true
    await sweep($, dir, name => name.endsWith('.json') || name.endsWith('.tmp'), SHARED_KEEP_MS)
  } catch {
    // Not shared: the other sessions ask bd themselves.
  }
}

/** The file an answer is shared in: one per database and question. */
export function sharedName(database, question) {
  // FNV-1a; the file says which question it answers, so a clash is only a miss.
  let hash = 0x811c9dc5
  for (const char of JSON.stringify([database, question])) hash = Math.imul(hash ^ char.codePointAt(0), 0x01000193) >>> 0
  return `${hash.toString(16).padStart(8, '0')}.json`
}

async function askBd($, root, filters) {
  const { exitCode, stdout } = await $.process.run(
    ['bd', 'list', '--json', '--flat', '--limit', '0', '--readonly', ...filters],
    { cwd: root, timeoutMs: BD_WAIT_MS },
  )
  const list = exitCode === 0 ? parseJsonArray(stdout) : null
  if (list === null) throw new Error('bd list failed')
  return list
}

/** The manifests of every database beside this one, as one text; null when there is none to read. */
async function readManifest($, root) {
  try {
    const database = await databaseOf($, root)
    if (database === null) return null
    const found = []
    for (const entry of await $.fs.list(database)) {
      if (entry.kind !== 'dir') continue
      const path = `${database}/${entry.name}/.dolt/noms/manifest`
      if (await $.fs.exists(path)) found.push(await $.fs.read(path))
    }
    return found.join('\n').trim() || null
  } catch {
    return null
  }
}

/** Where bd keeps the database it opens from `root` (one for all worktrees), asked of bd once per root. */
async function databaseOf($, root) {
  if (databases.has(root)) return databases.get(root)
  const { exitCode, stdout } = await $.process.run(['bd', 'where', '--json', '--readonly'], { cwd: root, timeoutMs: BD_WAIT_MS })
  if (exitCode !== 0) return null
  const text = String(stdout)
  const path = String(JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)).database_path ?? '')
  // A Dolt server holds its state in the server, so only an embedded database's files speak for it.
  const database = path.endsWith('/embeddeddolt') ? path : null
  databases.set(root, database)
  return database
}
