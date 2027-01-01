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
// The host reads $.noun.method(...) from source, so they are spelled
// literally, and helpers that take $ are top-level functions.

import { parseJsonArray } from './model.mjs'

const KEEP_MS = 15 * 60 * 1000

// Answers per directory and question: { manifest, at, issues }.
const answers = new Map()
// The embedded database directory per root, or null when it is not embedded.
const databases = new Map()

/** Ask bd again for everything, whatever the manifest says. */
export function forgetAnswers() {
  answers.clear()
}

/** `bd list` with these filters, run from `root`: the kept answer while the database is unchanged. */
export async function bdList($, root, filters) {
  const key = JSON.stringify([root, filters])
  // Read before bd runs: a write that lands meanwhile makes the next look ask again.
  const manifest = await readManifest($, root)
  if (manifest === null) return await askBd($, root, filters)
  const at = await $.clock.now()
  const held = answers.get(key)
  if (held !== undefined && held.manifest === manifest && at - held.at < KEEP_MS) return held.issues
  const issues = await askBd($, root, filters)
  answers.set(key, { manifest, at, issues })
  return issues
}

async function askBd($, root, filters) {
  const { exitCode, stdout } = await $.process.run(
    ['bd', 'list', '--json', '--flat', '--limit', '0', '--readonly', ...filters],
    { cwd: root, timeoutMs: 15000 },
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
  const { exitCode, stdout } = await $.process.run(['bd', 'where', '--json', '--readonly'], { cwd: root, timeoutMs: 15000 })
  if (exitCode !== 0) return null
  const text = String(stdout)
  const path = String(JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)).database_path ?? '')
  // A Dolt server holds its state in the server, so only an embedded database's files speak for it.
  const database = path.endsWith('/embeddeddolt') ? path : null
  databases.set(root, database)
  return database
}
