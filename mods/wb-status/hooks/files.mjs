// The mod's own files, all under <CLAUDE_CONFIG_DIR or $HOME/.claude>/wb-status
// and never in a repository. The host reads $.noun.method(...) and
// $.env.get('NAME') from source, so they are spelled literally.

/** The mod's folder for `name`, outside any repository. */
export async function ownDir($, name) {
  const configured = await $.env.get('CLAUDE_CONFIG_DIR')
  const home = await $.env.get('HOME')
  const base = configured ? configured : home ? `${home}/.claude` : null
  if (base === null) throw new Error('no home directory')
  return `${base}/wb-status/${name}`
}

/**
 * Remove the files of `dir` that `isOurs` names and that were not touched for
 * `keepMs`, with `rm -f` on those exact paths, because $.fs has no delete.
 */
export async function sweep($, dir, isOurs, keepMs) {
  if (!(await $.fs.exists(dir))) return
  const now = await $.clock.now()
  const stale = []
  for (const entry of await $.fs.list(dir)) {
    if (entry.kind !== 'file' || !isOurs(entry.name)) continue
    const path = `${dir}/${entry.name}`
    const stat = await $.fs.stat(path)
    if (now - Number(stat.mtimeMs) > keepMs) stale.push(path)
  }
  if (stale.length > 0) await $.process.run(['rm', '-f', '--', ...stale], { timeoutMs: 10000 })
}
