# Workbench (wb)

A Claude Code plugin for structured software development workflows: project planning, research, design, execution, and validation with TDD enforcement and beads integration.

## Overview

A personal workbench of tools and workflows for Claude Code. Streamlines software development through structured planning, research, and persistent task tracking with [beads](https://github.com/steveyegge/beads).

**[Complete Workflow Guide](docs/workbench-workflow-guide.md)** · **[How testing works](docs/how-testing-works.md)** · **[Upgrading from wb 4](docs/upgrading-to-5.md)**

## Quick Start

### Installation

```bash
# Add the marketplace and install the plugin
claude plugin marketplace add gvarela/workbench
claude plugin install wb@gvarela-workbench
```

### Staying on an earlier major version

5.0.0 changes how plans are tested and how phases are checked (see the [5.0.0 migration notes](CHANGELOG.md) and [docs/upgrading-to-5.md](docs/upgrading-to-5.md)). Earlier majors stay installable from maintenance branches, which take critical fixes only:

| Version | Branch | What it is |
| --- | --- | --- |
| 4.0.0 | [`4.x`](https://github.com/gvarela/workbench/tree/4.x) | The last release before testing guidance: no acceptance criteria, outer tests, or checkpoint agents |
| 1.1.0 | [`1.x`](https://github.com/gvarela/workbench/tree/1.x) | The final pre-2.0 release: old `commands/` layout, pre-embedded-Dolt beads |

**Already on 4.0.0 and want to stay there:** do nothing. Updates are pull-based, so you stay on 4.0.0 until you run `claude plugin update wb@gvarela-workbench`. Do not run it.

**Installing 4.0, or pinning an existing install so an update cannot move it:** point the marketplace at the `4.x` branch. Removing the marketplace uninstalls its plugins, so install `wb` again afterwards:

```bash
claude plugin marketplace remove gvarela-workbench   # skip on a fresh install
claude plugin marketplace add gvarela/workbench#4.x
claude plugin install wb@gvarela-workbench
```

The 4.x marketplace offers `wb` only; the `wb-status` and `wb-defects` companions are 5.0 additions. To declare the pin for a whole team, set the marketplace source in settings:

```json
{
  "extraKnownMarketplaces": {
    "gvarela-workbench": {
      "source": { "source": "github", "repo": "gvarela/workbench", "ref": "4.x" }
    }
  }
}
```

For one session without installing, run a checkout of the branch: `git clone -b 4.x https://github.com/gvarela/workbench wb-4x && claude --plugin-dir wb-4x/plugin`.

To move to 5.0 later, remove the marketplace and add it again without `#4.x` (or drop the `ref`), then install `wb` again. For 1.x, use `#1.x` in the same marketplace commands; for `--plugin-dir`, point at the checkout's root, since 1.x predates the `plugin/` folder.

For local development:

```bash
# Clone and test locally (changes take effect immediately)
git clone git@github.com:gvarela/workbench.git
claude --plugin-dir /path/to/workbench/plugin
```

### Updating

To release new commands/skills/agents:

1. Bump `version` in **both** `plugin/.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json` (must match)
2. Commit and push to GitHub
3. Users run from their shell (not a slash command):

   ```bash
   claude plugin update wb@gvarela-workbench
   ```

4. Restart Claude (or `/reload-plugins`) to apply

Note: `/reload-plugins` alone does NOT pull updates — the cache is keyed by version and only `claude plugin update` invalidates it.

Coming from wb 4? Read [Upgrading from wb 4 to wb 5](docs/upgrading-to-5.md): what changes at each stage, what happens to plans in flight, and what to expect in time and cost.

### Planted-defect checks

This is one part of how wb checks tests. [How testing works](docs/how-testing-works.md) covers the whole flow, with diagrams: who writes tests, red commits, what the verifier and the checkpoint check, and what counts as evidence.

`task-verifier`, `test-reviewer`, `test-writer`, and the `/wb:implement_inline` session check that a test can fail by breaking the code in a disposable copy and running only the guarding tests against it. None of them writes your working tree. They take the first route that can run, and report which one ran:

1. **`wb-plant-defect`**, from the optional `wb-defects` plugin, when it is installed and enabled: one call per defect, unattended once allowed.
2. **The repository's own mutation tool**, only when `.claude/wb/testing.md` names a recognized one under Mutation (mutmut, Stryker, PIT, cargo-mutants, mutant, or gremlins) with its exact command: run on the changed files only, with surviving mutants judged against the plan's criteria. It runs the repository's code and build with your privileges, under Claude Code's normal permission prompts; wb recommends no allow rule for it, and never installs or fetches a tool. A wrapper script or shell command is never run.
3. **Not run**: when neither route applies, or you deny a call, the check is reported as not run ("no defect runner: install the wb-defects plugin or configure a recognized mutation tool in .claude/wb/testing.md"), and the agent judges the test by reading it.

To install the runner:

```bash
claude plugin install wb-defects@gvarela-workbench
```

Then allow it in `~/.claude/settings.json` (project allow rules apply only once the workspace is trusted):

```json
{
  "permissions": {
    "allow": [
      "Bash(wb-plant-defect *)"
    ]
  }
}
```

The test command it runs comes only from the `test command` line under `## Defect sandbox` in `.claude/wb/testing.md`, which `/wb:testing-profile` drafts and you confirm, and it runs without a shell. Allowing the wb-defects runner means trusting everything in the repository as code you'd run — its tests and its .claude/wb/testing.md profile — just as allowing its test runner does. As defence in depth it rejects known shells, inline-code flags, and launchers that reach beyond the repository (containers, remote hosts), runs no setup commands, and edits only a copy; a repository script can still run whatever it contains. See [wb-defects/README.md](wb-defects/README.md). The plugin puts a command on the Bash tool's PATH from its `bin/` directory, so it cannot be installed on claude.ai or in Cowork; wb works there without it.

### Unattended runs

In `/wb:implement` or `/wb:implement_inline`, naming `run unattended` in your own message lets the run go on without you until your next message, within the limits the skill states. Nobody is there to approve a permission prompt, so a prompt stalls the run. To let the verifiers post and check their records and the coordinator fingerprint the tree, allow the two helpers in wb's scripts directory (in an installed plugin, `~/.claude/plugins/cache/gvarela-workbench/wb/<version>/scripts/`):

```json
{
  "permissions": {
    "allow": [
      "Bash(<wb scripts dir>/wb-records *)",
      "Bash(<wb scripts dir>/test-integrity *)"
    ]
  }
}
```

`wb-records` only adds and reads `bd comments`; `test-integrity` only reads git. The path changes with each version, so update the rules after `claude plugin update`.

### Using Commands

```bash
# Initialize -> Research -> Design -> Implement -> Validate
/wb:create_project my-feature docs/plans TICKET-123
/wb:create_research docs/plans/2025-01-15-TICKET-123-my-feature
/wb:create_mockup docs/plans/... "UI component"  # Optional for UI
/wb:explore_design docs/plans/...  # Optional for big architecture decisions
/wb:create_design docs/plans/...
/wb:create_tasks docs/plans/...
/wb:implement docs/plans/...
/wb:validate_phase docs/plans/... all  # Also runs automatically at the last checkpoint
```

**Skills** (auto-activated): `project-structure`, `doc-adherence`, `tdd-discipline`, `verification-before-completion`, `status-sync`. `mockup-iteration` and `review-prep` run when you or the model invoke them.

Auto-activation depends on the model electing these skills, which in practice happens rarely inside workflow-command sessions. During coordinated execution the discipline is guaranteed structurally instead: task-workers preload `tdd-discipline` and every task passes through `task-verifier`. The auto-activated skills primarily protect **solo and ad-hoc** changes made outside the workflow commands.

**[Full Commands Reference](docs/commands-reference.md)** · **[How testing works](docs/how-testing-works.md)**

## Status Band (optional `wb-status` mod)

`wb-status` is a separate, optional plugin in the same marketplace. It draws a two-line band above the prompt that shows where your plan stands and whether anything needs you, so you do not have to run `/wb:help` or `bd` to find out. It is a prototype built on Claude Code's [mods API](https://code.claude.com/docs/en/plugins/mods/overview), which is early access, so it can change between Claude Code releases.

### Install

```bash
# Once the marketplace is added (see Installation above)
claude plugin install wb-status@gvarela-workbench
```

Then restart Claude Code, or run `/reload-plugins` in a running session. To try it for one session from a checkout instead: `claude --plugin-dir ./mods/wb-status`.

It is read-only: it never writes to your repository or to beads, and never approves or denies a tool call. Install it at user scope (the default) so it shows in every repository; a project- or local-scope install shows only in that one.

The marketplace's other optional companion is `wb-defects`, the planted-defect runner (see [Planted-defect checks](#planted-defect-checks)).

### What it shows

**While a phase runs**: the plan, the phase, task progress, and the task in flight; on the second line, whether anything needs you, how many acceptance criteria have their red-first commit, and the task verifier's verdicts.

![Status band while a phase runs](docs/images/band-implement.png)

**When a phase reaches its checkpoint**: the band says the checkpoint is waiting for you.

![Status band at a phase checkpoint](docs/images/band-checkpoint.png)

**While planning** (project, research, design, tasks): the stage chain, with done, current, and not-started stages, and the current stage's signals, such as a design waiting for your approval.

![Status band during design](docs/images/band-planning.png)

**When the plan is done but not validated**: it reminds you to run `/wb:validate_phase <plan-dir> all`. Once validation has written its verdicts into the plan's README, the reminder goes away, and a failed verdict shows as a warning instead. Open questions the plan handed off show as dim follow-ups, not warnings.

![Status band on a finished plan that has not been validated](docs/images/band-validate.png)

**The `/wb-status` pane** has the detail behind the band: which plan it picked and why, the planning stages and their files, what needs your decision, what the phase delivered per acceptance criterion, test integrity, follow-ups, and the validation verdicts.

![The /wb-status pane](docs/images/pane.png)

The images are rendered from the mod's own band and pane code with a demo plan.

### Which plan, and choosing one

The band follows the plan your latest `/wb:*` command named, including plans that live in a git worktree. Without one, it shows a plan only when the session's branch or worktree is named for it (or is the branch the plan records; the repository's main branch never counts), choosing among those by recent beads activity and marking the plan `(guessed)`; a session doing unplanned work shows no plan. `/wb-status <plan-dir>` pins a plan by hand, and `/wb-status auto` goes back to guessing.

### Reading log (off by default)

To compare what the band showed with the session transcript, turn on the reading log: run `/config` and set `wb-status.log` to true, or add this to `~/.claude/settings.json`:

```json
{"pluginConfigs":{"wb-status@gvarela-workbench":{"options":{"log":true}}}}
```

Logs go to `~/.claude/wb-status/logs/<session id>.jsonl`, capped at about 1 MiB per session, and logs older than 14 days are removed.

Full details, including the status-line fallback for VS Code and known limits: [mods/wb-status/README.md](mods/wb-status/README.md).

## What's Inside

### Commands (`/wb:*`)

Slash commands for project documentation and task management:

- **`/wb:create_project`** - Initialize structured documentation with rich metadata
- **`/wb:create_research`** - Document codebase using parallel research agents
- **`/wb:create_mockup`** - Research UI patterns and create HTML mockups with visual validation
- **`/wb:explore_design`** - Explore architecture directions and record the decision (optional)
- **`/wb:create_design`** - Create architectural design decisions (WHAT and WHY)
- **`/wb:create_tasks`** - Transform design into phased execution plan (HOW)
- **`/wb:implement`** - Implement the plan with coordinated worker agents (the default execution path); each outer test is committed as `red(AC-n)` first, and each phase checkpoint adds a test review
- **`/wb:implement_inline`** - Implement the plan inline in this session with TDD, with the same outer tests and checkpoint test review
- **`/wb:validate_phase`** - Check one phase, or the whole plan with `all`, against design.md and the README's Intent: deviations, earlier phases' tests, a test review, and a verdict per success statement. Each checkpoint already runs these checks; use it after fixes, after merging other work, or on an older plan
- **`/wb:validate_project`** - Repair tool, not a stage: check a plan's documents (files, frontmatter, beads ids, status) when they look inconsistent
- **`/wb:create_handoff`** - Create session handoff for work continuity
- **`/wb:resume_handoff`** - Resume from handoff document
- **`/wb:update_status`** - Intelligently sync status across all documentation files
- **`/wb:test-audit`** - Audit an existing test suite cold, with no plan, and report proposed Remove, Rewrite, and Consolidate verdicts (outside the stage chain)
- **`/wb:review_diff`** - Review a branch cold before its pull request, for what no acceptance criterion names; a dynamic workflow of about nine agents that edits nothing (outside the stage chain)
- **`/wb:testing-profile`** - Draft `.claude/wb/testing.md`, the repository's testing conventions and team choices, after you confirm (outside the stage chain)
- **`/wb:help`** - Quick reference for all commands

### Agents

Specialized agents for codebase analysis:

- **`codebase-locator`** - Find specific components and files
- **`codebase-analyzer`** - Analyze implementation details with file:line references
- **`pattern-finder`** - Find similar patterns and implementations
- **`research-validator`** - Check a research document's paths, snippets, and claims against the code
- **`task-worker`** - Implement exactly one beads task with TDD under `/wb:implement`; never edits tests, apart from the support code a harness task delivers
- **`task-verifier`** - Verify task completion against requirements; runs `test-integrity` first and plants defects (with `wb-plant-defect` when installed) to check that changed tests can fail, listing them in a defect ledger
- **`phase-verifier`** - At each phase checkpoint, compare the phase's tasks with its diff (planned changes missing, changes nobody planned), list earlier phases' tests the phase changed, and report progress on each Intent success statement; edits nothing
- **`prover`** - At each phase checkpoint, run the product at each acceptance criterion's boundary and report each criterion and manual check as proven, disproven, or could not prove, with the commands and output; edits nothing
- **`judge`** - Before a run stops to ask you something, read the evidence and decide what the stop is: a record to repair, a call about tests it may settle within stated limits, a finding to re-check, or a question for you, written as what would go wrong in the product; never clears a failure; edits nothing
- **`test-writer`** - Write the tests for a task (an outer acceptance test per criterion, the task's own tests before its worker runs, or a test a worker asks for), with proof that any new harness works, and nothing else
- **`test-reviewer`** - Review a phase's tests against the `test-quality` rubric at each checkpoint, planting defects only where no verifier's ledger covers the test; proposes findings, edits nothing
- **`test-auditor`** - Audit one area of an existing suite cold, for `/wb:test-audit`; edits nothing
- **`diff-reviewer`** - Read a branch's change without its plan, to find one kind of defect or to try to refute a claimed one, for `/wb:review_diff`; edits nothing

### Skills (auto-activated)

Background capabilities that Claude automatically invokes:

- **`project-structure`** - Enforces document separation (research.md, design.md, tasks.md)
- **`doc-adherence`** - Requires claims about a plan document to come from a read of that file in the current context
- **`tdd-discipline`** - Enforces RED-GREEN-REFACTOR cycle before writing production code, with a named list of exceptions
- **`test-quality`** - The shared rubric for whether a test can fail and is worth keeping; preloaded by the testing agents
- **`verification-before-completion`** - Requires running verification before claiming work is done
- **`status-sync`** - Monitors for status drift and reminds to sync

Invoked by you (or by the model when you ask for it):

- **`mockup-iteration`** - Iterate on UI mockups with KEEP/REMOVE/CHANGE tracking
- **`review-prep`** - Interactive code review walkthrough using tmux and nvim

### Hooks

- **SessionStart** - `wb-prime.sh`: orientation on startup, resume, clear, and fork (stage chain, plan layout, the beads sanity check, active plans); recovery text on compact. Override with `.claude/wb/PRIME.md`; print the default with `hooks/wb-prime.sh --export`
- **PreCompact** - `wb-prime.sh` is also registered here, but PreCompact output never reaches the model or the summary; the recovery text arrives through SessionStart's `compact` source
- **SessionEnd** - Reminds to `bd dolt push` only when a Dolt remote is configured (silent otherwise)
- **PostToolUse** - Lints markdown files after Write/Edit operations

## Plugin Structure

```
workbench/
├── .claude-plugin/     # Marketplace manifest (source: ./plugin)
├── plugin/             # The shipped runtime — the only thing installs cache
│   ├── .claude-plugin/plugin.json
│   ├── skills/<name>/SKILL.md   # /wb:* workflow commands + background capabilities
│   ├── agents/         # Specialized subagents
│   ├── hooks/          # Event handlers
│   ├── scripts/        # Utility scripts (lint, test-integrity)
│   └── docs/reference/ # Runtime-referenced shared docs
├── tests/              # Tests for the shipped scripts (not shipped)
├── mods/wb-status/     # Optional status band plugin
├── wb-defects/         # Optional planted-defect runner plugin
└── docs/               # Maintainer guides + project plans (not shipped)
```

## Beads Integration

Requires [beads](https://github.com/steveyegge/beads) 1.1.0 or later for persistent task tracking (the supported version, the bd contract the plugin relies on, and the upgrade protocol are in [docs/beads-guide.md](docs/beads-guide.md)):

```bash
bd init --stealth   # any repository with collaborators who do not use beads (writes the shared .git/info/exclude)
bd init             # only a repository you own outright; .beads/ is still excluded, never committed
```

Commands create and track beads issues for phases, tasks, and UI questions. The local Dolt database is the source of truth; a Dolt remote or `bd backup` carries it across machines. Setup rule, persistence tiers, worktrees, the session-start sanity check, and hygiene: `plugin/docs/reference/beads-mode.md`.

## Core Philosophy

- **Document, Don't Judge**: Research describes what EXISTS, not what should change
- **Explicit Barriers**: Synchronization points prevent rushing ahead
- **Dual Verification**: Automated (tests, CI) + Manual (UX, edge cases)
- **Zero Scope Creep**: Tasks only from plans - no ad-hoc additions

## Development

### Linting

```bash
./plugin/scripts/lint           # Lint changed files
./plugin/scripts/lint --fix     # Auto-fix issues
./plugin/scripts/lint --all     # Lint all markdown files
```

### Testing Changes

```bash
# Run with local plugin (point at the plugin/ subdirectory)
claude --plugin-dir /path/to/this/repo/plugin

# Reload after changes (inside Claude Code)
/reload-plugins
```

### Trying an Unreleased Branch in Real Projects

`--plugin-dir` covers one session. To run a branch in every session, in other repositories, and as an installed plugin (which `--plugin-dir` does not exercise), point the local marketplace at a pinned snapshot worktree of the branch. A snapshot keeps in-progress edits in your working copy out of the sessions that are testing it.

```bash
# 1. Create a snapshot worktree pinned to a commit on the branch
git -C /path/to/workbench worktree add --detach /path/to/wb-snapshot <commit>

# 2. Point the marketplace at the snapshot and reinstall the plugin
claude plugin marketplace remove gvarela-workbench
claude plugin marketplace add /path/to/wb-snapshot
claude plugin install wb@gvarela-workbench
claude plugin list          # wb@gvarela-workbench should read from /path/to/wb-snapshot/plugin
```

Restart Claude (or `/reload-plugins`) in open sessions. Every new session now uses the snapshot.

To move the snapshot to a newer commit, do it between sessions:

```bash
git -C /path/to/wb-snapshot checkout --detach <newer-commit>
claude plugin marketplace update gvarela-workbench
```

To go back to the released plugin, re-add the original source and reinstall:

```bash
claude plugin marketplace remove gvarela-workbench
claude plugin marketplace add gvarela/workbench      # or your local clone's path
claude plugin install wb@gvarela-workbench
git -C /path/to/workbench worktree remove /path/to/wb-snapshot
```

Removing the marketplace also removes the plugin's saved options.

## License

MIT
