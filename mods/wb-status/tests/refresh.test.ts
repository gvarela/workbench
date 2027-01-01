import { describe, expect, mock, test } from 'claude-code/testing'

// When the band reads beads: only when the Dolt manifest's content moved.
const ROOT = '/repo'
const PLAN = `${ROOT}/docs/plans/2026-01-01-demo`
const DATABASE = `${ROOT}/.beads/embeddeddolt`
const MANIFEST = `${DATABASE}/demo/.dolt/noms/manifest`
const MINUTE = 60 * 1000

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

type World = { manifest: string | null; title: string; commits: string; bdLists: number; questions: string[][]; closed: string[]; bdWheres: number; databasePath: string; onList?: () => void; fails?: boolean }

/** The engine over one pinned plan: bd and git answer from the returned world, which also counts the bd calls. */
function stage(on: any) {
  const world: World = { manifest: 'root-1', title: 'First title', commits: '', bdLists: 0, questions: [], closed: [], bdWheres: 0, databasePath: DATABASE }
  const files: Record<string, () => string | null> = {
    [`${PLAN}/tasks.md`]: () => TASKS_MD,
    [`${PLAN}/design.md`]: () => '## Acceptance Criteria\n\n- **AC-1 It works**\n  - Given a thing\n',
    [MANIFEST]: () => world.manifest,
  }
  const clock = mock.clock(on, { now: Date.UTC(2026, 9, 22, 14, 5) })
  on('session.root', () => ({ value: ROOT }))
  on('session.cwd', () => ({ value: ROOT }))
  on('session.surfaces', () => ({ value: ['terminal'] }))
  on('session.messages', () => ({ value: [] }))
  on('command.register', () => ({ value: undefined }))
  on('session.start', ($: unknown, e: { cwd: string }) => ({ cwd: e.cwd }))
  on('tool.call', { tool: 'Bash' }, () => ({ result: {}, text: '' }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.render', { component: 'AbovePrompt' }, ($: any, e: any) => $.ui.resolve(e).Text({ children: [' '] }))
  on('fs.exists', ($: unknown, e: { path: string }) => ({ value: (files[e.path]?.() ?? null) !== null || Object.keys(files).some(file => file.startsWith(`${e.path}/`)) }))
  on('fs.read', ($: unknown, e: { path: string }) => {
    const text = files[e.path]?.() ?? null
    return text === null ? { deny: 'no such file' } : { value: text }
  })
  on('fs.list', ($: unknown, e: { path: string }) => {
    const names = new Set(Object.keys(files).filter(file => file.startsWith(`${e.path}/`)).map(file => file.slice(e.path.length + 1).split('/')[0]))
    return { value: [...names].map(name => ({ name, kind: `${e.path}/${name}` in files ? 'file' : 'dir', size: 0, mtimeMs: 0, isLink: false })) }
  })
  on('process.run', ($: unknown, e: { argv: readonly string[] }) => {
    const ok = (stdout: string) => ({ value: { exitCode: 0, stdout, stderr: '' } })
    if (e.argv[0] === 'git' && e.argv.includes('log')) return ok(world.commits)
    if (e.argv[0] === 'git') return { value: { exitCode: 128, stdout: '', stderr: '' } }
    if (e.argv[1] === 'where') {
      world.bdWheres += 1
      return ok(JSON.stringify({ database_path: world.databasePath, path: `${ROOT}/.beads` }))
    }
    if (e.argv[1] !== 'list') return ok('[]')
    world.bdLists += 1
    const question = e.argv.slice(e.argv.indexOf('--readonly') + 1)
    world.questions.push(question)
    if (world.fails) return { value: { exitCode: 1, stdout: '', stderr: 'locked' } }
    const all = [
      { id: 'ex-epic', title: 'Epic', issue_type: 'epic' },
      { id: 'ex-m1', title: 'Phase 1 Milestone' },
      { id: 'ex-t1', title: world.title, parent: 'ex-epic' },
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
