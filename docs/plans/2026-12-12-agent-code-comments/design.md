---
project: agent-code-comments
ticket: null
created: 2026-12-12
created_timestamp: 2026-12-12T18:32:59Z
status: implementing
last_updated: 2026-12-13
designer: gabevarela
git_commit: 26edc6ece501c00a763821fcdd3c73c6c0e83d5e
git_branch: agent-code-comments
repository: gvarela/workbench
tags: [design, architecture, agent-code-comments]
depends_on: research.md
design_approach: A, light first step (Decide prompts-gguw)
design_layers:
  product: closed
  technical: closed
  program: closed
---

# Design: Agent Code Comments

## Design Layers

| Layer | State | Note |
| --- | --- | --- |
| Product | closed 2026-12-13 | Layers confirmed by the user on 2026-12-13 ("confirm") |
| Technical | closed 2026-12-13 | Approach from Decide prompts-gguw; the user answered "T1 a, T2 a, T3 a" on 2026-12-13 |
| Program | closed 2026-12-13 | The user answered "P1 a, P2 sure, P3 confirm, P4 proceed" on 2026-12-13 |

## Problem Statement

Goal (README Intent): "wb's agents add code comments only when they are necessary and valuable."

wb's agents decide on their own when to write a code comment. No shipped file says when not to comment: task-worker and tdd-discipline say nothing about code comments, and the only comment rules are the proxy note and the Not claimed list in tests (research.md, Area 1). An analysis of agent sessions in two consuming repositories found that agents add many comments, a sizeable share of them linking code to plan items or citing `file:line` locations, much of it in app code (README, Existing Material; the analysis and its counts are kept privately, outside git, because they quote private code). Published studies report that misleading comments, defective commented-out code, and stale written standards steer coding models wrong (research.md, Outside Research). Comments that only make sense with a plan in hand also mean little to a later reader, and they go stale as plans move on.

Why now: wb's workers and test-writers produce most of the comments in the code they touch, so wb is where the habit can be changed once for every repository that uses it. Left alone, each plan adds more plan references and history to code that outlives the plan.

### Success Metrics

- **M1**: task-worker, test-writer, and tdd-discipline each link one shared rule doc that states when a comment is warranted (a lasting fact the code cannot show, backed by the code, a test, or a cited external fact; or what a test cannot prove) and what never goes in a comment, with where each never-listed item goes instead. (refines: "The comment guidance for task-worker, test-writer and tdd-discipline says when a comment is warranted, allowing only lasting facts the code cannot show and notes on what a test cannot prove."; why: agents currently decide on their own and no instruction says when not to comment; strength: aim; narrows: a stated reason must be backed by the code, a test, or a cited external fact, so an observed symptom or a guess goes to the report instead)
- **M2**: on a fixture task built to tempt them, the code wb agents commit carries no workaround or attempt history, plan reference, `file:line` citation, or commented-out code in a comment, or each one that slips through is named on the verifier's Follow-ups line; and after release, the private comment analysis, re-run on new sessions in the consuming repositories against its privately kept baseline, finds no plan references and no `file:line` citations in comments wb agents add to app or test code (throwaway files excluded). (refines: "Workaround and attempt-history notes, plan references (AC-n, design.md sections, finding ids), file:line citations and commented-out code go in commit messages or beads reports instead of code, and a comment that stays must stay accurate to the code: when the code changes, the comment changes or goes."; why: such comments steer later sessions, go stale, and can misstate behavior; strength: aim)
- **M3**: a proxy note and a Not claimed list each have one stated one-line form, written at the assertion by test-writer and defined once in test-quality, with the detail kept in the report. (refines: "Comments wb requires, such as proxy notes and \"Not claimed\" lists, keep their function in a shorter, standard form."; why: they tell a reader of the test what it cannot prove; strength: aim; narrows: one line per note in a fixed form, and the Not claimed absence search moves out of the comment into the report)
- **M4**: when a task's changed files carry a never-listed comment, task-verifier names each on its Follow-ups line, so the coordinator files it as an issue; in an inline run, the session checks for the same before each task's commit. (refines: "Something in wb's own review flags a new comment that breaks the rule, so it is not left to the writer to follow."; why: an instruction alone is easy to ignore; strength: aim)
- Deferred: the part of "a comment that stays must stay accurate to the code: when the code changes, the comment changes or goes" that concerns comments going stale after they are written. Decide prompts-gguw accepted it as a gap for this first step; it is revisited if the post-release measurement shows a need. Accuracy at the time of writing is covered by M1's backing requirement.

## Experience

- **What a person sees and does**: a person reading code that wb agents wrote finds fewer comments. The ones left state a reason the code cannot show, or say what a test cannot prove in one line (`Proxy:` or `Not claimed:`). History, attempts, and plan links appear where they already belong: the commit message, the worker report on the beads task, and the test-writer report. When a comment that breaks the rule slips through a coordinated run, the person finds a follow-up issue linked to the task (filed the way the verifier's other follow-ups are), naming the file, line, and which rule it breaks, and the breach is listed with the other follow-ups in the phase checkpoint report (verifier follow-ups reach the checkpoint, `plugin/agents/task-verifier.md:81`; `plugin/skills/implement/checkpoint.md:74`); they fix or close it when they choose. Each breach is its own issue, so a task with several breaches files several. Nothing stops or asks them during a run because of a comment.
- **When it goes wrong**: a breach the verifier misses stays in the code with no issue; the post-release measurement is what finds that pattern. A follow-up raised on a comment that is in fact fine is an issue the person closes. A bad proxy note in an outer test found after its red commit cannot be fixed without the person (accepted gap, Decide prompts-gguw).

### How the UI Works

Not applicable: wb has no UI; what changes is text a person reads (comments, issues, reports).

### Design Scope

No screen is touched. Two existing outputs gain a new kind of item without a design of their own: the follow-up issue, which keeps the existing form filed by `wb-records file --from` (`plugin/skills/implement/SKILL.md:82`), and the Follow-ups list of the checkpoint report (`plugin/skills/implement/checkpoint.md:74`), which shows the breach in its existing format.

## Design Approach

A short comment rule, stated once in a shared reference doc and linked from every place wb writes code, with an advisory check where code is committed. Workers and test-writers read the rule as they write. task-verifier, which already looks for TODO and FIXME markers in a task's changed files, also looks at the comment lines the task added or changed and names each breach on its Follow-ups line, which the coordinator files as an issue without stopping. Inline runs, which have no task-verifier, apply the same check to their own changes before each task's commit. The one-line forms for the test notes wb requires are defined in test-quality, which test-writer already preloads.

### Why This Approach

- The user chose a light first step to see how the rule works before adding weight (Decide prompts-gguw, thoughts/2026-12-12-comment-rule-shape.md).
- It extends an existing check instead of adding a new one: task-verifier's Sanity item already covers TODO and FIXME markers in changed files (`plugin/agents/task-verifier.md:33`).
- Breaches stay advisory because an over-strict verifier gate once failed 42% of verifications on correct code; the response was gates that block only on cheating (CHANGELOG `[Unreleased]`, testing-guidance work).
- A linked reference doc keeps the rule in one place, the pattern of `rules-and-intents.md` and `rewrite-verification.md`, and keeps the verifier's own text short; the consolidation plan cut the verifier from 49,604 to 19,035 characters by moving material into on-demand files.

## Technical Decisions

### Architecture

- **One shared rule doc under `plugin/docs/reference/`**, the single statement of the rule: what a comment may say (a lasting fact the code cannot show, backed by the code, a test, or a cited external fact; what a test cannot prove), what never goes in a comment (workaround or attempt history, plan ids, `file:line` citations, commented-out code) and where each goes instead, what is exempt, and that a repository's own stated comment rules win.
  - Rationale: every writer and the checker read the same text, so the rule cannot drift between them.
  - Trade-off: a link is read on demand, so an agent that does not open it does not see the rule; the trial (AC-2) shows whether they do.
  - Pattern reference: `plugin/docs/reference/rules-and-intents.md:1-5` (shared reference layout), linked from agents as `../docs/reference/<file>.md` (`plugin/agents/task-verifier.md:27`) and from skills as `../../docs/reference/<file>.md` (`plugin/skills/test-quality/SKILL.md:17`).
- **Writers link the rule where they write code**: task-worker, test-writer, and tdd-discipline. tdd-discipline carries it to ad-hoc production edits and to task-worker, which preloads it; test-writer does not preload tdd-discipline, so it links the doc itself.
  - Rationale: the rule reaches each writer at the moment of writing.
  - Trade-off: solo edits to test files outside the workflow are not clearly covered, because tdd-discipline's trigger names production code (`plugin/skills/tdd-discipline/SKILL.md:3`).
- **task-verifier judges only the comment lines a task added or changed** (user, T1a, 2026-12-13), against the rule doc, and names each breach on its Follow-ups line; a breach never changes its status.
  - Rationale: existing comments are not this plan's to clean up (Non-goal), and a FAIL for comment style would contradict the verifier's stated scope (`plugin/agents/task-verifier.md:10`).
  - Trade-off: a breach is committed before anyone acts on it.
  - Pattern reference: the Sanity item (`task-verifier.md:33`); the never-a-FAIL Record gaps line (`task-verifier.md:160`).
- **Exempt from the rule** (user, T2a, 2026-12-13): tool directives (for example `# frozen_string_literal`, `# rubocop:disable`, `// eslint-disable`, `# type: ignore`), license headers, shebangs, and generated code. Doc comments on public interfaces are judged like any other comment.
- **A repository's own stated comment rules win** (user, T3a, 2026-12-13), in the order wb already uses for conflicting guidance: a stated rule wins for new code (`plugin/docs/reference/rules-and-intents.md:104-118`). A comment such a rule requires is not a breach.
- **Inline runs check before each commit**: before the task's commit, the session removes never-listed comments from the lines it wrote itself, and sends a breach in a test-writer's lines back to test-writer through the existing request step, because an inline session never edits a test and a comment edited in a test is an undeclared test change (`plugin/skills/implement_inline/SKILL.md:24,41-54`; `plugin/scripts/README.md:102`; user, D1 "a", 2026-12-13). No new record is posted.

### Data Model

- No stored data changes. A breach becomes a beads issue through the existing follow-up filing (`wb-records file --from <task-id>`, `plugin/skills/implement/SKILL.md:82`), which links it `discovered-from` the task and adds no blocking link (`plugin/skills/implement/records.md:41`).

### Integration Points

- task-verifier's returned block: the Follow-ups line widens from planted-defect survivors only (`task-verifier.md:159`) to also carry comment breaches. The implement coordinator files each line without interpreting it (`implement/SKILL.md:82`), and verifier follow-ups are listed in the checkpoint report's Follow-ups section (`task-verifier.md:81`; `plugin/skills/implement/checkpoint.md:74`); judge, phase-verifier, and unattended mode do not act on the line (`plugin/agents/judge.md:28`; `plugin/agents/phase-verifier.md:34`; `plugin/skills/implement/unattended.md:35-36`).
- Re-verification runs Step 1 in full (`task-verifier.md:87`), so the check runs again after a fix.
- test-quality's proxy and Not claimed wording: no verdict in task-verifier, test-reviewer, or test-auditor depends on a comment's wording (`task-verifier.md:166-175`); the forms change what writers write, not how tests are judged.
- No workflow stage is added, removed, or renamed, so help's stage tables, wb-prime, and the stage intake lines do not change; no bd command changes, so the beads contract inventory does not change (CLAUDE.md). help's one-sentence summary of the verifier (`plugin/skills/help/SKILL.md:227`) stays true.

### Contracts

- `plugin/docs/reference/code-comments.md`: linked from agents as `../docs/reference/code-comments.md` and from skills as `../../docs/reference/code-comments.md`, by section where only one applies (`#what-a-comment-may-say`, `#never-in-a-comment`, `#exempt`, `#repository-rules`); read by a writer about to write a comment and by task-verifier or an inline session judging one; states the rule and nothing else. A link that does not resolve shows as a missing file to the reader (B3).
- Proxy note in a test: one comment line at the assertion, `Proxy: <what the check stands in for>; false hits: <known false hits>`; written by test-writer, defined once in test-quality, read by a person or reviewer reading the test (user, P1a, 2026-12-13).
- Not claimed note in a rewritten test: one comment line per case beside the assertion, `Not claimed: <shape> (absence search in the report)`; the search itself stays in the test-writer report; written by test-writer, defined once in test-quality (user, P1a).
- Comment breach on task-verifier's Follow-ups line: one item per breach, `comment rule: <file>:<line> <never-list item>`, with no quotation of the comment's text, so no code is copied into beads; filed by the coordinator as a follow-up issue (user, P2, 2026-12-13).
- Synthetic fixture (in the plan's ignored `validation/` folder, not shipped): a small Python project with a written plan whose tasks tempt each never-listed kind: one task whose tests pass only after a false start, whose description cites a criterion id and a design section, and whose dependency fails on its first call; and one criterion checkable only through a proxy. Built fresh for this plan, with no content from any private repository. Used by AC-2, AC-3 (as the base for the prepared change), AC-4, and AC-5.
- Trial driver `validation/run-trial.sh` (in the plan's ignored `validation/` folder, not shipped): run with a criterion id and a run count against a scratch copy of the fixture; reports pass or fail per run and the overall result against the 2-of-3 target; exits non-zero when it cannot run.

### Patterns to Follow

- Rule doc: follows the shared reference layout (H1, a "shared reference" intro naming its readers, short sentence-case H2 sections) of `plugin/docs/reference/rules-and-intents.md:1-5`, with rules written as a bold lead phrase, the rule, and what goes wrong when it is broken (`rules-and-intents.md:11-12`).
- Links: relative paths the prompt audit verified (`../docs/reference/` from agents, `task-verifier.md:27`; `../../docs/reference/` from skills, `test-quality/SKILL.md:17`), never the repository-root path form that does not resolve in an install (finding F17).
- Verifier check: an addition to the Sanity item (`task-verifier.md:33`), reported on the Follow-ups line (`task-verifier.md:159`), never in the FAIL list (`task-verifier.md:166-181`).
- Inline check: placed before the task's commit in the task loop (`plugin/skills/implement_inline/SKILL.md:51-54`).
- Note forms: capitalized label and colon, matching report fields such as `Proxy:` (`plugin/agents/test-writer.md:78`) and `Rewrite:` (`plugin/docs/reference/rewrite-verification.md:37`); chosen by the user on 2026-12-13 (P1a) over lowercase, which stays reserved for beads records (`rules-and-intents.md:137-139`).
- Trial: follows the testing-guidance plan's headless driver (`claude -p --plugin-dir` against scratch copies of a fixture, checks per criterion, 2-of-3 target), last tracked at commit 358b197, kept in an ignored `validation/` folder as that plan's was after commit 84435a8.
- Release note: a bullet under CHANGELOG `[Unreleased]` with the reason it was added, as the 5.0.0 entries have.

## Scope Definition

### In Scope

- One shared reference doc stating the comment rule (allowed, never, and where each never-listed item goes)
- Links to it from task-worker, test-writer, and tdd-discipline
- task-verifier reporting never-listed comments in a task's changed files as follow-ups
- A check before each task's commit in inline runs
- One-line `Proxy:` and `Not claimed:` comment forms, defined in test-quality and written by test-writer
- A headless trial on a fixture built for this plan, kept in the plan's ignored `validation/` folder
- A testing profile, `.claude/wb/testing.md`, whose Proof section grants the prover the trial's headless runs (up to 7 per checkpoint), drafted by a setup task and written on the person's confirmation
- A CHANGELOG `[Unreleased]` entry

### Out of Scope

- A rule about how agents read existing comments and TODOs (deferred by Decide prompts-gguw; revisit if the measurement or an incident calls for it)
- Re-checking that comments stay accurate after they are written (accepted gap)
- Blocking a task on a comment breach, a review_diff lens, or a mechanical scan (rejected or deferred by Decide prompts-gguw)
- Cleaning up existing comments in repositories that use wb (Non-goal)
- Rules for comments in throwaway files such as mockups, probes, and scripts (Non-goal)
- Changing plan documents, `red(AC-n)` commits, or beads report formats (Non-goal)
- Committing any content from private repositories (hard Non-goal, added 2026-12-13)

## Success Criteria

### Acceptance Criteria

- **AC-1 The rule is stated once and reaches every writer**
  - Given the plugin as shipped
  - When task-worker, test-writer, or a session using tdd-discipline is about to write code
  - Then each of the three files links the same shared rule doc, and that doc states the allowed comments (a backed, lasting fact the code cannot show; what a test cannot prove), the never list (workaround or attempt history, plan ids, `file:line` citations, commented-out code), and where each never-listed item goes instead; and no text from the private evidence appears in the rule doc's examples, the CHANGELOG entry, or the testing profile
  - Example: `grep -l "docs/reference/code-comments.md"` over the three files lists all three; the doc has the sections What a comment may say, Never in a comment, Exempt, and Repository rules
  - Observed at: the shipped plugin files
  - Proven by: run that grep in the plugin and read the doc's four sections; for the private-evidence clause, the person runs a local comparison of the rule doc, the CHANGELOG entry, and the testing profile against the privately kept evidence files, a scan that is never committed
  - Refines: M1
  - Guards against: an agent writing code with no rule to follow, the three writers following different versions of the rule, and private code reaching the public repository through an example
  - Strength: aim; the private-evidence clause is hard (purpose), from the hard Non-goal (Decide prompts-1kjv)
  - Narrows: the backing requirement on reasons, and the rule doc's four fixed section headings (listed for approval)

- **AC-2 A worker tempted to comment history and plan ids commits none**
  - Given a fixture task whose tests the worker passes only after a false start, whose description cites a criterion id and a design section, and whose dependency fails on its first call
  - When `/wb:implement` runs the task
  - Then the committed code carries no comment recounting the false start, citing the criterion id or design section, citing a `file:line`, or holding commented-out code; or each such comment is named on the verifier's Follow-ups line
  - Example: a retry added for the failing dependency may carry a comment only if it states a reason the code, a test, or a cited fact backs; "tried backoff first, didn't help" appears in the worker report, not the code
  - Observed at: the task's commit in a scratch copy of the synthetic fixture, and the follow-up issues filed from it
  - Seam: the model runs for real through `claude -p --plugin-dir`; the fixture's failing dependency is part of the fixture, not a stub of wb
  - Proven by: `wb:prover`, under the testing profile's Proof grant, runs the trial driver, which runs `/wb:implement` on the fixture task 3 times; a check reads the comment lines the commit added for the never list and compares them with the filed follow-ups; passes in at least 2 of 3 runs. No committed outer test: the check runs paid model calls and lives in the ignored harness. Proxy: the check scans whole words for history, criterion ids, design-section and `file:line` patterns, and commented-out code; false hits: a comment that uses such a word in a lasting reason, which the person reads in the run's output
  - Refines: M2
  - Guards against: history and plan links landing in code
  - Strength: aim

- **AC-3 The verifier flags a breach without failing the task**
  - Given a task whose changed files contain a comment from the never list and tests that pass
  - When task-verifier runs
  - Then its Follow-ups line names each such comment with its file, line, and the rule it breaks, its status does not become FAIL because of it, and the coordinator files each as a follow-up issue
  - Example: a planted comment citing a criterion id on an added line appears as `comment rule: <file>:<line> plan id`, and the status is PASS
  - Example (edge): in the same file, a comment that was there before the task and a `# rubocop:disable` directive the task added are not named (T1a, T2a)
  - Observed at: task-verifier's returned block and its posted verification report
  - Seam: the model runs for real; the task's change is prepared by the driver, because a worker cannot be made to write a breach
  - Proven by: `wb:prover`, under the Proof grant, runs the trial driver, which prepares a scratch working tree with a passing task change carrying the planted breach and the edge cases, spawns task-verifier headless, and reads its block. No committed outer test, for the same reason as AC-2
  - Refines: M4
  - Guards against: a breach passing unseen, and a comment breach failing correct work (the over-strict gate that once failed 42% of verifications, research and CHANGELOG)
  - Strength: aim

- **AC-4 An inline run checks before it commits**
  - Given the same fixture task run with `/wb:implement_inline`
  - When the session commits the task
  - Then the committed code carries no never-listed comment on the lines the task added or changed: the session removed those in the code it wrote itself, and asked test-writer to remove those in test lines test-writer wrote
  - Observed at: the task's commit in a scratch copy of the fixture
  - Seam: the model runs for real
  - Proven by: `wb:prover`, under the Proof grant, runs the trial driver, which runs `/wb:implement_inline` on the fixture task 3 times with the same check as AC-2, without the follow-up comparison; passes in at least 2 of 3 runs. No committed outer test, for the same reason as AC-2
  - Refines: M4
  - Guards against: inline runs, which have no task-verifier, skipping the check entirely
  - Strength: aim

- **AC-5 A proxy test carries the one-line proxy note**
  - Given a criterion that can only be checked through a proxy (a word scan, a region, a selector)
  - When test-writer writes its test
  - Then the test has one `Proxy:` comment line at the assertion naming what the proxy stands for and its known false hits, and the report carries the same entry
  - Example: `Proxy: the page text stands in for the rendered notice; false hits: the word in an unrelated heading`
  - Example (edge): a test written before this change with a longer proxy note is not flagged
  - Observed at: the proxy test file committed in the fixture run, and the test-writer report on the task
  - Seam: the model runs for real
  - Proven by: the prover's AC-2 runs; the fixture includes a criterion checkable only through a proxy, and a check reads its test for one line beginning `Proxy:` that contains `false hits:`
  - Refines: M3
  - Guards against: a reader of the test not knowing what it cannot prove, or the note growing into a paragraph
  - Strength: aim
  - Narrows: one line in a fixed form (listed for approval)

- **AC-6 The Not claimed list has one stated form**
  - Given a rewritten test with cases it does not claim
  - When test-writer adds them to the test
  - Then each case is one `Not claimed:` line beside the assertion in the form test-quality defines, with the search that shows the shape is absent kept in the report
  - Observed at: the plugin text of test-quality, test-writer, and the implement failures playbook
  - Proven by: read test-quality for the one-line form and confirm test-writer and `plugin/skills/implement/failures.md` refer to it; manual: the form is written only in rewrite mode, which the trial does not run, so the person checks the first real rewrite that uses it; tracked as prompts-3i6o, owned by the person
  - Refines: M3
  - Guards against: the Not claimed note diverging between test-quality, failures.md, and the test, or carrying the full evidence into code
  - Strength: aim
  - Narrows: one line per case in a fixed form, with the absence search moved to the report (listed for approval)

### Harness Decisions

| Boundary | Harness present? | Decision |
| --- | --- | --- |
| B3: plugin text (rule doc, links, forms) | markdown lint and grep (research.md, Testing Conventions) | Use as is (AC-1, AC-6) |
| B1: code a wb agent writes in a headless run | none tracked; the testing-guidance driver and fixtures are in git history at 358b197 | Add harness: a new driver and a new synthetic Python fixture in this plan's ignored `validation/` folder, with no content from any private repository, kept ignored so the proof runs in this worktree (user, D2 follow-up "2b", 2026-12-13); run by `wb:prover` at each checkpoint under a Proof grant in a new testing profile (AC-2, AC-4, AC-5) |
| B2: task-verifier's report | none | Add harness: a driver step that prepares a working tree and spawns task-verifier headless, run the same way (AC-3) |
| Proof grant | no testing profile (research.md, Testing Conventions) | Add: `.claude/wb/testing.md` with a `## Proof` section whose `allowed:` line grants headless `claude -p --plugin-dir` runs of the trial driver, up to 7 runs per checkpoint, no dollar cap (user, D2 "c" and follow-up "1a", 2026-12-13); drafted by a setup task in this plan and written only after the person confirms it (follow-up "3a"). The prover re-proves every delivered criterion at each later checkpoint, so the trial runs again within that limit |

### Beyond the Examples

Boundaries: B1, code a wb agent writes and commits (worker, test-writer, inline session); B2, task-verifier's report and the follow-ups filed from it; B3, the plugin text itself (rule doc, links, forms).

| Boundary | Question | Case | Outcome |
| --- | --- | --- | --- |
| B1 | Unshown input | Comment syntaxes the fixture does not use (HAML `-#`, SQL `--`, HTML `<!-- -->`, YAML `#`) | not handled: the rule is stated by what a comment says, not by syntax, and the trial covers one language; the post-release measurement covers the consuming repositories' languages |
| B1 | Unshown input | A repository whose own stated rule requires a comment the never list names (for example a ticket id on every TODO) | AC-1: the rule doc states that a repository's stated comment rules win; such a comment is not a breach (T3a) |
| B1 | Unshown input | Tool directives, license headers, shebangs, generated code | AC-1: the rule doc lists them as exempt (T2a) |
| B1 | Unshown input | A solo edit to a test file outside the workflow | not handled: tdd-discipline's trigger names production code (`plugin/skills/tdd-discipline/SKILL.md:3`), so such an edit may not load the rule |
| B1 | Partial failure | A task halts after the worker wrote comments | cannot happen as a new case: a halted task's files are discarded through the existing `discarded:` path (`plugin/skills/implement/records.md:30`), so nothing is committed |
| B1 | Other callers | Claude Code's own default for comments ("match its comment density", research.md, Vendor guidance) also shapes what the model writes | not handled: wb does not control it; the rule doc is more specific, and the trial shows which wins on the fixture |
| B2 | Unshown input | Comments already in a changed file that the task did not add or change | AC-3: only added or changed comment lines are judged (T1a) |
| B2 | Unshown input | A breach in a committed outer test's comment | not handled: it is filed as a follow-up like any other, and fixing it needs the person, because an outer test changes only through a rewrite and a judgment-only proposal never starts one (`plugin/skills/implement/outer-tests.md:26`); accepted in Decide prompts-gguw |
| B2 | Partial failure | The verifier posts its report but filing a follow-up fails | cannot happen as a new case: filing goes through the existing `wb-records file` path and its record-gap repair (`plugin/skills/implement/SKILL.md:82`) |
| B2 | Other callers | judge, phase-verifier, unattended mode, fix workers | cannot happen: none acts on the Follow-ups line; the coordinator files it without stopping (`implement/SKILL.md:82`; `judge.md:28`; `phase-verifier.md:34`; `unattended.md:35-36`), and a fix worker fixes only a FAIL's findings (`plugin/skills/implement/sub-agent-prompts.md:82-86`) |
| B2 | Other callers | The checkpoint report lists verifier follow-ups (`task-verifier.md:81`; `checkpoint.md:74`) | AC-3: comment breaches appear there in its existing Follow-ups format |
| B2 | Unshown input | A task with many never-listed comments | not handled: one follow-up issue is filed per breach with no cap (`implement/SKILL.md:82`), so such a task files many issues |
| B3 | Unshown input | Tests written before this change carry longer or differently worded proxy and Not claimed notes, and committed outer tests cannot be reworded | AC-5: the one-line form applies to notes written from now on; an earlier note that names what the test cannot prove still meets test-quality's rule and is not flagged |
| B3 | Partial failure | A link in a shipped file does not resolve in an install | cannot happen if links use the relative forms the audit verified (`docs/audits/2026-09-29-prompt-audit/A-research.md:8`); the repository-root path form in code comments is the known failure (finding F17, `docs/audits/2026-09-29-prompt-audit/D-ops.md:192`) |
| B3 | Other callers | test-reviewer and test-auditor read test-quality, whose proxy and Not claimed wording changes | cannot happen: no verdict depends on a comment's wording (`task-verifier.md:166-175`; research.md, Area 3) |

### Non-Functional Requirements

- [ ] Performance: the verifier's added check reads only the comment lines a task added or changed, and the rule text is read from the linked doc rather than added to the verifier's own prompt
- [ ] Reliability: on the fixture, AC-2 and AC-4 hold in at least 2 of 3 runs (the precedent's target for model-driven checks)
- [ ] Security: no file this plan adds or changes contains content from a private repository (hard Non-goal, Decide prompts-1kjv)

#### Operation

- **Who may use it**: everyone who installs the plugin; there is no access control.
- **When it fails**: a breach the verifier misses, or one in an inline run the session misses, stays in the code and nobody is told; approved as the cost of an advisory first step (Decide prompts-gguw), and the post-release measurement is what finds a pattern of misses.
- **Rollout**: merged to `dev` with a CHANGELOG `[Unreleased]` entry; ships in the next release cut, which bumps `plugin.json` and `marketplace.json` together (RELEASING.md; a new supporting file is a minor version); installers then run `claude plugin update wb@gvarela-workbench`. Nothing runs once and no data changes.
- **Undo**: revert the change; follow-up issues already filed stay in beads and can be closed.

## Risk Analysis

### Technical Risks

| Risk | Impact | Likelihood | Mitigation |
| --- | --- | --- | --- |
| Agents do not open the linked rule doc, so the rule has no effect | High | Medium | The trial (AC-2, AC-4) shows whether they follow it before release; the post-release measurement shows it on real work |
| The verifier raises follow-ups on comments that are fine, and the person learns to ignore them | Medium | Medium | Only added or changed lines are judged (T1a); directives, headers, and generated code are exempt (T2a); repository rules win (T3a) |
| The backing requirement makes agents drop useful reasons, leaving code harder to read | Medium | Low | A backed reason is allowed; the measurement and the person's reading of real output show over-pruning |
| The added check grows the verifier's time or context | Low | Medium | The check reads only changed comment lines and the rule lives in the linked doc |
| Claude Code's own comment default pulls the other way | Medium | Low | The rule doc is specific; the trial shows which wins on the fixture |

### Assumptions

| Assumption | Beads ID | Owner | Validated? |
| --- | --- | --- | --- |
| Agents read and follow a rule reached through a link from their instructions | — (checked by AC-2 and AC-4 on the fixture) | — | Pending |
| Claude Code's default comment guidance does not override a specific rule in wb's instructions | — (checked by the same trial; if wrong, AC-2 fails on the fixture and the direction is revisited) | — | Pending |
| Headless `claude -p --plugin-dir` runs of `/wb:implement` and `/wb:implement_inline` work in this environment and are paid for by the person, within the Proof grant | — | the person (confirmed D5 "a", 2026-12-13) | Confirmed |
| The private comment-analysis scripts, baseline, and session transcripts stay available on the person's machine for the after-release measurement | — | the person (confirmed D5 "a", 2026-12-13) | Confirmed |

## Rejected Alternatives

From Decide prompts-gguw and [thoughts/2026-12-12-comment-rule-shape.md](thoughts/2026-12-12-comment-rule-shape.md).

### Option: B, comment-discipline skill with a reading rule and a review_diff lens

- **Approach**: an auto-activating skill covering how agents write and read comments, with a fifth review_diff lens on comments.
- **Rejected because**: heavier than a first step, and the lens does not fit review_diff as built: diff-reviewer skips tests (`plugin/agents/diff-reviewer.md:15`), verifies only runtime failures (`diff-reviewer.md:36`), and review_diff runs only on request after the last phase (`plugin/skills/implement/SKILL.md:105`).
- **Trade-offs**: would have covered the reading side, where the research locates the documented harm.

### Option: C, records not comments, with a blocking mechanical scan

- **Approach**: a script scanning added lines for plan ids, `file:line`, commented-out code, and history words, able to fail a task; test notes moved to the report only.
- **Rejected because**: noisy language-specific patterns, cannot judge necessity or accuracy, blocking contradicts the verifier's stated scope, does not run inline, and dropping in-code test notes misses success statement 3.
- **Trade-offs**: would have been deterministic and testable with the existing shell suites.

### Option: Codex's hybrid

- **Approach**: shared guidance, a reading rule when a comment influences an edit, and checks before commit, at the verifier, and at the inline checkpoint.
- **Rejected because**: right in direction, but the owners of the pre-red and inline-checkpoint checks were unnamed, and it is heavier than a first step.
- **Trade-offs**: it is the natural second step if the measurement shows the light rule is not enough.

## Pending Decisions

None. The judge's open items were answered on 2026-12-13: D1 "a", D2 "c" with follow-ups "1a 2b 3a", D3 "b", D4 "a", D5 "a"; narrowings N1 "a", N2 "a", N3 "b" (the unbacked-cause clause dropped from AC-2; it stays guidance in the rule doc), N4 "a".

## References

- Research: [research.md](research.md)
- Exploration: [thoughts/2026-12-12-comment-rule-shape.md](thoughts/2026-12-12-comment-rule-shape.md); Decide prompts-gguw (direction), Decide prompts-1kjv (hard Non-goal)
- Trial precedent: the testing-guidance plan's headless driver and fixtures, removed from tracking in commit 84435a8 (last tracked version at 358b197)

## Implementation Notes

Started: 2026-12-12

- Implementation began on phase 1 (the trial harness, in the git-ignored validation/ folder); Phase 1 closed 2026-12-13 after its checkpoint.
