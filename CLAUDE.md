# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

This is a Claude Code plugin (`wb`) providing structured software development workflows: project planning, research, design, execution, and validation with TDD enforcement and beads integration.

## Repository Structure (Plugin Layout)

- `.claude-plugin/` - Marketplace manifest (plugin manifest lives in `plugin/.claude-plugin/`)
- `plugin/` - The shipped runtime: everything below is what installers receive
- `plugin/skills/` - All skills (`skills/<name>/SKILL.md`): workflow commands (`/wb:*`, invocable by the user or by the model from a prose request — descriptions are written as trigger text) and auto-activated background capabilities (`user-invocable: false`, e.g. `doc-adherence`)
- `plugin/agents/` - Specialized subagent definitions: research (`codebase-locator`, `codebase-analyzer`, `pattern-finder`, `research-validator`), execution (`task-worker`, `task-verifier`, `phase-verifier`, `prover`, `judge`), and testing (`test-writer`, `test-reviewer`, `test-auditor`)
- `plugin/workflows/` - Dynamic workflow scripts (`/wb:<meta.name>`): `review_diff.js`, the cold review of a branch before its pull request. A script decides who runs and when; it has no file or shell access, so agents do the reading
- `plugin/hooks/` - Event handlers: `wb-prime.sh` (SessionStart on every trigger: orientation on a fresh start, recovery text on compact; also registered on PreCompact, whose output the model never sees; `.claude/wb/PRIME.md` overrides the orientation, `--export` prints the default), `beads-drift-check.sh` (SessionEnd: reminds to `bd dolt push` only when a Dolt remote is configured), `lint-hook` (PostToolUse)
- `plugin/scripts/` - Utility scripts (lint, lint-hook, test-integrity, which `task-verifier`, `test-reviewer`, and `phase-verifier` run for deterministic test-change evidence)
- `plugin/docs/reference/` - Runtime-referenced shared docs (skills link to these)
- `docs/` - Maintainer documentation, guides, and project plans (never shipped to installs)
- `tests/` - Tests for the shipped scripts and workflows (`tests/test-integrity/run.sh`, `node tests/review-diff/run.mjs`; never shipped to installs)
- `wb-defects/` - Opt-in companion plugin in the same marketplace: `bin/wb-plant-defect`, the planted-defect runner, on the Bash tool's PATH while enabled (tests at `wb-defects/tests/run.sh`). wb never requires it: the defect-check routes in `plugin/docs/reference/non-interactive-shell.md` fall back to the mutation tool the testing profile describes, then Not Run
- `.claude/` - Local development configuration

## Development Tools

### Markdown Linting

```bash
# Lint changed markdown files
./plugin/scripts/lint

# Auto-fix markdown issues
./plugin/scripts/lint --fix

# Lint specific files
./plugin/scripts/lint file1.md file2.md

# Lint all markdown files
./plugin/scripts/lint --all
```

**Automatic Linting**: PostToolUse hooks automatically lint markdown files after Write/Edit operations.

### Configuration

**Markdown Lint Rules** (`.markdownlintrc`):

- Line length checking disabled (MD013)
- Inline HTML allowed (MD033)
- Emphasis as heading allowed (MD036)
- Duplicate headings allowed under different parents (MD024 `siblings_only`), so each CHANGELOG version can repeat Added, Changed, and the rest
- Fenced code blocks without language allowed (MD040)

### Claude Code Reference

For how skills, subagents, hooks, and plugin manifests work, read the official docs at <https://code.claude.com/docs> (or ask the `claude-code-guide` agent, which fetches them) instead of relying on memory: fields and semantics change between Claude Code releases. Check the plugin against the installed version with `claude plugin validate ./plugin`, `claude plugin details wb@gvarela-workbench` (context cost), and `claude plugin eval`.

### Testing the Plugin

```bash
# Test locally (NOTE: point at the plugin/ subdirectory, not the repo root)
claude --plugin-dir /path/to/this/repo/plugin

# Reload after changes
/reload-plugins
```

### Releasing New Commands/Skills/Agents

**CRITICAL**: When the plugin is installed via marketplace (not `--plugin-dir`), the plugin system caches files at `~/.claude/plugins/cache/<marketplace>/<plugin>/<version>/`. The cache is keyed by version — adding new files will NOT show up until the version bumps AND the user runs an update.

When adding new commands, skills, or agents:

1. Bump `version` in `plugin/.claude-plugin/plugin.json` (e.g., 1.0.0 → 1.1.0 for features, 1.0.0 → 1.0.1 for fixes)
2. Bump matching `version` in `.claude-plugin/marketplace.json` (must match plugin.json)
3. Commit and push
4. Users run `claude plugin update wb@gvarela-workbench` from the **shell** (not a slash command — it's a CLI command, run with `!` prefix or in a separate terminal)
5. After update, restart Claude (or `/reload-plugins`) to apply

**What does NOT work alone**:

- `/reload-plugins` — only re-reads the existing cache, doesn't pull updates
- Pushing to git — the marketplace clone at `~/.claude/plugins/marketplaces/<name>/` doesn't auto-pull
- Bumping version without `claude plugin update` — the cache stays at the old version

For local dev (`--plugin-dir` install), changes take effect immediately without a version bump — `--plugin-dir` always serves the working tree and shadows the installed plugin even at an equal version. **Gotcha**: a session started *without* `--plugin-dir` serves the installed (cached) version; working-tree changes are invisible to it, including to its `/reload-skills`.

## Command Workflow

The commands follow a strict sequential workflow:

```
/wb:create_project → /wb:create_research → [/wb:explore_design (optional)] → /wb:create_design → /wb:create_tasks → /wb:implement → [/wb:validate_phase (optional)]
(/wb:implement_inline runs the same plan inline in this session; each checkpoint verifies its phase, and the final one writes the Intent verdicts)
```

For multi-session work:

```
[Session 1] → /wb:create_handoff → [Session 2] → /wb:resume_handoff → [Continue work]
```

Each command builds upon the previous one's output, creating structured documentation in timestamped directories under `docs/plans/`.

`/wb:test-audit` (audit an existing suite cold, with no plan), `/wb:review_diff` (a workflow: review a branch cold before its pull request), `/wb:testing-profile` (draft `.claude/wb/testing.md`), and `/wb:validate_project` (a repair tool for plan documents that look inconsistent) sit outside the stage chain.

## Workflow Philosophy

The workflow separates three distinct concerns:

1. **Research** (`research.md`) - Document what EXISTS (facts only, no recommendations)
2. **Design** (`design.md`) - Document WHAT to build and WHY (architectural decisions)
3. **Execution** (`tasks.md`) - Document HOW to build it (phased implementation plan)

Testing follows the same split. Research records the repository's Testing Conventions as facts. Design records acceptance criteria and a harness decision per boundary. Execution writes one outer test step per criterion; `/wb:implement` and `/wb:implement_inline` commit each outer test as `red(AC-n)` before its code, with the red/green evidence kept in beads (a plan with no acceptance criteria predates 5.0.0 and has no outer tests). In both modes `wb:test-writer` writes every test, and neither `task-worker` nor the inline session edits tests, except the support code a harness task delivers, which the implementer writes and declares. Under `/wb:implement`, `task-verifier` fails any test change that neither a test-writer report nor a harness task's declared support files cover; `/wb:implement_inline` has no per-task verifier, so its checkpoint review checks that across the phase. The shared rubric is the `test-quality` skill. At each phase checkpoint `wb:test-reviewer` reviews the phase's tests; deterministic failures in tests the phase changed block the checkpoint until the user acknowledges each by name. In parallel, `wb:phase-verifier` checks the phase against its tasks (planned changes missing, changes no task covers, earlier phases' tests changed again, progress toward each Intent statement); each unexplained deviation holds the checkpoint until the user answers it by name, and the final checkpoint writes the Intent verdicts to the README. Also in parallel, `wb:prover` runs the product at each criterion's boundary and reports each criterion and manual check as proven, disproven, or could not prove; a disproven one holds the checkpoint, and the user is asked to check by hand only what it could not prove. `/wb:validate_phase` runs the same agents on demand, for one phase or all.

## Core Command Philosophy

### Critical Principles

1. **Document, Don't Judge**: Research describes what EXISTS, not what should be changed
2. **Explicit Barriers**: Commands implement synchronization points (⛔ BARRIER) to ensure complete context
3. **File Reading Protocol**: read plan documents and the files you rely on in full before analysis; if Read returns a partial view of a large file, page through the rest with offset/limit rather than acting on the first page
4. **Dual Verification**: Separate automated checks from manual verification
5. **Zero Scope Creep**: Tasks only come from plans, no additions
6. **Beads Required**: These commands require beads 1.1.0 or later for ALL task tracking (`bd init --stealth` in any repository with collaborators who do not use beads; see `plugin/docs/reference/beads-mode.md`)
   - Use beads for phases AND granular tasks
   - Do NOT use TaskCreate, TaskUpdate, TodoWrite, or markdown checkboxes for tracking
   - Markdown files document the PLAN, beads tracks the STATUS

### Beads Error Handling

If any `bd` command fails:

1. **Diagnose**: Run `bd info`, `bd context` (which database is open), and `bd stale` / `bd orphans`; run `bd doctor` only where it is supported (a Dolt server; in the default embedded mode it prints a not-supported note)
2. **Report**: Tell the user the specific error and suggest fixes
3. **Fix**: Common fixes:
   - "beads not initialized" → `bd init --stealth`
   - "issue not found" → `bd list` to find correct ID
   - "database locked" → wait and retry
   - zero issues or an unexpected database name from `bd context` → check `.beads/metadata.json` (the Wrong database case in `plugin/docs/reference/beads-not-initialized.md`)
4. **Retry**: After fixing, re-run the failed command

### Task Tracking Philosophy

**Beads for STATUS, Markdown for PLAN**:

- **Beads issues** (`bd create`, `bd update`, `bd close`): Track live status of ALL work
- **Markdown files** (tasks.md, research.md, design.md): Document the PLAN and rationale

### Command Structure Patterns

When modifying commands, maintain these patterns:

```markdown
⛔ BARRIER 1: full context read — analysis on partial context produces placeholders
⛔ BARRIER 2: every spawned agent has returned (subagents run in the background, so wait for a completion notification from each one) — synthesis on a partial set misses what the missing report would have changed
⛔ BARRIER 3: no placeholder values — a placeholder that ships becomes a task nobody can execute
⛔ CHECKPOINT: human verification between phases — the next phase builds on what a human has accepted
```

### Frontmatter Standards

All generated documentation files use consistent YAML frontmatter:

- Basic: `project`, `ticket`, `created`, `status`, `last_updated`
- Git metadata: `git_commit`, `git_branch`, `repository`
- User tracking: `researcher`, `planner`, `assignee`
- Progress: `current_phase`, `total_tasks`, `completed_tasks`
- Progress fields are written only by `/wb:update_status` (sole writer); other skills and checkpoints defer to it.
- Any change that adds, removes, or alters a bd command in a shipped file (under `plugin/`) updates the contract inventory in [docs/beads-guide.md](docs/beads-guide.md), including its verified-on column.
- Any change to a workflow stage's existence, name, scope, or intake updates help's Command Workflow chain, its "What each stage needs from you" table, and its Command Details, wb-prime's orientation (stage chain and the six-line summary), and that stage's "This stage needs from you" line, in the same commit. RELEASING.md's pre-bump verification greps for drift.

## Agent Spawning with Model Selection

Commands support model hints when spawning agents; a per-spawn `model` overrides the agent's frontmatter, so keep the two in agreement. The aliases mean the current models only on the Anthropic API (on Bedrock and Google Cloud `sonnet` resolves to Sonnet 4.5; see Claude Code's model-config docs). Pay for judgment, not throughput:

- `haiku`: File searches and other mechanical tasks (`codebase-locator`); judgment-bearing search such as picking representative patterns goes to Sonnet at `low` effort (`pattern-finder`). The `haiku` alias resolves to Haiku 5.5 on the Anthropic API, which supports every effort level (Haiku 4.5, still served on some other providers, does not)
- `sonnet`: Default for analysis AND implementation, including writing tests (`test-writer`). Sonnet 5.5 is $2/$10 per MTok against Opus 5.5's $4/$20 and Fable 5.1's $10/$50; judge cost per completed task, not per token, and measure before moving a stage up or down a tier
- `opus`: Design, architectural or cross-cutting implementation, and the quality gates (`task-verifier`, `phase-verifier`, `prover`, `research-validator`, `test-reviewer`, `test-auditor`): Opus 5.5 is the stronger reviewer (more bugs caught, fewer false alarms) and only about twice Sonnet 5.5's price
- `fable`: Architecture-critical discussion (explore_design), decomposition (create_tasks), escalation after verified failure, and the `judge`, which decides what a would-be stop is and must not share the coordinator's wish to finish

`effort` (`low` → `max`) is a second cost lever, set in an agent's or skill's frontmatter: a spawn can override the model but not the effort, so an agent without `effort:` runs at the session's level (Claude Code defaults Opus 5.5 and Sonnet 5.5 to `medium`). "Sonnet at low effort" usually beats dropping to haiku for judgment-bearing work — quality degrades gracefully instead of falling off a tier. Current frontmatter: `task-worker` `medium` (the documented starting point for well-specified coding, and independent of the coordinator's session effort; raise it if verifier pass rates drop), `test-writer` `medium`, analyzers `medium`, `pattern-finder` `low`, `task-verifier` `medium` (a blind trial on seeded defects caught the same ones as at `high` in a quarter to nearly half less time; put it back if reviews start finding what it should have caught), the other verifiers and reviewers (`phase-verifier`, `research-validator`, `test-reviewer`, `test-auditor`) `high`, `codebase-locator` `low`.

## Working with Commands

When creating or modifying commands:

1. Follow existing command patterns
2. Mark each real synchronization point once (⛔ BARRIER for "do not proceed until X", ⛔ CHECKPOINT for human confirmation) and state the reason in a plain sentence
3. At decision points, say what the decision is about; do not instruct the model how hard to think
4. Maintain the documentarian philosophy for research
5. Separate automated from manual verification
6. Read files fully before processing
7. Spawn independent agents in parallel; synthesize only after every agent's completion notification has arrived (in an interactive session Claude Code runs subagents in the background, so the wait is the skill's instruction, not the harness)

## Best Practices

When creating new prompts or commands:

1. Use clear, unambiguous language
2. Include examples where helpful
3. Document any special requirements or dependencies
4. Test thoroughly before committing
5. Keep prompts focused on a single purpose

## Git Workflow

- Branch from `dev` and open PRs against `dev`. `main` is the install channel and moves only when a release is cut: a `dev` → `main` PR that carries the version bump (see [RELEASING.md](RELEASING.md))
- Commit messages should be descriptive
- Run `./plugin/scripts/lint` before committing markdown files
- Keep the repository organized by category

## Beads Issue Tracking

This repository uses [beads](https://github.com/steveyegge/beads) for task tracking across sessions.

### Quick Reference

```bash
bd ready              # Find available work (no blockers)
bd show <id>          # View issue details
bd update <id> --claim  # Claim work
bd close <id>         # Complete work
# beads state lives in the local Dolt database under .beads/, which is never committed; no remote or backup is configured here
```

### Session Protocol

See the Session Completion section at the end of this file for the full session close protocol. Key points:

1. **Before ending**: run `bd doctor` where it is supported (server mode; in embedded mode it is a no-op in bd 1.1.0, so run `bd stale` and `bd orphans` instead) and act on what it reports; close completed issues with `bd close`
2. **Persist**: one question — `bd config get sync.remote`; a configured remote means `bd dolt push`, otherwise nothing (this repository has none; see `plugin/docs/reference/beads-mode.md`)
3. **Push**: Commit and push the code and docs

### Integration with wb Commands

The workbench commands (`/wb:*`) use beads for phase tracking and run the session-start sanity check from `plugin/docs/reference/beads-mode.md` before reading a plan's issue IDs. See [docs/commands-reference.md](docs/commands-reference.md) for details.

<!-- BEGIN BEADS INTEGRATION v:1 profile:minimal hash:ca08a54f -->
## Beads Issue Tracker

This project uses **bd (beads)** for issue tracking. Run `bd prime` to see full workflow context and commands.

### Quick Reference

```bash
bd ready              # Find available work
bd show <id>          # View issue details
bd update <id> --claim  # Claim work
bd close <id>         # Complete work
```

### Rules

- Use `bd` for ALL task tracking — do NOT use TodoWrite, TaskCreate, or markdown TODO lists
- Run `bd prime` for detailed command reference and session close protocol
- Use `bd remember` for persistent knowledge — do NOT use MEMORY.md files

## Session Completion

**When ending a work session**, you MUST complete ALL steps below. Work is NOT complete until `git push` succeeds.

**MANDATORY WORKFLOW:**

1. **File issues for remaining work** - Create issues for anything that needs follow-up
2. **Run quality gates** (if code changed) - Tests, linters, builds
3. **Update issue status** - Close finished work, update in-progress items
4. **PUSH TO REMOTE** - This is MANDATORY:

   ```bash
   git pull --rebase
   git push
   git status  # MUST show "up to date with origin"
   ```

5. **Clean up** - Clear stashes, prune remote branches
6. **Verify** - All changes committed AND pushed
7. **Hand off** - Provide context for next session

**CRITICAL RULES:**

- Work is NOT complete until `git push` succeeds
- NEVER stop before pushing - that leaves work stranded locally
- NEVER say "ready to push when you are" - YOU must push
- If push fails, resolve and retry until it succeeds
<!-- END BEADS INTEGRATION -->
