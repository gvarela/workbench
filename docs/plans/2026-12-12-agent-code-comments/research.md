---
project: agent-code-comments
ticket: null
created: 2026-12-12
created_timestamp: 2026-12-12T18:32:59Z
status: complete
last_updated: 2026-12-12
researcher: gabevarela
git_commit: 60c0acc45ce8e68683818603334cd3da2b9e6042
git_branch: agent-code-comments
repository: gvarela/workbench
tags: [research, codebase, agent-code-comments]
---

# Research: Agent Code Comments

**Created**: 2026-12-12
**Last Updated**: 2026-12-12
**Ticket**: N/A

## Research Question

What in the wb plugin bears on how agents write code comments? Four areas, one per Intent success statement:

1. Every instruction in `plugin/` (agents, skills, reference docs, templates) that tells an agent to write, keep, read, or avoid a code comment.
2. Where wb already records, outside the code, the content a comment might carry: workaround or attempt history, plan ids, file:line citations (commit message formats, beads report fields, `red(AC-n)` commits).
3. The test-comment forms test-quality and test-writer require now (proxy notes, "Not claimed" lists, documented exceptions, invariants), and who reads them.
4. What wb's review agents and scripts inspect in a diff today, and whether any looks at comments.

Plus, at the user's request: outside research and discussion on code comments and LLM coding agents.

All plugin paths below are relative to the repository root at commit `60c0acc`. "Code comment" means a comment inside a source or test file; "beads comment" means a record posted with `bd comments` or `wb-records`.

## Summary

The shipped plugin gives agents almost no guidance about code comments. Two comment forms are required, both in tests: a proxy note at an assertion (`plugin/agents/test-writer.md:34`, `plugin/skills/test-quality/SKILL.md:61`) and a "Not claimed" list in a rewritten test (`test-quality/SKILL.md:94`, `plugin/skills/implement/failures.md:74`). Two more places let a comment carry weight: an exception to a pattern rule documented "in a comment at the test" (`test-quality/SKILL.md:15`) and an invariant named in a docstring or comment, which protects a test from Remove on pattern grounds (`test-quality/SKILL.md:90`). `plugin/agents/task-worker.md` and `plugin/skills/tdd-discipline/SKILL.md` say nothing about code comments. No file in `plugin/` states when not to comment, and nothing addresses workaround notes, plan ids, or file:line citations in code. The only rules touching comment content are task-verifier's sanity check for TODO or FIXME markers (`plugin/agents/task-verifier.md:33`) and review-prep's "Commented-out code added | Dead code - remove?" row (`plugin/skills/review-prep/SKILL.md:158`).

Everything a comment might otherwise carry already has a home outside the code. Criteria link to tests through `red(AC-n): <criterion title>` commit subjects, which implement's resume, validate_phase, and the rename check find by `git log` (`plugin/skills/implement/outer-tests.md:45,66`; `plugin/skills/validate_phase/SKILL.md:61-64`). Tasks link through beads ids in commit messages (`plugin/agents/phase-verifier.md:44`). Proxy notes, Not claimed lists, criterion ids, issues encountered, discarded attempts, and halts are fields or records in beads (`test-writer.md:73-83`, `task-worker.md:67-73`, `plugin/skills/implement/records.md:9-32`). Proxy notes and Not claimed lists are the only content required both as a code comment and in a report; verifiers read the report copy, and no agent is told to read the comment copy. No script parses code comments on purpose; `plugin/scripts/test-integrity` only classifies a change confined to a test file's leading comment block as mechanical (`test-integrity:699-767`).

No review step checks code comments. task-verifier checks tests, scope, integrity, and criterion protection; `/wb:review_diff` runs four lenses fixed in `plugin/workflows/review_diff.js:37-42`, none about comments; test-reviewer and test-auditor apply the test-quality rubric, which has no item on whether a comment is accurate, stale, or warranted; phase-verifier and prover do not read comments. Outside wb, published studies report that defective commented-out code, misleading comments, and stale written standards degrade coding-model output; vendor guidance from Anthropic moved from "default to writing no comments" to "match [the surrounding code's] comment density"; practitioner reports, mostly anecdotal, describe agents over-commenting and stale comments and TODOs sending agents off course.

## Intent Coverage

Against the README Intent's "Success looks like" statements:

- **Statements the findings bear on**:
  - Guidance in task-worker, test-writer and tdd-discipline says when a comment is warranted — Area 1: task-worker and tdd-discipline are silent; test-writer has only the proxy rule.
  - Workaround notes, plan references, file:line citations and commented-out code go to commits or beads, and kept comments stay accurate — Area 2: commit subjects and beads fields already carry criterion ids, issues, discarded attempts, and halts; no record field exists for file:line citations of production code; no check covers comment accuracy (Area 4).
  - Required test comments keep their function in a shorter, standard form — Area 3: the forms, their duplicates in reports and beads records, and their readers.
  - wb's review flags a new comment that breaks the rule — Area 4: where each reviewer's checks are structured and that none inspects comments today.
- **Statements the findings do not touch**: none

## Detailed Findings

### Area 1: Instructions about code comments

**Location**: `plugin/agents/`, `plugin/skills/`, `plugin/docs/reference/`

**What exists**:

- test-writer, proxy note (`plugin/agents/test-writer.md:34`): "When the test can only check the criterion through a proxy (a word scan, a region, a selector), follow the test-quality skill's item on proxies, with its note as a comment at the assertion and a `Proxy:` entry in the report."
- test-quality, exception rationale (`plugin/skills/test-quality/SKILL.md:15`): "A convention, or an exception documented in the conventions source or in a comment at the test, also sets aside a pattern rule (Part 3) when it states its rationale."
- test-quality, proxy (`test-quality/SKILL.md:61`): "A test that checks its criterion through a proxy (a word scan, a region exclusion, a selector) says so in a comment and in its report, naming the criterion's Guards against and the proxy's known false hits..."
- test-quality, invariant (`test-quality/SKILL.md:90`): "A test that guards an invariant named in a docstring or comment, such as a table guard that fails when two tables drift apart, is not a Remove candidate on pattern grounds..."
- test-quality, suggested fix (`test-quality/SKILL.md:92`): a pinned literal shows its derivation "with a comment naming where that page size is specified."
- test-quality, Not claimed (`test-quality/SKILL.md:94`): out-of-repository shapes go "on a 'Not claimed' list, as a comment in the rewritten test beside the assertion and in the report, each entry citing the repository search that shows the shape is absent and the examples checked".
- implement failures (`plugin/skills/implement/failures.md:74`): cases a person accepts as lost are posted as `not claimed: ...` on the task, and test-writer adds them "to the rewritten test's Not claimed comment and change[s] no assertion".
- task-verifier sanity (`plugin/agents/task-verifier.md:33`): "leftover debug statements and TODO or FIXME markers in the changed files."
- review-prep table (`plugin/skills/review-prep/SKILL.md:158`): "Commented-out code added | Dead code - remove?" (an interactive, human-facing walkthrough).
- `plugin/docs/reference/rules-and-intents.md:66` restates the proxy rule by reference and adds no form.

**Silent on code comments** (all "comment" hits are beads comments):

- `plugin/agents/task-worker.md` (hits at lines 18, 28, 69, 72, 74). Its REFACTOR step is "clean up while the tests stay green, following the patterns in your context package" (`task-worker.md:27`); its constraint is "No scope creep: only what the task description specifies. No extra features, error handling, validation, or improvements" (`task-worker.md:53`).
- `plugin/skills/tdd-discipline/SKILL.md`: zero hits for "comment". GREEN is "Write simplest code to pass the test. Nothing more." (`SKILL.md:41-49`); REFACTOR is remove duplication, improve names, extract helpers, "Keep tests green. Don't add behavior." (`SKILL.md:51-59`).
- `plugin/skills/implement/SKILL.md`, `implement/sub-agent-prompts.md`, `plugin/skills/implement_inline/SKILL.md`: beads-comment hits only.
- `plugin/docs/reference/writing-for-the-user.md` governs text to the person; line 62 keeps bare ids in "Beads comments, commit messages, and prompts from one agent to another". It has no section on code comments. `rules-and-intents.md` sections (The hard list through Evidence, lines 7-141) contain no code-comment rule.

### Area 2: Where comment-type content is recorded outside the code

**Commit messages**:

- Outer test: committed alone as `red(AC-n): <criterion title>` (`plugin/skills/implement/SKILL.md:73`; `plugin/skills/implement_inline/SKILL.md:45`); the title comes from the context package (`plugin/skills/implement/context.md:61`).
- Rewrite: `red(AC-n): <criterion title> (rewrite: <reason>)`, "with the task's beads id on a second message line"; that commit "is the criterion's baseline from then on" (`outer-tests.md:45`). Reflow: `(rewrite: reflow)` (`outer-tests.md:48`).
- Task: "one commit whose message names the task and its beads id" (`implement/SKILL.md:82`; `implement_inline/SKILL.md:54`); no fixed prefix. Workers and test-writers never commit (`task-worker.md:30,63`; `test-writer.md:106`).
- Parked work: `wb-parked <task-id>: <halt kind>` (`plugin/skills/implement/unattended.md:44`).

**Readers that find criteria or tasks through commits**:

- Resume: a task's starting commit and each criterion's latest red commit come from `git log` (`implement/SKILL.md:123`).
- validate_phase: phase start is the parent of the earliest commit naming a phase task id or adding a `red(AC-n)` commit; "criterion ids repeat across plans, so match the title too" (`validate_phase/SKILL.md:61-64`).
- Rename check: `git --no-pager log --format='%h %s' --grep='^red(AC-'`, then `git grep -n -w '<old identifier>'` over test paths (`outer-tests.md:66-67`); `create_tasks/SKILL.md:153` delegates to it. This is the only `git log --grep` in the plugin.
- phase-verifier: `git log --format='%h %s' <start>..<end>`; "commit messages name the task's beads id" (`phase-verifier.md:44`).
- `bd orphans` finds open issues whose ids appear in commit messages (`plugin/skills/validate_project/SKILL.md:66,166`; `plugin/docs/reference/beads-mode.md:54`).

**Beads records and fields**:

- Posting: write a scratch file, then `wb-records put <id> --file <path>`, which posts and reads back (`plugin/scripts/wb-records:600-610`; `plugin/scripts/README.md:134,141`). `put` enforces no field schema; `post`/`manifest` enforce record-name first lines for verifier records (`README.md:146-149`).
- Worker report `worker report:` (`task-worker.md:67-73`): what was implemented, files, tests passed, commands, issues encountered, beads status, assertion seen failing, support files, setup files. Pre-existing bugs, performance concerns, and out-of-task behavior go under issues encountered (`task-worker.md:54`). No criterion-id field.
- Test-writer report (`test-writer.md:73-83`): Mode, **Criterion id**, files, per changed test (what it pins, the break it catches; for a rewrite the differential and shapes not claimed; for a proxy `Proxy:` the proxy, what it stands for, its known false hits), red run, changes to earlier tests, pushback, conventions, status.
- Coordinator records (`plugin/skills/implement/records.md:9-32`): `red <sha>: <assertion line>`, `rewrite: AC-n ...`, `rewrite: planned`, `not claimed: AC-n <file>: <cases>; accepted by the user's reply`, `fingerprint:`, `halted:`, `discarded:`, `judged:`, `user reply:`, `stub files:`, `checkpoint-auto:`, `deferred:`.
- Verifier records: `verification report`, `defect ledger`, `test integrity` (`records.md:23`); rewrite report line `Rewrite: <proof>; cases <n>, caught by the rewrite <n>; not claimed: ...; shapes outside the repository: ...` (`plugin/docs/reference/rewrite-verification.md:37`).
- Task descriptions carry `Serves: AC-n` (`plugin/skills/create_tasks/templates.md:131-139`), read by worker and verifier (`task-worker.md:17`; `task-verifier.md:19`).
- tasks.md Implementation Notes and Implementation Discoveries, and `discovered-from` issues, explain deviations to phase-verifier (`phase-verifier.md:34,48`). `bd remember` holds persistent knowledge (`implement/SKILL.md:104`).
- No record field exists for file:line citations of production code. Test review findings are filed as issues titled `Test review: <verdict> <file:line>` (`records.md:34-41`).
- Attempt or workaround history has no record of its own; the nearest are `discarded:` (a halted task's discarded attempt, `records.md:30`), `halted:` (`records.md:29`), the worker's issues encountered and assertion seen failing, and the test-writer's changes to earlier tests and pushback.

### Area 3: Test-comment forms in force, and who reads them

| Form | Required at | Same content in a report or record | Who reads the comment vs the record |
| --- | --- | --- | --- |
| Proxy note at the assertion | `test-writer.md:34`; `test-quality/SKILL.md:61` | `Proxy:` entry in the test-writer report (`test-writer.md:78`) | Report: task-verifier and test-reviewer read test-writer reports (`task-verifier.md:20`; `test-reviewer.md:18`). Comment: only whoever opens the test file; no agent is told to read it, and none names the `Proxy:` field |
| Not claimed list beside the assertion | `test-quality/SKILL.md:94`; `failures.md:74` | test-writer rewrite report (`test-writer.md:66,78`); verifier report line (`rewrite-verification.md:37`); `not claimed:` beads record (`failures.md:74`) | Record: verifier leaves accepted cases out of the differential (`rewrite-verification.md:20`) and repeats the search (`outer-tests.md:38`); checkpoint report lists the list and who accepted each case (`implement/templates.md:46`; `implement_inline/templates.md:71`). Comment: the in-code copy |
| Exception rationale | `test-quality/SKILL.md:15` (one of several allowed places; `.claude/wb/testing.md` Choices also serve, `SKILL.md:21`) | Reviewer names the exception and rationale in its report | Reviewer reads the comment as the exception's source |
| Invariant in a docstring or comment | `test-quality/SKILL.md:90` (reviewer rule, not a writer requirement) | none | Reviewer reads it when judging Remove |
| Derivation comment on a pinned literal | `test-quality/SKILL.md:92` (form of a suggested fix) | none | Test-writer applies it later |

The Not claimed content can therefore exist in three places at once: the code comment, the report, and the beads record.

### Area 4: What review steps and scripts inspect

**task-verifier** (`plugin/agents/task-verifier.md`; opus): scope stated at line 10 ("the tests pass, the changes stay within the task, nobody bent a test to go green, and the tests that claim to guard a criterion fail when the criterion is broken"; "code style, architecture, and refactoring suggestions belong to review"). Steps: `## Step 1: Tests, Scope, and Sanity` (line 29; bullets **Run the task's tests**, **Scope**, **Sanity** at 31-33), `## Step 2: Test Integrity` (line 35), `## Step 3: Criterion Protection` (line 69), `## What Fails a Task` (lines 166-181). The TODO/FIXME check is the only comment-like item.

**diff-reviewer and review_diff**: the agent reviews "the production code the range changes", reads tests without reviewing them, and skips documentation and plan files (`plugin/agents/diff-reviewer.md:15`); "Advice with no trigger is not a finding" (`diff-reviewer.md:28`). Lenses are a fixed array:

```javascript
// plugin/workflows/review_diff.js:37-42 (shape)
const LENSES = [
  { key: 'unshown input', ask: '...' },
  { key: 'failure partway', ask: '...' },
  { key: 'other callers', ask: '...' },
  { key: 'loose ends', ask: 'things that must agree and no longer do: ...' },
]
```

Each lens is interpolated into a Find prompt (`review_diff.js:102`) and run in parallel (`:100-104`); counts derive from `LENSES.length` (`:185`, `:203`), while `meta.phases[0].detail` says "four reviewers" (`:6`) and `plugin/skills/help/SKILL.md:243` says "Four". Verify runs one opus `wb:diff-reviewer` per issue, default 4, capped 1-12 (`:29`, `:141-153`). review_diff is a workflow file with no skill directory; `implement/SKILL.md:105` tells the person to run it after the last phase.

**test-reviewer and test-auditor** (both preload test-quality): test-reviewer steps `### 1.` to `### 5.` plus opt-in mutation (`test-reviewer.md:26-79`) and `## Blocking` kinds (`:83-96`); test-auditor steps `### 1.` to `### 4.` (`test-auditor.md:36-48`). The rubric's Part 1 has five "Can this test fail?" items (`test-quality/SKILL.md:25-33`), Part 2 four property groups (`:35-61`), and `reference.md:32-41` six custom heuristics. No item checks whether a comment is accurate, stale, or present.

**phase-verifier and prover**: phase-verifier reads `git diff --name-status` and `git log` for the phase and reads hunks only to decide whether a task's file carries an unplanned change (`phase-verifier.md:44,47`). prover works "from the criterion, not from the code" (`prover.md:11`). Neither refers to code comments.

**Scripts and hooks**:

- `plugin/scripts/test-integrity` (966 lines, test files only): reports changed tests, outer-test identity, added skip markers (regex on added lines, `:172-177`, `:781,790`, which would also match such a word inside a comment line), deleted definitions (`:181-186`), undeclared changes. `mechanical_of` classifies `whitespace`, `reorder`, or `comment-header`; `header_end` treats blank lines and lines starting `#`, `//`, `--`, `;;`, or single-line `/* */` as the leading comment block, ending at directive-like lines (shebang, magic comments, build constraints, pragmas) (`:690-770`). "A comment changed below the first code line, or a new leading line that is code, is null" (`plugin/scripts/README.md:102`). With `--allow-mechanical` such a file moves to `cleared_mechanical`, whose hunks task-verifier must read (`task-verifier.md:55`).
- `plugin/scripts/lint` and `lint-hook`: markdown only (`lint-hook` acts on `.md` paths, line 19).
- `plugin/hooks/wb-prime.sh` (SessionStart, PreCompact) and `beads-drift-check.sh` (SessionEnd): no code inspection.

## Architecture Documentation

**Competing patterns and stated rules** (facts only, both sides):

- Where a proxy or Not claimed note lives: as a code comment (`test-writer.md:34`; `test-quality/SKILL.md:61,94`), in the test-writer report (`test-writer.md:78`), and as a `not claimed:` beads record (`failures.md:74`). Each location is required by its own line; no rule chooses one.
- Citation form: `file:line` in about 60 places (for example `plugin/agents/codebase-analyzer.md:3`, `plugin/docs/reference/documentarian-philosophy.md:24` "every claim carries a `file:line` reference", `task-verifier.md:85`), and heading or anchor references elsewhere (`test-quality/SKILL.md:17` citing `rules-and-intents.md#conflicting-guidance`; `plugin/skills/explore_design/SKILL.md:235` "locate sections by their headings"). Both forms are used in plan documents and reports, not prescribed for code.
- Script documentation: header comments in each script (`plugin/scripts/wb-records:3-47`, `plugin/hooks/wb-prime.sh:2-10`) and `plugin/scripts/README.md` describe the same behavior; `docs/plans/2026-11-13-consolidation/tasks.md:78` records that "the header comment and README list follow" a script change.
- Stated rules on conflicts: `test-quality/SKILL.md:17` and `rules-and-intents.md:104` (Conflicting guidance) order what the plan's design settled, then the stated rule for a new test; `plugin/agents/pattern-finder.md:116` reports both sides without choosing.

**Current patterns found**:

- The plugin's own scripts use comments as header and usage blocks, function contracts, and why-notes; no TODO, FIXME, or history comments appear in scripts or hooks.
  - Example: `plugin/scripts/wb-records:3-47` (purpose, `Usage:`, "Integrity, not authorship" at 47)
  - Example: `plugin/scripts/test-integrity:699-707` (why directive-like lines end the comment header)
  - Example: `plugin/hooks/wb-prime.sh:2-10` (`Contract:` and `Override:` lines)
- An earlier audit recorded comment-related findings: F17, "Repo-root path in shipped skill code comments will not resolve in an install" (`docs/audits/2026-09-29-prompt-audit/D-ops.md:192`), and a question about the accuracy of a `wb-prime.sh` header claim (`D-ops.md:217`).

**Component connections**:

- test-writer → beads → task-verifier, test-reviewer: test-writer posts its report (`test-writer.md:85-90`); verifiers read it (`task-verifier.md:20`; `test-reviewer.md:18`).
- coordinator → git → resume, validate_phase, rename check: `red(AC-n)` commits written at `implement/SKILL.md:73`, read at `:123`, `validate_phase/SKILL.md:61-64`, `outer-tests.md:66`.
- task-worker → beads → task-verifier, phase-verifier: worker report and file-list records (`task-worker.md:28,67-73`), read at `task-verifier.md:20` and via Implementation Discoveries at `phase-verifier.md:34`.

**Conventions observed**:

- Agents are markdown files with frontmatter under `plugin/agents/`; skills are `plugin/skills/<name>/SKILL.md` with supporting files; reviewers never edit (disallowed tools or read-only instructions on diff-reviewer, prover, test-auditor, test-reviewer, phase-verifier).
- Testing: see Testing Conventions below.

## Testing Conventions

- **Frameworks and versions**: shell test runners for scripts (`tests/test-integrity/run.sh`, `tests/wb-records/run.sh` with a `tests/wb-records/fake-bd` stub) and a Node runner for the workflow (`tests/review-diff/run.mjs`); a separate TypeScript suite for the wb-status mod (`mods/wb-status/tests/*.test.ts`), run command not found. markdownlint via `plugin/scripts/lint`.
- **Commands**: fast: `./plugin/scripts/lint` (changed markdown); full: `tests/test-integrity/run.sh`, `tests/wb-records/run.sh`, `node tests/review-diff/run.mjs`, `./plugin/scripts/lint --all`, and `claude plugin validate ./plugin` (`CLAUDE.md` Development Tools).
- **Test file grouping**: one directory per script or workflow under `tests/`; comment-header mechanical cases at `tests/test-integrity/run.sh:423,517,519,521`. Acceptance-level checks of agent and skill prose: none exist; `claude plugin eval` is named in `CLAUDE.md` but no eval suite is in the repository, and `docs/plans/2026-06-10-wb-eval-harness/` is a design discussion.
- **Levels and harness per boundary**: script-level tests against git fixtures and a fake `bd`; no harness exercises an agent's written output. `docs/how-testing-works.md:266` notes the verifier's evidence is blind trials on a small fixture.
- **Fixtures vs factories**: fixture repositories built inside the shell runners; `fake-bd` stub for beads.
- **Seams and mocking patterns**: `tests/wb-records/fake-bd` replaces `bd`.
- **Skip markers**: none found.
- **Test-quality linters and profilers**: markdownlint with MD013, MD033, MD036, MD040 relaxed (`.markdownlintrc`); none for code.
- **Mutation tool**: none installed in this repository (agents use `wb-plant-defect` in target repositories).
- **Services the suite needs**: git, bash, node; no database.
- **Profile**: no profile (`.claude/wb/testing.md` does not exist; it is generated per user repository by `/wb:testing-profile`, `docs/commands-reference.md:509`).

## Outside Research and Discussion

Gathered 2026-12-12 by web search and page fetch. "Read" means the page or abstract was fetched; "snippet" means only a search summary was seen. Dates are as shown on the pages.

**Studies on comments as model input**:

- Comment Traps (arXiv 2512.20334; FSE 2026; abstract read): defective commented-out code in context raised defect rates in GitHub Copilot and Cursor output by up to 58.17%; explicit instructions to ignore it cut defects by at most 21.84%.
- The Working Set of a Coding Agent: Coherence Debt (arXiv 2608.16630; read, about 100k of 129k characters): across Claude Code, Codex CLI, Aider and OpenHands, agents followed a written standard over contradicting working code in 39 trials, even when the standard prescribed the worse practice; a stale standard gave 0% better-practice decisions and a correct one 100%. Stated limits: small cells (n=3-12), the conflicting-source finding was not pre-specified.
- CodeCrash (arXiv 2504.14119; NeurIPS 2025; abstract read): misleading natural-language context (comments, hints) dropped output-prediction accuracy by 23.2% on average across 17 models, 13.8% with chain of thought.
- On the Impact of Code Comments for Automated Bug-Fixing (arXiv 2601.23059; ICPC 2026; abstract read): comments present in training and inference raised accuracy up to 3x; comments describing the implementation helped most; the comments were LLM-generated.
- Talking to Itself While Coding (arXiv 2609.09242; abstract read): comments from passing solutions raised pass@1 by 17.2%; comments written for a different problem lowered it by 20.8%; comment frequency did not predict pass@1.
- Context Rot in AI-Assisted Software Development (arXiv 2606.09090; position paper; abstract read): staleness in CLAUDE.md, AGENTS.md and .cursorrules; a README consistency checker found stale code references in 23.0% of 356 repositories.
- Comment/code inconsistency detectors (snippets): CCISolver (arXiv 2506.20558), CARL-CCI (arXiv 2512.19883), DocPrism (arXiv 2511.00215), DocChecker (arXiv 2306.06347), and test-execution checks of LLM-generated comments (arXiv 2406.14836).
- Comments agents generate: no study measuring what-versus-why comments in agent output was found; arXiv 2608.12355 lists excess comments (redundant documentation, comments about what changed) in a patch taxonomy (snippet).

**Vendor guidance**:

- Claude prompting best practices (platform.claude.com, read): sample prompt under "Overeagerness": "Don't add docstrings, comments, or type annotations to code you didn't change. Only add comments where the logic isn't self-evident."
- Anthropic blog, "The new rules of context engineering for Claude 5 generation models" (2026-07-24, read): the earlier Claude Code system prompt said "In code: default to writing no comments. Never write multi-paragraph docstrings or multi-line comment blocks — one short line max."; the newer wording is "Write code that reads like the surrounding code: match its comment density, naming, and idiom."
- Claude Code best practices (code.claude.com, read): no code-comment guidance.
- awesome-copilot "self-explanatory code commenting" (community instruction file, read): "Comment only when necessary to explain WHY, not WHAT"; lists obvious, redundant, and outdated comments to avoid.
- Cursor, OpenAI Codex, AGENTS.md: no official comment wording found.

**Practitioner discussion** (anecdotal):

- DoltHub, "Delete comments" (2026-05-13, read): "A bad or stale comment is worse than no comment"; 9,359 comment lines removed and 193 restored, with agents reported to do better afterward (self-reported).
- openstation.blog experiment (2026-10, read via mirror): about 168,000 comment lines removed, three runs per branch with Claude Code; same quality, 22% fewer tokens on a small task; the author notes single runs could support opposite conclusions.
- yage.ai write-up of a Google study on stale TODOs (2026-11-11, read; the write-up is AI-generated and the study itself was not read): sessions sidetracked by stale TODOs took 70% more steps and 77% more tokens; 41% of detours pointed at closed tickets.
- Tian Pan, "AI comments rot faster than code" (2026-04-26, partly read): "the comment is not documentation. It is a paraphrase of the code at write-time."
- Claude Code GitHub issues (snippets): comments reappearing despite instructions (#61305, #65961), removal of needed docstrings (#52808, #22530).
- No source specifically documenting workaround comments being carried forward by agents was found.

**Classic guidance**:

- Ousterhout, Stanford CS190 notes (read): "Comments should describe things that are not obvious from the code"; "Document each thing exactly once: don't duplicate documentation (it won't get maintained)"; "Put documentation as close as possible to the relevant code".

## Code References

- `plugin/agents/test-writer.md:34` - proxy note as a comment at the assertion
- `plugin/agents/test-writer.md:73-83` - test-writer report fields (Criterion id, `Proxy:`, shapes not claimed)
- `plugin/skills/test-quality/SKILL.md:15,61,90,92,94` - comment-bearing rules in the rubric
- `plugin/skills/implement/failures.md:74` - accepted Not claimed cases added to the test comment and posted as a record
- `plugin/agents/task-worker.md:27,53,67-73` - refactor step, scope constraint, worker report
- `plugin/skills/tdd-discipline/SKILL.md:41-59` - GREEN and REFACTOR rules (no comment guidance)
- `plugin/agents/task-verifier.md:29-33,166-181` - step structure, TODO/FIXME sanity check, auto-fail list
- `plugin/workflows/review_diff.js:37-42,100-104` - lens array and parallel Find phase
- `plugin/agents/diff-reviewer.md:15,28` - production-code scope, trigger rule
- `plugin/skills/implement/outer-tests.md:45,66-67` - rewrite commit format, red-commit search and identifier grep
- `plugin/skills/implement/records.md:9-41` - coordinator record prefixes, review-finding issue titles
- `plugin/scripts/test-integrity:690-770` - comment-header mechanical classification
- `plugin/skills/review-prep/SKILL.md:158` - commented-out code row

## Similar Implementations

**Example from `plugin/agents/task-verifier.md:33`**, the one existing content check on comment-like markers:

```markdown
- **Sanity**: the build or check command from the conventions, if any; leftover debug statements and TODO or FIXME markers in the changed files.
```

**Example from `plugin/workflows/review_diff.js:102`**, how a lens becomes a reviewer's task:

```javascript
`Find. ${RANGE} Lens: ${lens.key}. Look only for ${lens.ask}. At most 6 findings.`
```

The same "named check, one line of what to look for" shape is used in:

- `plugin/skills/test-quality/reference.md:32-41` - six custom heuristics as a bullet list
- `plugin/agents/test-reviewer.md:83-96` - Blocking kinds, each with a `fix:` tag

## Open Questions

Questions that require resolution before proceeding are tracked in beads, not in this document. None were filed by this research; the questions below concern what does not exist yet and are for design.

## Next Steps

Based on the research findings:

1. No acceptance-level harness for agent or skill prose exists in this repository (`claude plugin eval` named, no suite present); design needs to say how a criterion about what agents write in comments will be observed.
2. The model's current default comment behavior comes from the Claude Code system prompt ("match its comment density"), which wb does not control; design needs to account for that baseline.
3. Review the research document.
4. Run `/wb:create_design docs/plans/2026-12-12-agent-code-comments` to create design decisions.
