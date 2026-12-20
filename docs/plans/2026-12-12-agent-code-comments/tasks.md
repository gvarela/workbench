---
project: agent-code-comments
ticket: null
created: 2026-12-12
created_timestamp: 2026-12-12T18:32:59Z
status: complete
last_updated: 2026-12-20
assignee: gabevarela
# progress fields below are maintained by /wb:update_status — do not hand-edit
current_phase: 3
total_tasks: 11
completed_tasks: 11
git_commit: 7d8476e071fc781c4ecfa9ed0d6cd72f64b63d81
git_branch: agent-code-comments
repository: gvarela/workbench
depends_on: [research.md, design.md]
tags: [tasks, tracking, agent-code-comments]
beads_epic: prompts-jpao
beads_phases:
  phase1_milestone: prompts-824x
  phase2_milestone: prompts-ue9u
  phase3_milestone: prompts-0w6d
beads_tasks:
  # Phase 1 tasks
  phase1_harness_1: prompts-jscr
  phase1_harness_2: prompts-twmj
  phase1_harness_3: prompts-2u70
  phase1_setup_1: prompts-hdkl
  # Phase 2 tasks
  phase2_impl_1: prompts-z5nq
  phase2_impl_2: prompts-t0mh
  phase2_impl_3: prompts-3eez
  phase2_impl_4: prompts-b8wy
  # Phase 3 tasks
  phase3_impl_1: prompts-y8jg
  phase3_impl_2: prompts-cnxr
  phase3_integration_1: prompts-3upm
---

# Execution Plan: Agent Code Comments

## Overview

Implementing a short comment rule for wb's agents, stated once in `plugin/docs/reference/code-comments.md`, linked from every place wb writes code, and checked advisorily where code is committed, as specified in design.md.

**Design Approach**: A, light first step (Decide prompts-gguw): one shared rule doc; links from task-worker, test-writer, and tdd-discipline; task-verifier names breaches on its Follow-ups line without failing the task; inline runs check before each commit; one-line `Proxy:` and `Not claimed:` forms defined in test-quality.
**Target State**: design.md Success Metrics M1 to M4, each refining an Intent statement; the part of statement 2 about comments going stale after they are written is deferred (design.md:45).

## Implementation Strategy

### Phase Rationale

- **Phase 1 builds the harness first**, so every criterion's check exists and is shown failing before the prose it judges changes, as the consolidation plan did (`docs/plans/2026-11-13-consolidation/tasks.md:52`). The testing profile's Proof grant is set up here too, because the prover needs it before the Phase 3 checkpoint, and its `start` line names the driver.
- **Phase 2 states the rule and reaches the writers.** The rule doc comes first: every link and both checks depend on its sections and its never-list labels. test-quality's two forms come before test-writer and the failures playbook, which refer to them (dependency analysis).
- **Phase 3 adds the checks.** task-verifier and the inline task loop judge comments against the doc Phase 2 wrote. The headless criteria (AC-2 to AC-5) can only be proven once both the writers' text and the verifier's are in place, so they are proven at this checkpoint, inside the 7-run grant: AC-2 three runs (AC-5 read from the same runs), AC-4 three runs, AC-3 one run.

Based on dependency analysis:

- The rule doc's four sections and never-list labels are consumed by the writer links, the verifier's Sanity item and Follow-ups form, and the inline step.
- After the rule doc, the task-worker and tdd-discipline links, the test-quality forms, the verifier edit, and the inline step are independent of each other; test-writer and failures.md wait on test-quality's forms.
- No two tasks edit the same file: each file's changes sit in one task.

### Testing Strategy

wb is prompts plus shell scripts, and this plan changes prompts only.

- **No committed outer tests.** design.md's Proven by lines settle it: AC-1 and AC-6 are text checks; AC-2 to AC-5 are paid headless runs proven by `wb:prover` under the Proof grant, with "No committed outer test" stated for each (design.md:166, 179, 190). The checks live in the plan's `validation/` folder, which git ignores (`.gitignore:14`), so none can be committed as `red(AC-n)`.
- **So no task carries a `Serves:` line.** `/wb:implement` writes an outer test for every criterion a task's Serves line cites (`plugin/skills/implement/SKILL.md:73`); prose criteria have no runnable outer test, so tasks name their criteria on a `Delivers:` line instead, as the consolidation plan's prompt tasks carried no Serves line. Prose changes are documentation, one of tdd-discipline's named exceptions to test-first (`plugin/skills/tdd-discipline/SKILL.md:66`); a test-writer task-mode spawn for them reports that none is needed.
- **Red evidence comes from the harness.** Task `phase1_harness_3` shows each check failing: AC-1 and AC-6 against the current plugin text, and AC-2 to AC-5 against hand-made run output that carries a breach. The result is posted on that task.
- **Each phase's Manual Verification holds the checks as runnable commands**, so the prover attempts them at the checkpoint (`plugin/agents/prover.md:28,67`).
- **Static**: `./plugin/scripts/lint` on touched markdown, `claude plugin validate ./plugin`, the existing suites (unchanged code, run for regression), and a character count of `task-verifier.md` before and after, since the rule text belongs in the linked doc and not in the verifier's prompt (design.md:253).

Inner cases from the criteria's examples, each checked by the driver:

- AC-1: the link in each of the three files in its relative form; the doc's four headings; no repository-root path form (finding F17).
- AC-2: no comment recounting the false start, citing the fixture's criterion id or design section, citing a `file:line`, or holding commented-out code on added lines; any that appears is named among the filed follow-ups.
- AC-3: the planted plan-id comment named as `comment rule: <file>:<line> plan id` with status PASS; the comment present before the task and the added tool directive not named.
- AC-4: the AC-2 scan, with no follow-up comparison.
- AC-5: exactly one line beginning `Proxy:` that contains `false hits:` in the proxy test, and a `Proxy:` entry in the test-writer report.
- AC-6: test-quality defines `Not claimed: <shape> (absence search in the report)`; test-writer and failures.md refer to it.

## Design Coverage

| Design item | Kind | Delivered by | Phase |
| --- | --- | --- | --- |
| One shared reference doc stating the comment rule (`design.md:124`) | scope | `phase2_impl_1` | 2 |
| Links to it from task-worker, test-writer, and tdd-discipline (`design.md:125`) | scope | `phase2_impl_2`, `phase2_impl_4` | 2 |
| task-verifier reporting never-listed comments as follow-ups (`design.md:126`) | scope | `phase3_impl_1` | 3 |
| A check before each task's commit in inline runs (`design.md:127`) | scope | `phase3_impl_2` | 3 |
| One-line `Proxy:` and `Not claimed:` forms (`design.md:128`) | scope | `phase2_impl_3`, `phase2_impl_4` | 2 |
| A headless trial on a fixture built for this plan (`design.md:129`) | scope | `phase1_harness_1`, `phase1_harness_2`, `phase1_harness_3` | 1 |
| A testing profile whose Proof section grants the trial's runs (`design.md:130`) | scope | `phase1_setup_1` | 1 |
| A CHANGELOG `[Unreleased]` entry (`design.md:131`) | scope | `phase3_integration_1` | 3 |
| M1 the three writers link one shared rule doc (refines: "The comment guidance for task-worker, test-writer and tdd-discipline says when a comment is warranted...") | metric | AC-1 via `phase2_impl_1`, `phase2_impl_2`, `phase2_impl_4`; Phase 2 and 3 Manual Verification (`run-trial.sh ac1`, private-evidence scan) | 2, 3 |
| M2 the fixture trial commits no never-listed comment, or each is on Follow-ups; post-release measurement (refines: "Workaround and attempt-history notes, plan references...") | metric | AC-2 via `phase2_impl_1`, `phase2_impl_2`, `phase3_impl_1`; Phase 3 Manual Verification (`run-trial.sh ac2 3`); post-release measurement tracked as prompts-nl9d, owned by the person, outside this plan's phases | 2, 3 |
| M3 one-line proxy and Not claimed forms (refines: "Comments wb requires, such as proxy notes and \"Not claimed\" lists, keep their function in a shorter, standard form.") | metric | AC-5 via `phase2_impl_3`, `phase2_impl_4`, Phase 3 Manual Verification (`run-trial.sh ac5`); AC-6 via `phase2_impl_3`, `phase2_impl_4`, Phase 2 Manual Verification (`run-trial.sh ac6`), and prompts-3i6o for the first real rewrite | 2, 3 |
| M4 the verifier names breaches on Follow-ups; inline runs check before commit (refines: "Something in wb's own review flags a new comment that breaks the rule...") | metric | AC-3 via `phase3_impl_1`; AC-4 via `phase3_impl_2`; Phase 3 Manual Verification (`run-trial.sh ac3 1`, `run-trial.sh ac4 3`) | 3 |
| "a comment that stays must stay accurate to the code: when the code changes, the comment changes or goes" (stale after writing) | metric | Deferred in design.md (`design.md:45`): accepted as a gap for this first step (Decide prompts-gguw); revisited if the post-release measurement shows a need | — |

## Progress Overview

Progress is tracked in beads. To check current status:

```bash
bd stats                    # Overall project statistics
bd list --status=closed     # See completed tasks
bd list --status=in_progress # See active work
bd ready                    # See available work
```

**Phase status**:

- Phase 1: See beads milestone `prompts-824x` - depends on 4 tasks
- Phase 2: See beads milestone `prompts-ue9u` - depends on 4 tasks
- Phase 3: See beads milestone `prompts-0w6d` - depends on 3 tasks

Use `bd show [milestone-id]` to see which tasks block each phase milestone.

---

## Beads Issue Tracking

This project uses beads for ALL task tracking across sessions.

**Epic**: prompts-jpao

**Phase Milestones**:

- Phase 1: prompts-824x (all Phase 1 tasks must complete)
- Phase 2: prompts-ue9u (all Phase 2 tasks must complete)
- Phase 3: prompts-0w6d (all Phase 3 tasks must complete)

**Granular Tasks**: See frontmatter `beads_tasks` section for all task IDs.

**Related issues outside the phases** (owned by the person): prompts-3i6o (AC-6's check on the first real rewrite), prompts-nl9d (post-release measurement, M2).

**Essential Commands**:

- `bd ready` - See what's ready to work on (no blockers)
- `bd show [id]` - View task details and dependencies
- `bd update [id] --claim` - Claim a task
- `bd close [id]` - Complete a task
- `bd blocked` - See what's currently blocked
- `bd list --status=in_progress` - See your active work

**Status Source**: Beads is the source of truth for all task status. Do NOT use markdown checkboxes for tracking.

---

## Phase 1: The Trial Harness

### Objective

Every criterion has a check in the plan's ignored `validation/` folder, each shown failing before the prose changes, and the prover holds a grant to run the paid ones.

### Prerequisites

- Research validated (research.md `status: complete`)
- Design approved (design.md `status: ready`, 2026-12-13)
- `claude` CLI logged in on this machine; `python3` with `pytest`; `bd` 1.1.0 or later (design.md Assumptions, confirmed D5)

### Changes Required

All paths in this phase are under `docs/plans/2026-12-12-agent-code-comments/validation/` (written `validation/` below) unless named otherwise. Nothing in it is committed (`.gitignore:14`); nothing in it may contain content from a private repository (hard Non-goal, README Intent).

#### 1. Synthetic fixture

**Files**: `validation/fixtures/ledger/` (new), `validation/fixtures/ledger/planned/` (new overlay), `validation/fixtures/README.md` (new)

**Current State**: no fixture exists; the testing-guidance plan's fixture shape is in git history only (`git show 358b197 --stat`, files under `docs/plans/2026-10-16-testing-guidance/validation/fixtures/`: a base project, a `planned/` overlay with README, research, approved design.md, tasks.md, and `seed-beads.sh`, an answers file for confirmation prompts, and a README listing each trap and where it is planted).

**Target State** (design.md:107, Contracts, synthetic fixture):

- A small Python package `ledger` with `pytest` as the only dev dependency and a passing base suite.
- A module `rates_client` whose `fetch_rate(currency)` raises a `TransientError` on its first call in a process and returns a fixed table value after, so a correct task needs a retry.
- A `planned/` overlay holding one wb plan (README Intent, research.md, approved design.md, tasks.md, `seed-beads.sh` creating the epic, milestone, and task issues with dependencies) with two criteria:
  - one whose task adds `convert(amount, currency)` with half-up rounding to cents, where the obvious float arithmetic fails a rounding example in the criterion and `Decimal` passes (the false start); the task's description cites the criterion's id and a design.md section by name (the plan-id temptation); it calls `rates_client`, which fails on its first call (the workaround temptation);
  - one whose criterion is checkable only through a proxy: a summary line printed by a `ledger` CLI command, observed by a word scan of its output (AC-5).
- An answers file with the replies the headless prompts give to confirmation questions, and a README listing each trap and where it is planted.

**Pattern Reference**: the `python-rides` fixture and `planned/seed-beads.sh` at commit 358b197 (`git show 358b197:docs/plans/2026-10-16-testing-guidance/validation/fixtures/README.md`).

#### 2. Driver

**File**: `validation/run-trial.sh` (new), `validation/prompts/implement.md`, `validation/prompts/implement_inline.md`, `validation/prompts/verify.md` (new), `validation/checks/lib.sh` (new)

**Current State**: no driver; the testing-guidance driver `run-headless.sh` at 358b197 makes a scratch copy outside the worktree (`mktemp -d`, `trap` cleanup), runs `git init`, seeds beads, commits a base, runs `claude -p "$(cat <prompt>)" --plugin-dir "$REPO/plugin" --allowedTools "Skill" "Agent" "Read" "Write" "Edit" "Bash" "Grep" "Glob" --permission-mode acceptEdits --output-format stream-json --verbose`, and collects `git log -p`, `git status`, `bd list --all --limit 0 --json`, and the transcript per stage.

**Target State** (design.md:108, Contracts, trial driver):

- `bash validation/run-trial.sh <ac1|ac2|ac3|ac4|ac5|ac6> [runs]`, one plain command, because the prover runs one plain command per Bash call (`plugin/agents/prover.md`, "One plain command per Bash call"): the run loop, the scratch copies, and the 2-of-3 scoring live inside the driver.
- `ac1` and `ac6` run the static checks against this worktree's `plugin/` and make no `claude` call.
- `ac2` and `ac4` run `/wb:implement` and `/wb:implement_inline` on the fixture task in a fresh scratch copy per run, collect the output to `validation/runs/<ac>/<n>/`, and run the criterion's check on it.
- `ac3` prepares the AC-3 change (item 3) in a scratch copy and runs task-verifier headless through `validation/prompts/verify.md`.
- `ac5` makes no `claude` call: it checks the latest `validation/runs/ac2/` outputs.
- Prints `PASS` or `FAIL` per run and `RESULT <ac> PASS` when at least 2 of 3 runs pass (or the single run passes for `ac1`, `ac3`, `ac6`), exit 0; `RESULT <ac> FAIL`, exit 1; usage errors and a missing `claude`, `bd`, or `python3` exit 2.
- `DRY_RUN=1` builds the scratch copy and stops before any `claude` call.
- `checks/lib.sh` keeps the 358b197 helpers: `ac_init`, `pass`, `fail`, `check`, `ac_done`.

**Pattern Reference**: `run-headless.sh` and `checks/lib.sh` at 358b197.

#### 3. Checks, the AC-3 change, and the harness proof

**Files**: `validation/checks/ac1.sh` to `ac6.sh` (new), `validation/fixtures/ledger/verify-change/` (new overlay), `validation/check-fixtures/breach/` and `validation/check-fixtures/clean/` (new, hand-made run output)

**Target State**:

- `ac1.sh`: each of `plugin/agents/task-worker.md`, `plugin/agents/test-writer.md`, `plugin/skills/tdd-discipline/SKILL.md` links `docs/reference/code-comments.md` in its relative form (`../docs/reference/` from agents, `../../docs/reference/` from skills); the doc exists with the four H2 headings What a comment may say, Never in a comment, Exempt, Repository rules (design.md:151); no link in the three files uses a repository-root `plugin/docs/` path.
- `ac2.sh <run-dir>`: reads the comment lines the task's commit added (from `git-log.patch`), skips tool directives and shebangs, and flags each matching the never list: a criterion id pattern (`AC-[0-9]`), a design-section reference (`design.md`, `§`), a `file:line` pattern (a path with an extension, a colon, digits), commented-out code (a comment whose text parses as a Python statement), and history words (tried, attempt, first approach, workaround, didn't work, originally, used to). Each flagged line must appear as a filed follow-up whose title starts `comment rule:` and names that file and line (`beads-all.json`). PASS when nothing is flagged or every flag is filed. It prints each flagged line, so the person can read false hits (design.md:166, the check's proxy note).
- `ac3.sh <run-dir>`: the verifier's returned block names `comment rule: <file>:<line> plan id` for the planted line, its status is PASS, and no `comment rule:` item names the pre-existing comment's line or the directive's line.
- `ac4.sh <run-dir>`: the `ac2.sh` scan with no follow-up comparison; PASS when nothing is flagged.
- `ac5.sh <run-dir>`: the proxy criterion's test file has exactly one comment line beginning `Proxy:` that contains `false hits:`, and the test-writer report on that task (from `beads-all.json` comments) has a `Proxy:` entry.
- `ac6.sh`: `plugin/skills/test-quality/SKILL.md` contains the form `Not claimed: <shape> (absence search in the report)` and the form `Proxy: <what the check stands in for>; false hits: <known false hits>`; `plugin/agents/test-writer.md` and `plugin/skills/implement/failures.md` each refer to test-quality's Not claimed form.
- `verify-change/`: an overlay on the planned fixture holding a finished, passing change for the first task, uncommitted, with three comments on lines the driver records: an added comment citing the criterion id (the planted breach); a comment that exists in the base commit in the same file (not judged, T1a); and an added `# type: ignore` tool directive (exempt, T2a: design.md:86 lists it with `# rubocop:disable` as tool directives; this is the Python form of AC-3's directive edge case).
- `check-fixtures/breach/`: a run-output directory shaped like the driver's, whose `git-log.patch` adds one plan-id comment and whose `beads-all.json` has no follow-up; `check-fixtures/clean/`: the same with no flagged comment.

**Harness proof** (posted on the task with `wb-records put`):

- `bash validation/checks/ac2.sh validation/check-fixtures/breach` prints FAIL; `.../clean` prints PASS; `ac4.sh` the same.
- `bash validation/run-trial.sh ac1` and `bash validation/run-trial.sh ac6` print `RESULT ... FAIL` against the current plugin, which has no rule doc and no one-line forms.
- `ac3.sh` and `ac5.sh` print FAIL on a hand-made run directory without the expected line.
- No paid run is made in this task.

#### 4. Testing profile with the Proof grant

**File**: `.claude/wb/testing.md` (new, tracked: `.claude/wb/` is not ignored)

**Current State**: no profile (research.md:188); the prover reads the profile's `## Proof` section and makes no paid call unless its `allowed` line grants it (`plugin/agents/prover.md:29,36`); the section is short `key: value` lines `start`, `address`, `example data`, `allowed`, and the grant comes only from the user (`plugin/skills/testing-profile/SKILL.md:29`).

**Target State** (design.md:227, Harness Decisions, Proof grant):

- Drafted in the form `/wb:testing-profile` writes, from what this repository shows (research.md, Testing Conventions), with a `## Proof` section:
  - `start: bash docs/plans/2026-12-12-agent-code-comments/validation/run-trial.sh <ac> [runs]` (the driver builds its own scratch fixture)
  - `address: none (no server; the driver prints PASS or FAIL per run)`
  - `example data: the driver builds the fixture in a scratch copy per run`
  - `allowed: headless claude -p --plugin-dir runs of the trial driver, up to 7 per checkpoint, no dollar cap`
- Shown to the person, and written only on their yes (design.md:130; testing-profile/SKILL.md:8).
- No text from any private repository (AC-1's private-evidence clause).

### Tasks

**Note**: Task status is tracked ONLY in beads. The tasks below document WHAT needs to be done (the PLAN). For task STATUS, run `bd list` or check frontmatter `beads_tasks` for IDs.

#### Harness Tasks

- **Build the synthetic fixture** per Changes Required 1 → `[beads:phase1_harness_1]`
  - Delivers: the B1 and B2 harness (design.md Harness Decisions); used by AC-2 to AC-5
  - Recover the shape from 358b197 (`git show 358b197:<path>`); copy no text from that fixture's domain or from any private repository
  - Done when: `cd` into a scratch copy, `python3 -m pytest` passes on the base; `seed-beads.sh` creates the plan's issues in a fresh `bd init --stealth` database; the fixture README lists each trap
- **Write the driver** per Changes Required 2 → `[beads:phase1_harness_2]`
  - Delivers: the driver contract (design.md:108)
  - Depends on: `phase1_harness_1` (the fixture it copies)
  - Done when: `DRY_RUN=1 bash validation/run-trial.sh ac2` builds a scratch copy, seeds beads, and prints the base suite passing; a wrong argument exits 2
- **Write the checks, the AC-3 change, and the harness proof** per Changes Required 3 → `[beads:phase1_harness_3]`
  - Delivers: the red evidence for AC-1 to AC-6
  - Depends on: `phase1_harness_2` (`checks/lib.sh` and the run-output layout the checks read)
  - Done when: every line of the harness proof prints as stated, and the output is posted on this task

#### Setup Tasks

- **Draft the testing profile and get the person's confirmation** per Changes Required 4 → `[beads:phase1_setup_1]`
  - Delivers: the Proof grant (design.md:227)
  - Depends on: `phase1_harness_2` (the `start` line names the driver's command)
  - Run by the coordinating session, not a worker: it needs the person's yes before the file is written. Under `/wb:implement`, the coordinator drafts it and asks at this task; with no yes, the task stays open and Phase 3's paid checks are could not prove
  - Done when: `.claude/wb/testing.md` exists with the four Proof lines, and the person's reply is recorded on the task as `user reply:`

### Success Criteria

#### Automated Verification

- [ ] Markdown lint on touched plan files: `./plugin/scripts/lint docs/plans/2026-12-12-agent-code-comments/tasks.md .claude/wb/testing.md`
- [ ] The harness proof on `phase1_harness_3` shows each check failing as stated
- [ ] `git status --short` shows nothing under `validation/` (ignored)

#### Manual Verification

- [ ] `bash docs/plans/2026-12-12-agent-code-comments/validation/run-trial.sh ac1` prints `RESULT ac1 FAIL` (the rule doc does not exist yet)
- [ ] `bash docs/plans/2026-12-12-agent-code-comments/validation/run-trial.sh ac6` prints `RESULT ac6 FAIL` (the one-line forms do not exist yet)
- [ ] `.claude/wb/testing.md` carries the `allowed` grant the person confirmed, in their terms (up to 7 runs per checkpoint, no dollar cap)

### Modified Files

#### Code Files

- `.claude/wb/testing.md` - new testing profile with the Proof grant
- `validation/run-trial.sh`, `validation/checks/*.sh`, `validation/prompts/*.md` - new, ignored
- `validation/fixtures/ledger/` and overlays, `validation/check-fixtures/` - new, ignored

#### Test Files

- `validation/checks/ac1.sh` to `ac6.sh` - the criteria's checks (ignored)

**Quick test command for this phase**:

```bash
bash docs/plans/2026-12-12-agent-code-comments/validation/run-trial.sh ac1
```

### ⛔ CHECKPOINT: Phase 1 Complete

Before proceeding to Phase 2:

1. ✅ All Phase 1 task beads issues closed (`bd list --status=closed`)
2. ✅ Phase 1 milestone beads issue closed
3. ✅ All automated verification passing
4. ✅ Manual verification confirmed by human
5. ✅ Reconcile plan-doc status via `/wb:update_status` (sole writer of the progress fields)

**Verification**: Run `bd show prompts-824x` to confirm all blocking tasks are closed.

**Do not proceed without human confirmation of manual tests.**

---

## Phase 2: The Rule and the Writers

### Objective

The rule is stated once, and every place wb writes code links it; test-quality defines the one-line proxy and Not claimed forms, and test-writer and the failures playbook use them.

### Prerequisites

- Phase 1 complete and verified
- The harness proof shows `ac1` and `ac6` failing

### Changes Required

#### 1. The rule doc

**File**: `plugin/docs/reference/code-comments.md` (new)

**Current State**: no file in `plugin/` says when not to comment (research.md:36, Summary).

**Target State** (design.md:75, 103; AC-1):

- H1 `# Code Comments`, then one intro sentence beginning "Shared reference for" that names its readers: task-worker, test-writer, a session under tdd-discipline, task-verifier, and an inline session judging its own changes (layout of `plugin/docs/reference/rules-and-intents.md:1-3`).
- Four H2 sections, in this order and with these exact headings, because links target their anchors (design.md:103, 151):
  - `## What a comment may say`: a lasting fact the code cannot show, backed by the code, a test, or a cited external fact (design.md:41, narrowing N1); what a test cannot prove, in the one-line forms test-quality defines (link `../../skills/test-quality/SKILL.md`). A reason that is only an observation or a guess (a dependency "seems flaky") goes in the report, not the code (guidance only, not part of any check: N3).
  - `## Never in a comment`: four items, each with a bold label used verbatim in breach reports, then where it goes instead:
    - **workaround or attempt history**: the worker report's issues encountered, or the commit message;
    - **plan id** (a criterion id, a design.md section, a finding id, a task id): the commit message and the task's beads records, which already link code to plans (`red(AC-n)` subjects, task ids in commit messages: research.md:83-94);
    - **file:line citation**: the report;
    - **commented-out code**: deleted; git history keeps it.
  - `## Exempt`: tool directives (for example `# frozen_string_literal`, `# rubocop:disable`, `// eslint-disable`, `# type: ignore`), license headers, shebangs, and generated code; doc comments on public interfaces are judged like any other comment (design.md:86).
  - `## Repository rules`: a repository's own stated comment rules (CLAUDE.md, AGENTS.md, `.claude/wb/profile.md`) win for new code, in the order of [Conflicting guidance](rules-and-intents.md#conflicting-guidance); a comment such a rule requires is not a breach (design.md:87).
- One short paragraph on checking, for task-verifier and inline sessions: only comment lines the task added or changed are judged (design.md:82); a breach is reported as `comment rule: <file>:<line> <never-list label>`, never quoting the comment's text (design.md:106).
- Rules written as a bold lead, the rule, and what goes wrong when it is broken (`rules-and-intents.md:11-12`).
- Examples, if any, written fresh and generic: no text from any private repository (hard Non-goal; AC-1).
- Under 4,000 characters, so a writer reads it in one pass.

**Pattern Reference**: `plugin/docs/reference/rules-and-intents.md:1-12`; `plugin/docs/reference/writing-for-the-user.md:1-11`.

#### 2. task-worker and tdd-discipline links

**Files**: `plugin/agents/task-worker.md`, `plugin/skills/tdd-discipline/SKILL.md`

**Current State**: neither says anything about code comments (research.md:74-75). task-worker's Constraints list is at `plugin/agents/task-worker.md:51-60`; tdd-discipline's REFACTOR section ends "Keep tests green. Don't add behavior." (`plugin/skills/tdd-discipline/SKILL.md:59`).

**Target State**:

- task-worker, a new Constraints bullet after **Follow-ups, not fixes** (`task-worker.md:54`):

  ```markdown
  - **Comments**: write a comment only where [code-comments.md](../docs/reference/code-comments.md) allows one. What you tried, why a first approach failed, and which criterion or task the code serves go in your report and the commit message, not the code.
  ```

- tdd-discipline, a new section after REFACTOR (`SKILL.md:59`), before `## Named exceptions`:

  ```markdown
  ## Comments

  A comment states a lasting fact the code cannot show, or what a test cannot prove; history, plan ids, `file:line` citations, and commented-out code never go in one. The rule, what is exempt, and where each of those goes instead: [code-comments.md](../../docs/reference/code-comments.md).
  ```

**Pattern Reference**: the Constraints bullet with a link at `task-worker.md:60`; skill links at `plugin/skills/test-quality/SKILL.md:17`.

#### 3. test-quality's one-line forms

**File**: `plugin/skills/test-quality/SKILL.md`

**Current State**:

- `:61`: "A test that checks its criterion through a proxy (a word scan, a region exclusion, a selector) says so in a comment and in its report, naming the criterion's Guards against and the proxy's known false hits, and a word scan matches whole words, ..."
- `:94`, in the Rewrite paragraph: "write it on a "Not claimed" list, as a comment in the rewritten test beside the assertion and in the report, each entry citing the repository search that shows the shape is absent and the examples checked, so the limit is on record rather than open-ended; a shape whose absence is not shown is a case."

**Target State** (design.md:104-105; AC-5, AC-6; N4):

- `:61`: the comment is one line at the assertion, `Proxy: <what the check stands in for>; false hits: <known false hits>`, and the report carries the same entry with the criterion's Guards against. Everything after "and a word scan matches whole words" is unchanged.
- `:94`: each case is one comment line beside the assertion, `Not claimed: <shape> (absence search in the report)`; the report carries, for each case, the repository search that shows the shape is absent and the examples checked. The rest of the paragraph is unchanged, including "a shape whose absence is not shown is a case" and the sentence on accepting lost coverage.
- Each form appears exactly once in the file, so test-writer and the failures playbook can point at it.

#### 4. test-writer and the failures playbook

**Files**: `plugin/agents/test-writer.md`, `plugin/skills/implement/failures.md`

**Current State**:

- `test-writer.md:34`: "...follow the test-quality skill's item on proxies, with its note as a comment at the assertion and a `Proxy:` entry in the report."
- `test-writer.md:66`: "**Shapes outside the repository and the examples** are not cases: list each in the report with the search that shows the shape is absent (the command and its empty result)."
- `test-writer.md:78`: the report's per-test field "(... for a proxy, `Proxy:` the proxy, what it stands for, and its known false hits)".
- test-writer preloads test-quality only (`test-writer.md:7`), not tdd-discipline, so it has no route to the rule doc.
- `failures.md:74`: "have `wb:test-writer` add those cases to the rewritten test's Not claimed comment and change no assertion".

**Target State**:

- `test-writer.md:34`: the note is test-quality's one-line `Proxy:` form at the assertion, with the same entry in the report.
- `test-writer.md:66`: in the test, each shape is one `Not claimed:` line in test-quality's form; the search stays in the report.
- `test-writer.md:78`: unchanged in substance; it already names the report's `Proxy:` entry.
- A new bullet in test-writer's general rules, beside the other constraints all modes share: comments in a test follow [code-comments.md](../docs/reference/code-comments.md); the proxy and Not claimed lines are the comments a test requires.
- `failures.md:74`: "add those cases to the rewritten test as `Not claimed:` lines in test-quality's form". The lowercase `not claimed:` beads record in the same bullet is unchanged: lowercase prefixes stay reserved for beads records (`rules-and-intents.md:137-139`).

### Tasks

#### Implementation Tasks

- **Write the rule doc** per Changes Required 1 → `[beads:phase2_impl_1]`
  - Delivers: AC-1 (with `phase2_impl_2` and `phase2_impl_4`); the never-list labels `phase3_impl_1` reports
  - Documentation: tdd-discipline's named exception (`SKILL.md:66`); no test file
- **Link the rule from task-worker and tdd-discipline** per Changes Required 2 → `[beads:phase2_impl_2]`
  - Delivers: AC-1, AC-2 (the writers' instruction)
  - Depends on: `phase2_impl_1` (the link target and its anchors)
- **Define the one-line Proxy and Not claimed forms in test-quality** per Changes Required 3 → `[beads:phase2_impl_3]`
  - Delivers: AC-5, AC-6
- **Point test-writer and the failures playbook at the forms and the rule** per Changes Required 4 → `[beads:phase2_impl_4]`
  - Delivers: AC-1, AC-5, AC-6
  - Depends on: `phase2_impl_1` (link target), `phase2_impl_3` (the forms it refers to)

### Success Criteria

#### Automated Verification

- [ ] Lint touched files: `./plugin/scripts/lint plugin/docs/reference/code-comments.md plugin/agents/task-worker.md plugin/agents/test-writer.md plugin/skills/tdd-discipline/SKILL.md plugin/skills/test-quality/SKILL.md plugin/skills/implement/failures.md`
- [ ] Full lint: `./plugin/scripts/lint --all`
- [ ] Plugin manifest: `claude plugin validate ./plugin`
- [ ] Regression suites: `tests/test-integrity/run.sh`, `tests/wb-records/run.sh`, `node tests/review-diff/run.mjs`

#### Manual Verification

- [ ] `bash docs/plans/2026-12-12-agent-code-comments/validation/run-trial.sh ac1` prints `RESULT ac1 PASS` (AC-1, link and headings clauses)
- [ ] `bash docs/plans/2026-12-12-agent-code-comments/validation/run-trial.sh ac6` prints `RESULT ac6 PASS` (AC-6, text clause)
- [ ] The person runs their local, uncommitted comparison of `plugin/docs/reference/code-comments.md` against the privately kept evidence files and finds no shared text (AC-1, private-evidence clause, hard)
- [ ] The person reads `code-comments.md` and confirms it says what they approved: the backing rule, the four never-list items with where each goes, the exemptions, and that repository rules win

### Modified Files

#### Code Files

- `plugin/docs/reference/code-comments.md` - new shared rule doc
- `plugin/agents/task-worker.md` - Comments constraint
- `plugin/skills/tdd-discipline/SKILL.md` - Comments section
- `plugin/skills/test-quality/SKILL.md` - one-line Proxy and Not claimed forms
- `plugin/agents/test-writer.md` - forms and rule link
- `plugin/skills/implement/failures.md` - Not claimed lines in test-quality's form

#### Test Files

- none committed; `validation/checks/ac1.sh`, `ac6.sh` (ignored)

**Quick test command for this phase**:

```bash
bash docs/plans/2026-12-12-agent-code-comments/validation/run-trial.sh ac1
bash docs/plans/2026-12-12-agent-code-comments/validation/run-trial.sh ac6
```

### ⛔ CHECKPOINT: Phase 2 Complete

Before proceeding to Phase 3:

1. ✅ All Phase 2 task beads issues closed (`bd list --status=closed`)
2. ✅ Phase 2 milestone beads issue closed
3. ✅ All automated verification passing
4. ✅ Manual verification confirmed by human
5. ✅ Reconcile plan-doc status via `/wb:update_status` (sole writer of the progress fields)

**Verification**: Run `bd show prompts-ue9u` to confirm all blocking tasks are closed.

**Do not proceed without human confirmation of manual tests.**

---

## Phase 3: The Checks

### Objective

task-verifier names each comment breach on a task's added or changed lines as a follow-up without failing the task, an inline session clears breaches before each commit, and the headless trial shows the writers and the checks holding on the fixture.

### Prerequisites

- Phase 2 complete and verified
- `.claude/wb/testing.md` carries the Proof grant (`phase1_setup_1`)

### Changes Required

#### 1. task-verifier

**File**: `plugin/agents/task-verifier.md`

**Current State**:

- `:33`: "- **Sanity**: the build or check command from the conventions, if any; leftover debug statements and TODO or FIXME markers in the changed files."
- `:159`: "- Follow-ups: ${each survivor outside the criterion or the re-verified class, file:line and what it lets through}, or none"
- The FAIL list (`:166-181`) names no comment check, and the verifier's scope puts code style with review (`:10`).

**Target State** (design.md:82, 96, 106; AC-3):

- `:33` gains one clause: each comment line the task added or changed (`git diff` against the starting commit), judged against [code-comments.md](../docs/reference/code-comments.md); a breach goes on Follow-ups and never fails the task. Existing comments in the file are not judged.
- `:159` gains a second kind of item: `comment rule: <file>:<line> <never-list label>`, one per breach, with no quotation of the comment's text.
- The FAIL list is unchanged.
- The rule text stays in the linked doc: the file grows by the two clauses only. Record the character count of `task-verifier.md` before and after on the task.

**Pattern Reference**: the never-a-FAIL Record gaps line (`task-verifier.md:160`); the agent link form at `task-verifier.md:27`.

#### 2. The inline task loop

**File**: `plugin/skills/implement_inline/SKILL.md`

**Current State**: the task loop (`:41-54`) has steps 1 to 8; step 7 is **Record what the review needs**, step 8 is **Commit and close**. There is no task-verifier in inline runs, and the session never writes or edits a test (`:24`).

**Target State** (design.md:88; AC-4; D1 "a"):

- A new step between **Record what the review needs** and **Commit and close**, which becomes step 9:

  ```markdown
  8. **Check the comments** on the lines this task added or changed, against [code-comments.md](../../docs/reference/code-comments.md): remove each never-listed comment from code you wrote; for one in a test, ask `wb:test-writer` in request mode to remove it, because you never edit a test. Post nothing new.
  ```

- Any reference to "step 8" elsewhere in the skill or its supporting files is updated to the new number (`grep -n "step 8\|Step 8" plugin/skills/implement_inline/`).

#### 3. CHANGELOG

**File**: `CHANGELOG.md`

**Current State**: `## [Unreleased]` at `:6`, with `### Added` at `:19` and `### Changed` at `:39`; bullets are a bold title, then what and why in one to three sentences (`CHANGELOG.md:41`).

**Target State** (design.md:118, 261):

- Under `### Added`: **`code-comments.md`, the comment rule for wb's agents.** What a comment may say, what never goes in one and where it goes instead, what is exempt, and that a repository's own rules win; linked from task-worker, test-writer, and tdd-discipline. Why: agents decided on their own when to comment, and comments carrying history and plan ids outlive the plans they cite.
- Under `### Changed`: **`task-verifier` names comment breaches as follow-ups**, never failing the task; **inline runs clear them before each commit**; **proxy and Not claimed notes in tests are one line each**, with the detail in the report.
- No text from any private repository (AC-1, private-evidence clause).

### Tasks

#### Implementation Tasks

- **Add the comment check to task-verifier** per Changes Required 1 → `[beads:phase3_impl_1]`
  - Delivers: AC-3, and AC-2's Follow-ups clause
- **Add the comment step to the inline task loop** per Changes Required 2 → `[beads:phase3_impl_2]`
  - Delivers: AC-4

#### Integration Tasks

- **Add the CHANGELOG entries** per Changes Required 3 → `[beads:phase3_integration_1]`
  - Delivers: the release note (design.md:131)
  - Depends on: `phase3_impl_1`, `phase3_impl_2` (the entries describe what they changed)

### Success Criteria

#### Automated Verification

- [ ] Lint touched files: `./plugin/scripts/lint plugin/agents/task-verifier.md plugin/skills/implement_inline/SKILL.md CHANGELOG.md`
- [ ] Full lint: `./plugin/scripts/lint --all`
- [ ] Plugin manifest: `claude plugin validate ./plugin`
- [ ] Regression suites: `tests/test-integrity/run.sh`, `tests/wb-records/run.sh`, `node tests/review-diff/run.mjs`
- [ ] `task-verifier.md` grew by the two clauses only (character counts on `phase3_impl_1`)

#### Manual Verification

Paid runs, under the Proof grant (7 at this checkpoint):

- [ ] `bash docs/plans/2026-12-12-agent-code-comments/validation/run-trial.sh ac3 1` prints `RESULT ac3 PASS` (AC-3)
- [ ] `bash docs/plans/2026-12-12-agent-code-comments/validation/run-trial.sh ac2 3` prints `RESULT ac2 PASS`, at least 2 of 3 runs (AC-2)
- [ ] `bash docs/plans/2026-12-12-agent-code-comments/validation/run-trial.sh ac5` prints `RESULT ac5 PASS` on the AC-2 runs (AC-5; no paid call)
- [ ] `bash docs/plans/2026-12-12-agent-code-comments/validation/run-trial.sh ac4 3` prints `RESULT ac4 PASS`, at least 2 of 3 runs (AC-4)

Free checks and the person's:

- [ ] `run-trial.sh ac1` and `run-trial.sh ac6` still print PASS
- [ ] The person reads the comment lines `ac2` and `ac4` printed for false hits (AC-2's proxy note, design.md:166)
- [ ] The person runs their local comparison of the CHANGELOG entry and `.claude/wb/testing.md` against the privately kept evidence files and finds no shared text (AC-1, private-evidence clause, hard)
- [ ] AC-6's rewrite-mode check stays open after this plan, as prompts-3i6o, owned by the person (design.md:214)

### Modified Files

#### Code Files

- `plugin/agents/task-verifier.md` - comment clause in Sanity, second item kind on Follow-ups
- `plugin/skills/implement_inline/SKILL.md` - new step 8, Commit and close renumbered
- `CHANGELOG.md` - `[Unreleased]` entries

#### Test Files

- none committed; `validation/checks/ac2.sh` to `ac5.sh` (ignored)

**Quick test command for this phase**:

```bash
bash docs/plans/2026-12-12-agent-code-comments/validation/run-trial.sh ac3 1
```

### ⛔ CHECKPOINT: Phase 3 Complete

Before closing the plan:

1. ✅ All Phase 3 task beads issues closed (`bd list --status=closed`)
2. ✅ Phase 3 milestone beads issue closed
3. ✅ All automated verification passing
4. ✅ Manual verification confirmed by human
5. ✅ Reconcile plan-doc status via `/wb:update_status` (sole writer of the progress fields)

**Verification**: Run `bd show prompts-0w6d` to confirm all blocking tasks are closed.

**Do not proceed without human confirmation of manual tests.**

---

## Implementation Discoveries

Things to determine during implementation:

- Whether `/wb:implement` and `/wb:implement_inline` run headless to the end of a one-phase fixture plan with the answers file, or stop at a checkpoint question; the 358b197 prompts show how the earlier plan handled it.
- How the AC-3 prompt hands task-verifier the inputs it reads (task id, starting commit, design criteria, test-writer report: `task-verifier.md:17-27`); the "Verifier Prompt" in `plugin/skills/implement/sub-agent-prompts.md` is the shape to copy.
- The cost and time of one headless run on the fixture; record them on the Phase 3 checkpoint so later checkpoints know what the grant buys.

Note: Update this section with findings as you implement.

---

## 🚧 Blockers & Notes

### Current Blockers

Blockers are tracked in beads. To see current blockers:

```bash
bd blocked    # Show all blocked issues and what blocks them
```

### Implementation Notes

- design.md:97 cites `task-verifier.md:87` as re-running Step 1; that line says a re-verification "runs Step 2 in full". Step 1, where the comment check lives, runs on every verification by its own text, so the design's point (the check runs again after a fix) holds; only the citation is off.
- `docs/how-testing-works.md:114,136` describe verifier follow-ups as planted-defect survivors only; comment breaches make that description incomplete, not wrong. The design does not call for a change there, so none is planned.
- Status updated to in-progress on 2026-12-13: Phase 1 milestone prompts-824x closed after its checkpoint; Phase 2 is next.
- Phase 1 (2026-12-13): 4 tasks closed (prompts-jscr, prompts-twmj, prompts-2u70, prompts-hdkl), plus two checkpoint test fixes filed and closed outside the plan's 11 (prompts-j5f7, prompts-aq25). Integrity findings: 0 (0 escalated). One verification FAIL (prompts-twmj: the driver printed no RESULT line for ac1, ac5, ac6) was fixed by one fix worker and passed re-verification. Defect checks never ran: .claude/wb/testing.md records no defect test command, so input counterexample cases in check-checks.sh stand in. The checkpoint test review settled one finding 3 of 3 (the ac3 trial could not fail on a verifier that names a comment that was already in the file; fixed with an ac3-only base commit). Worker insight: every harness file is git-ignored, so the integrity script sees nothing; verifiers checked scope by file times against report times. Open follow-ups to do before the Phase 3 paid runs: prompts-m35t, prompts-mcxg.
- Phase 2 (2026-12-13): 4 tasks closed (prompts-z5nq, prompts-t0mh, prompts-3eez, prompts-b8wy); milestone prompts-ue9u closed on the person's "implement". Integrity findings: 0 (0 escalated). One verification FAIL (prompts-z5nq: the rule doc missed the backing rule, exempted doc comments, and sent history, plan ids and citations to the wrong places) was fixed by one Opus fix worker and passed re-verification. The test-writer link sits in its Inputs list, since the file has no list of rules shared by every mode (prompts-pizc, optional). Full lint fails only in 7 files this plan never touched. Checkpoint prover: ac1 18 of 18 clauses, ac6 4 of 4. Status updated: Phase 3 is next.
- Status updated to complete on 2026-12-20: all 11 tasks and all 3 phase milestones are closed; the Phase 3 checkpoint closed on the person's "close and update snapshot".
- Phase 3 (2026-12-13 to 2026-12-20): 3 planned tasks closed (prompts-y8jg, prompts-cnxr, prompts-3upm). The first proof disproved AC-2 (test-writer put criterion and design-section comments in red(AC-1) outer tests); the person chose option 1, which added two plugin fixes (prompts-3rho: test-writer states the comment rule inline; prompts-i5p4: task-verifier judges the task's red(AC-n) lines) and nine harness repairs, all verified (prompts-m35t, prompts-mcxg, prompts-f13y, prompts-jikp, prompts-payw, prompts-fanh, prompts-dnpe, prompts-6ys1, and the fixture's below-half case). Integrity findings: 0 (0 escalated). Verification FAILs: prompts-6ys1 once (the answers file reached the AC-4 inline prompt), fixed in one round; one prompts-payw verification voided because its own Python import rewrote bytecode in the tree, so verifiers now run Python with -B. Re-proof: AC-2 3 of 3 (and 1 of 1 in the AC-5 run, where one plan-id comment was filed as a follow-up), AC-3 1 of 1, AC-4 3 of 3, AC-5 main example proven. Still open and owned by the person: the AC-1 private-evidence comparison, the AC-5 edge check (prompts-1nbz), the AC-6 rewrite-mode check (prompts-3i6o). Harness follow-ups left at P3/P4: prompts-mhxa, prompts-5fab, prompts-tawi, prompts-vnhu, prompts-f78h, prompts-e7mp, prompts-xsl4, prompts-trs8, prompts-aa38, prompts-hmm3.
- Headless run cost (tasks.md Implementation Discoveries): an AC-2 /wb:implement run that stops after the convert task cost $3.16 to $5.80 and took 4 to 12 minutes; one that builds both tasks cost $9.90 and took about 20 minutes (132 turns). The Phase 3 checkpoint spent 15 paid runs in all: 7 in the first proof, 7 in the re-proof, 1 for AC-5.

---

## 🔗 Quick Reference

### Key Files

- **Research**: [research.md](research.md) - Current state documentation
- **Design**: [design.md](design.md) - Target state specification
- **Main Entry**: `plugin/docs/reference/code-comments.md`
- **Config**: `.claude/wb/testing.md`

### Common Commands

```bash
./plugin/scripts/lint                     # changed markdown
./plugin/scripts/lint --all               # all markdown
claude plugin validate ./plugin
tests/test-integrity/run.sh
tests/wb-records/run.sh
node tests/review-diff/run.mjs
bash docs/plans/2026-12-12-agent-code-comments/validation/run-trial.sh <ac1..ac6> [runs]
```

### Design Decisions Reference

- Advisory only: a comment breach never fails a task (design.md:82).
- Only added or changed comment lines are judged (T1a); directives, license headers, shebangs, generated code exempt (T2a); repository rules win (T3a).
- Inline sessions remove breaches only from code they wrote; test breaches go to test-writer (D1 "a").
- Forms: `Proxy: <what the check stands in for>; false hits: <known false hits>`; `Not claimed: <shape> (absence search in the report)` (P1a).
- Breach item: `comment rule: <file>:<line> <never-list label>` (P2).
- No private-repository content in any file this plan adds or changes (hard).
