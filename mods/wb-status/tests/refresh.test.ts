import { describe, expect, mock, test } from 'claude-code/testing'

import { sharedName } from '../hooks/beads.mjs'

// When the band reads beads: only when the Dolt manifest's content moved.
const ROOT = '/repo'
const PLAN = `${ROOT}/docs/plans/2026-01-01-demo`
const DATABASE = `${ROOT}/.beads/embeddeddolt`
const MANIFEST = `${DATABASE}/demo/.dolt/noms/manifest`
const MINUTE = 60 * 1000
const SHARED = '/home/u/.claude/wb-status/beads'
const OPEN = ['--status', 'open,in_progress,blocked']
const CHILDREN = ['--all', '--parent', 'ex-epic']

const TASKS_MD = `---
project: demo-plan
status: in-progress
created: 2026-01-01
beads_epic: ex-epic
beads_phases:
  phase1_milestone: ex-m1
beads_tasks:
  phase1_impl_1: ex-t1
---
`

type World = { manifest: string | null; title: string; commits: string; bdLists: number; questions: string[][]; closed: string[]; bdWheres: number; databasePath: string; onList?: () => void; shared: Map<string, string>; writes: string[]; canWrite: boolean; isStuck: boolean; waitMs: number; commentAsks: number; isCommentStuck: boolean }

/** The engine over one pinned plan: bd and git answer from the returned world, which also counts the bd calls. */
function stage(on: any) {
  const world: World = { manifest: 'root-1', title: 'First title', commits: '', bdLists: 0, questions: [], closed: [], bdWheres: 0, databasePath: DATABASE, shared: new Map(), writes: [], canWrite: true, isStuck: false, waitMs: 0, commentAsks: 0, isCommentStuck: false }
  const files: Record<string, () => string | null> = {
    [`${PLAN}/tasks.md`]: () => TASKS_MD,
    [`${PLAN}/design.md`]: () => '## Acceptance Criteria\n\n- **AC-1 It works**\n  - Given a thing\n',
    [`${ROOT}/docs/plans/2026-02-02-other/tasks.md`]: () => TASKS_MD.replaceAll('ex-', 'ot-'),
    [MANIFEST]: () => world.manifest,
  }
  mock.env(on, { HOME: '/home/u' })
  on('session.id', () => ({ value: 'sess-1' }))
  on('fs.write', ($: unknown, e: { path: string; text: string }) => {
    if (!world.canWrite) return { deny: 'read-only' }
    world.writes.push(e.path)
    world.shared.set(e.path, e.text)
    return { value: undefined }
  })
  const clock = mock.clock(on, { now: Date.UTC(2026, 9, 22, 14, 5) })
  on('session.root', () => ({ value: ROOT }))
  on('session.cwd', () => ({ value: ROOT }))
  on('session.surfaces', () => ({ value: ['terminal'] }))
  on('session.messages', () => ({ value: [] }))
  on('command.register', () => ({ value: undefined }))
  on('session.start', ($: unknown, e: { cwd: string }) => ({ cwd: e.cwd }))
  on('prompt.submit', ($: unknown, e: { text: string }) => ({ text: e.text }))
  on('tool.call', { tool: 'Bash' }, () => ({ result: {}, text: '' }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.render', { component: 'AbovePrompt' }, ($: any, e: any) => $.ui.resolve(e).Text({ children: [' '] }))
  on('fs.exists', ($: unknown, e: { path: string }) => ({ value: world.shared.has(e.path) || (files[e.path]?.() ?? null) !== null || Object.keys(files).some(file => file.startsWith(`${e.path}/`)) }))
  on('fs.read', ($: unknown, e: { path: string }) => {
    const text = world.shared.get(e.path) ?? files[e.path]?.() ?? null
    return text === null ? { deny: 'no such file' } : { value: text }
  })
  on('fs.list', ($: unknown, e: { path: string }) => {
    const names = new Set(Object.keys(files).filter(file => file.startsWith(`${e.path}/`)).map(file => file.slice(e.path.length + 1).split('/')[0]))
    return { value: [...names].map(name => ({ name, kind: `${e.path}/${name}` in files ? 'file' : 'dir', size: 0, mtimeMs: 0, isLink: false })) }
  })
  on('process.run', ($: unknown, e: { argv: readonly string[]; init?: { timeoutMs?: number } }) => {
    const ok = (stdout: string) => ({ value: { exitCode: 0, stdout, stderr: '' } })
    if (e.argv[0] === 'sh') {
      const [from, to] = e.argv.slice(-2)
      world.shared.set(to, world.shared.get(from)!)
      world.shared.delete(from)
      return ok('')
    }
    if (e.argv[0] === 'git' && e.argv.includes('log')) return ok(world.commits)
    if (e.argv[0] === 'git') return { value: { exitCode: 128, stdout: '', stderr: '' } }
    if (e.argv[1] === 'where') {
      world.bdWheres += 1
      return ok(JSON.stringify({ database_path: world.databasePath, path: `${ROOT}/.beads` }))
    }
    if (e.argv[1] === 'comments') {
      world.commentAsks += 1
      if (world.isCommentStuck) return { deny: 'timed out' }
    }
    if (e.argv[1] !== 'list') return ok('[]')
    world.bdLists += 1
    const question = e.argv.slice(e.argv.indexOf('--readonly') + 1)
    world.questions.push(question)
    if (Number(e.init?.timeoutMs) < world.waitMs) return { deny: 'timed out' }
    if (world.isStuck) return { deny: 'timed out' }
    const all = [
      { id: 'ex-epic', title: 'Epic', issue_type: 'epic' },
      { id: 'ex-m1', title: 'Phase 1 Milestone' },
      { id: 'ex-t1', title: world.title, parent: 'ex-epic', comment_count: world.isCommentStuck ? 1 : 0 },
      { id: 'ex-f1', title: 'A follow-up', parent: 'ex-epic', comment_count: world.isCommentStuck ? 1 : 0 },
    ].map(issue => ({ ...issue, status: world.closed.includes(issue.id) ? 'closed' : issue.id === 'ex-t1' ? 'in_progress' : 'open' }))
    const value = question.at(-1)!
    const answer = JSON.stringify(all.filter(issue =>
      question.includes('--parent') ? issue.parent === value : question.includes('--id') ? value.split(',').includes(issue.id) : issue.status !== 'closed'))
    world.onList?.()
    return ok(answer)
  })
  return { world, clock }
}

/** Start the session with the plan pinned, and take the first reading. */
async function start($: any, clock: any) {
  await $.command.run({ command: 'wb-status', args: 'docs/plans/2026-01-01-demo' })
  await $.session.start({ source: 'startup', cwd: ROOT })
  await clock.advance(1000)
}

async function band($: any) {
  const ui = await $.ui.mount({ plugin: 'wb-status', surface: 'terminal', component: 'AbovePrompt', props: { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns: 200, scroll: { offset: 0, bodyRows: 10 }, view: {} } })
  const text = (await ui.findAll({ type: 'Text' })).map((one: { text: string }) => one.text).join('')
  await ui.unmount()
  return text
}

describe('when the band reads beads', () => {
  test('a poll runs no bd while the database is unchanged', async ($, on) => {
    const { world, clock } = stage(on)
    await start($, clock)
    expect(await band($)).toMatch(/First title/)
    const before = world.bdLists
    await clock.advance(5 * MINUTE)
    expect(world.bdLists - before).toBe(0)
    expect(await band($)).toMatch(/First title/)
  })

  test('a write made anywhere shows at the next poll', async ($, on) => {
    const { world, clock } = stage(on)
    await start($, clock)
    Object.assign(world, { manifest: 'root-2', title: 'Second title' })
    await clock.advance(MINUTE)
    expect(await band($)).toMatch(/Second title/)
  })

  test('a write that lands while bd runs is read at the next poll', async ($, on) => {
    const { world, clock } = stage(on)
    world.onList = () => Object.assign(world, { manifest: 'root-2', title: 'Second title', onList: undefined })
    await $.session.start({ source: 'startup', cwd: ROOT })
    await clock.advance(1000)
    await clock.advance(MINUTE)
    expect(await band($)).toMatch(/Second title/)
  })

  test('a red commit shows at the next poll though beads did not change', async ($, on) => {
    const { world, clock } = stage(on)
    await start($, clock)
    expect(await band($)).toMatch(/red-first 0\/1/)
    world.commits = 'abc1234 red(AC-1): It works'
    await clock.advance(MINUTE)
    expect(await band($)).toMatch(/red-first 1\/1/)
  })

  test('with no embedded database to look at, every poll asks bd', async ($, on) => {
    const { world, clock } = stage(on)
    world.databasePath = `${ROOT}/.beads/dolt`
    await start($, clock)
    world.title = 'Second title'
    await clock.advance(MINUTE)
    expect(await band($)).toMatch(/Second title/)
  })

  test('/wb-status asks bd though the database looks unchanged', async ($, on) => {
    const { world, clock } = stage(on)
    await start($, clock)
    world.title = 'Second title'
    await $.command.run({ command: 'wb-status', args: '' })
    expect(await band($)).toMatch(/Second title/)
  })

  test('an answer is asked for again after 15 minutes, whatever the manifest says', async ($, on) => {
    const { world, clock } = stage(on)
    await start($, clock)
    world.title = 'Second title'
    await clock.advance(14 * MINUTE)
    expect(await band($)).toMatch(/First title/)
    await clock.advance(2 * MINUTE)
    expect(await band($)).toMatch(/Second title/)
  })

  test('bd is asked by id only for the named issues no other list holds', async ($, on) => {
    const { world, clock } = stage(on)
    await start($, clock)
    const byId = () => world.questions.filter(question => question.includes('--id')).map(question => question.at(-1))
    expect(byId()).toEqual([])

    // The milestone closes and is not under the epic: neither list has it now.
    Object.assign(world, { manifest: 'root-2', closed: ['ex-t1', 'ex-m1'] })
    await clock.advance(MINUTE)
    expect(byId()).toEqual(['ex-m1'])
    expect(await band($)).toMatch(/Phase 1\/1 done/)
  })
})

/** Another session's answers, as it would have left them at `at` under `manifest`. */
function leave(world: World, title: string, at: number, manifest = 'root-1') {
  const task = { id: 'ex-t1', title, parent: 'ex-epic', status: 'in_progress' }
  const open = [{ id: 'ex-epic', title: 'Epic', issue_type: 'epic', status: 'open' }, { id: 'ex-m1', title: 'Phase 1 Milestone', status: 'open' }, task]
  for (const [question, issues] of [[OPEN, open], [CHILDREN, [task]]] as const) {
    world.shared.set(`${SHARED}/${sharedName(DATABASE, question)}`, JSON.stringify({ version: 1, database: DATABASE, question, manifest, at, issues }))
  }
}

/** Start with the plan pinned but no forced reading, as another tab would. */
async function open($: any, clock: any) {
  await $.prompt.submit({ text: '/wb:implement docs/plans/2026-01-01-demo' })
  await $.session.start({ source: 'startup', cwd: ROOT })
  await clock.advance(1000)
}

describe('sharing answers between sessions', () => {
  test('an answer another session left is used while the database is unchanged', async ($, on) => {
    const { world, clock } = stage(on)
    leave(world, 'Left title', clock.now() - 5 * MINUTE)
    await open($, clock)
    expect(await band($)).toMatch(/Left title/)
    expect(world.bdLists).toBe(0)
  })

  test('an answer that is half written, of another shape, or to another question is not used', async ($, on) => {
    const { world, clock } = stage(on)
    leave(world, 'Left title', clock.now())
    const [openPath, childrenPath] = [OPEN, CHILDREN].map(question => `${SHARED}/${sharedName(DATABASE, question)}`)
    const whole = world.shared.get(openPath)!
    const spoiled = [whole.slice(0, whole.length / 2), JSON.stringify({ ...JSON.parse(whole), version: 2 }), JSON.stringify({ ...JSON.parse(whole), question: ['--all'] }), JSON.stringify({ ...JSON.parse(whole), issues: null }), 'null']
    world.shared.delete(childrenPath)
    world.canWrite = false
    await open($, clock)
    for (const text of spoiled) {
      world.shared.set(openPath, text)
      world.manifest += 'x'
      world.shared.set(openPath, text.replace('"root-1"', JSON.stringify(world.manifest)))
      await clock.advance(MINUTE)
      expect(await band($)).toMatch(/First title/)
    }
  })

  test('an answer is left for other sessions, whole: written aside, then renamed', async ($, on) => {
    const { world, clock } = stage(on)
    await open($, clock)
    const path = `${SHARED}/${sharedName(DATABASE, OPEN)}`
    expect(JSON.parse(world.shared.get(path) ?? 'null')).toMatchObject({ version: 1, database: DATABASE, question: OPEN, manifest: 'root-1' })
    expect(world.writes.includes(path)).toBe(false)
    expect([...world.shared.keys()].every(name => name.endsWith('.json'))).toBe(true)
  })

  test('a band that cannot leave its answer still draws', async ($, on) => {
    const { world, clock } = stage(on)
    world.canWrite = false
    await open($, clock)
    expect(await band($)).toMatch(/First title/)
  })

  test('a poll takes an answer under 30 seconds old though the database moved on, and not an older one', async ($, on) => {
    const { world, clock } = stage(on)
    await open($, clock)
    world.manifest = 'root-3'
    leave(world, 'Left title', clock.now() + MINUTE - 20_000, 'root-2')
    const before = world.bdLists
    await clock.advance(MINUTE)
    expect(await band($)).toMatch(/Left title/)
    expect(world.bdLists).toBe(before)

    world.title = 'Third title'
    await clock.advance(MINUTE)
    expect(await band($)).toMatch(/Third title/)
  })

  test("after this session's own write, an answer from before it is not used", async ($, on) => {
    const { world, clock } = stage(on)
    await open($, clock)
    leave(world, 'Left title', clock.now(), 'root-1')
    Object.assign(world, { manifest: 'root-2', title: 'Second title' })
    await $.tool.call({ tool: 'Bash', tool_use_id: 'call-1', command: 'bd update ex-t1 --title x' })
    await clock.advance(5000)
    expect(await band($)).toMatch(/Second title/)
  })

  test('/wb-status uses no answer from before it ran', async ($, on) => {
    const { world, clock } = stage(on)
    await open($, clock)
    world.title = 'Second title'
    await clock.advance(1000)
    await $.command.run({ command: 'wb-status', args: '' })
    expect(await band($)).toMatch(/Second title/)
  })
})

async function pane($: any) {
  const ui = await $.ui.mount({ plugin: 'wb-status', surface: 'terminal', component: 'Pane', requestId: 'wb-status', props: { title: 'wb status', isFocused: false, bodyColumns: 160, placement: 'inline', scroll: { offset: 0, bodyRows: 60 }, view: {} } })
  const rows = (await ui.findAll({ type: 'Text' })).map((one: { text: string }) => one.text).join('\n')
  await ui.unmount()
  return rows
}

describe('when beads does not answer', () => {
  test('the band keeps its last reading, and the pane says so until beads answers', async ($, on) => {
    const { world, clock } = stage(on)
    await open($, clock)
    Object.assign(world, { isStuck: true, manifest: 'root-2', title: 'Second title' })
    await clock.advance(MINUTE)
    expect(await band($)).toMatch(/First title/)
    expect(await pane($)).toMatch(/Beads did not answer at \d\d:\d\d/)

    world.isStuck = false
    await clock.advance(MINUTE)
    expect(await band($)).toMatch(/Second title/)
    expect(await pane($)).not.toMatch(/did not answer/)
  })

  test('with no reading yet, the pane says beads did not answer, not that there is no plan', async ($, on) => {
    const { world, clock } = stage(on)
    world.isStuck = true
    await open($, clock)
    expect(await pane($)).toMatch(/Beads did not answer/)
    expect(await pane($)).not.toMatch(/No active wb plan/)
  })

  test('the last reading of another plan is not kept once a new one is pinned', async ($, on) => {
    const { world, clock } = stage(on)
    await open($, clock)
    world.isStuck = true
    world.manifest = 'root-2'
    await $.prompt.submit({ text: '/wb:implement docs/plans/2026-02-02-other' })
    await clock.advance(5000)
    expect(await band($)).not.toMatch(/First title/)
  })

  test('a bd that waits 50 seconds for the database is waited for', async ($, on) => {
    const { world, clock } = stage(on)
    world.waitMs = 50_000
    await open($, clock)
    expect(await band($)).toMatch(/First title/)
  })

  test('a first reading uses older answers other sessions left, and the pane says so', async ($, on) => {
    const { world, clock } = stage(on)
    leave(world, 'Left title', clock.now() - 10 * MINUTE, 'root-0')
    world.isStuck = true
    await open($, clock)
    expect(await band($)).toMatch(/Left title/)
    expect(await pane($)).toMatch(/Beads did not answer at \d\d:\d\d/)
    // One question waited for bd; the next did not wait again.
    expect(world.bdLists).toBe(1)

    world.isStuck = false
    await clock.advance(MINUTE)
    expect(await band($)).toMatch(/First title/)
    expect(await pane($)).not.toMatch(/did not answer/)
  })

  test('the band draws without the comments bd did not give, and asks for no more of them', async ($, on) => {
    const { world, clock } = stage(on)
    world.isCommentStuck = true
    await open($, clock)
    expect(await band($)).toMatch(/First title/)
    expect(await pane($)).toMatch(/Beads did not answer/)
    expect(world.commentAsks).toBe(1)
  })
})
