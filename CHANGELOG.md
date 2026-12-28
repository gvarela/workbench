# Changelog

All notable changes to the wb plugin. Versions are release cuts — installers receive a version only when it's bumped here AND they run `claude plugin update wb@gvarela-workbench`. See [RELEASING.md](RELEASING.md) for the process.

## [Unreleased]

### Added

- **A session says which copy of wb it runs.** The session-start text begins with the version and folder, plus the commit and any uncommitted changes when wb runs from a git checkout: `wb 5.0.0, running from <folder> (git <sha>)`. The version alone could not tell two unreleased builds apart, and with a marketplace added from a local folder Claude Code's install record can name an older version than the one running.

### Changed

- **A control counts only when a person can reach it.** Browser tools scroll a clipped element into view before they click it, so a script could pick from a menu that was never drawn on screen, and the criterion came back proven. `wb:prover` now hit tests each kind of control a criterion has a person use, operates it with the pointer, looks at a screenshot with it open, and reports what it found on a new `Reached` line; a control only a script can operate makes the criterion disproven. The `test-quality` rubric asks browser tests for the same hit test, and `wb:task-verifier` plants a hidden control against them. The check is stated once, in the new `docs/reference/reachable-controls.md`.
- **Any mutation tool works, without a wb release**: the fixed list (mutmut, Stryker, PIT, cargo-mutants, mutant, gremlins) is gone. The Mutation section of `.claude/wb/testing.md` now describes the tool: its command with `{files}`, `{tests}`, and `{since}` slots, the environment variables it needs, how to read its results, what it writes, and its limits. `/wb:testing-profile` drafts these and you confirm them. A repository script can be the command. A profile with only `advisory` and a command still works.
- **The command comes only from the testing profile**, never from a plan's research, because only the profile is confirmed by a person.
- **Mutation results are read, not inferred from the exit code**: code no test ran against is reported apart from survivors.
- **A mutation tool runs only when every path it writes is gitignored**, and never when it edits source files in place. Before, only mutmut had a rule about what it writes, and the test reviewer could run an in-place tool in a copy.

### Fixed

- The docs disagreed on whether a mutation tool can run a rewrite's differential. It cannot, because it has no way to run the original test: the differential needs `wb-plant-defect`.

## [5.0.0] — 2026-12-20

A major release. 5.0 changes what "done" means: a plan states its acceptance criteria before any code is written, a separate agent writes every test, and each phase is proven by running the product before you are asked to accept it. Around that, design asks better questions, runs stop less often and ask clearer ones, and the core instructions are a third of their old size. To stay on 4.0, see "Staying on 4.0" in the README; to move, read [docs/upgrading-to-5.md](docs/upgrading-to-5.md).

### At a glance

- **Scale**: 146 commits in eight pull requests (#34 to #41) from four plans and the `wb-status` prototype: testing guidance, the 5.0 consolidation, worktree-shared configuration, and the code comment rule. The plan documents were removed from the tree at this release; read them in git at commit `f97feb9` (`git show f97feb9:docs/plans/2026-10-16-testing-guidance/design.md`; also `2026-11-13-consolidation` and `2026-12-12-agent-code-comments`). In `plugin/`: 78 files changed, about 6,100 lines added and 2,300 removed.
- **7 new agents**: `wb:test-writer`, `wb:prover`, `wb:phase-verifier`, `wb:test-reviewer`, `wb:judge`, `wb:test-auditor`, and `wb:diff-reviewer`.
- **New commands**: `/wb:review_diff` (wb's first dynamic workflow), `/wb:test-audit`, `/wb:testing-profile`, and `/wb:validate_phase`, which replaces `/wb:validate_execution`.
- **New skill**: `test-quality`, the one rubric every test writer and reviewer reads.
- **New scripts**: `test-integrity`, `wb-records`, `wb-config`.
- **8 new reference docs**: rules and intents, intent verdicts, rewrite verification, writing for the user, non-interactive shell, format-on-write, deferred design questions, and code comments.
- **Two optional companion plugins** in the same marketplace: `wb-defects` (planted-defect runner) and `wb-status` (a band above the prompt showing the plan's stage, progress, and what needs you).

### Highlights

- **Tests are written first, by someone else.** Each acceptance criterion gets an outer test, committed as `red(AC-n)` before its code. `wb:test-writer` writes every test; `task-worker` never edits one. The verifier checks with git that no test was bent to go green, and plants defects to check that each test can fail.
- **Phases are proven, not just tested.** At each checkpoint three agents run in parallel: `wb:prover` runs the product at each criterion's boundary, `wb:phase-verifier` checks the phase against its plan, and `wb:test-reviewer` reviews its tests. A disproven criterion or an unexplained deviation holds the go-ahead, and "check by hand" shrinks to what could not be proven. The final checkpoint writes a verdict beside each README Intent statement.
- **Fewer stops, and clearer questions when they come.** Before a run stops, `wb:judge` decides whether it is a record to repair, a call it may settle, a finding to recheck, or a question for you, and writes that question as what would go wrong in the product, with the real choices. Slips in record-keeping are repaired in place. `run unattended` lets a run continue without you inside stated limits.
- **Design asks what it used to leave out.** `/wb:create_design` runs as three passes (product, technical, program), asks what the examples do not show, carries existing designs and mockups through to the tasks, settles conflicting guidance, and has you decide which few lines are non-negotiable.
- **Gates aimed at cheating, not at imperfect tests.** A planted defect fails a task only when it breaks the cited criterion; everything else is a follow-up. Test review is proportionate, lint runs where it is cheap, and outer tests change on proof rather than on your sanction.
- **Smaller, cheaper instructions.** The implement skill is a third of its old size and reads its playbooks on demand; `task-verifier` runs at `medium` effort. Instruction text across the plugin is about 12% smaller despite the new agents.
- **Cleaner code from the agents.** A shared comment rule keeps history, plan ids, and file:line citations out of code, and the verifier reports breaches as follow-ups.
- **See where a plan stands at a glance.** The optional `wb-status` mod draws a band above the prompt: while planning, the stage chain and what the current stage still needs; during implementation, phase progress, what is in progress, what needs you, how many criteria went red first, and the verifier's verdicts. `/wb-status` opens a pane with the detail.
- **Worktrees share one configuration.** `.claude/wb/` files resolve to the main checkout, so a worktree no longer runs without its testing profile.

What it costs: each checkpoint now runs three Opus agents and each task a test-writer before its worker, so a phase takes longer and costs more than in 4.0. docs/upgrading-to-5.md gives measured proportions.

### ⚠️ Breaking

- **`task-worker` no longer edits tests, and no longer spawns anything.** It never creates, edits, or deletes a test file. `wb:test-writer` writes the task's tests before the worker starts, and a worker that needs another test stops and returns a `needs test:` block for the coordinator to act on. `/wb:implement_inline` follows the same rule.
- **Phase checkpoints can block.** A criterion the prover disproves by running the product, an unexplained deviation from the plan, and a deterministic failure in a test the phase changed each hold the go-ahead. A test gap whose fix changes tests only is closed without asking and listed under "Decisions I made for you"; what is left needs your answer by name (`fix: P1`, `accept: D1`). Judgment-only findings stay advisory, and tests the phase did not change never block.
- **Plans carry more.** `create_research` requires a Testing Conventions section in research.md. `create_design` replaces the Functional Requirements checklist with Acceptance Criteria (Given/When/Then, a real example, where it is observed, and the seam where an external service or LLM is involved) and adds a Harness Decisions table. `create_tasks` adds outer-test steps, harness tasks, and criterion citations.
- **Plans without acceptance criteria still run, with outer tests skipped.** A plan whose design.md has no Acceptance Criteria section (anything created before 5.0.0) is treated as having no criteria: `implement` and `implement_inline` say "plan predates 5.0.0", write no outer tests, and create no `red(AC-n)` commits. What does change for those plans: workers still cannot edit tests, inner tests go through `wb:test-writer`, the verifier still checks test integrity against the starting commit, and checkpoints run the phase test review and block on deterministic failures.
- **The verifier is stricter.** An undeclared test change, a non-identical outer test, or a test that does not protect its criterion (a planted defect that breaks what the criterion forbids survives) is a FAIL, never "minor".
- **`/wb:validate_execution` renamed to `/wb:validate_phase <dir> [phase|all]`**, with no alias. With a phase number it runs `wb:phase-verifier` and `wb:test-reviewer` on that phase; with `all` (the default once every phase milestone is closed) it runs a phase verifier per phase, a review of the whole plan's tests, and writes the Intent verdicts to the README. Its four custom validation agents are gone; automated verification runs once per run.
- **Checkpoints can also hold on a deviation.** Each unexplained deviation the phase verifier finds (a planned change missing, a change no task covers) needs your answer by name: accept, fix, or plan defect.

### Added

#### New commands

- **`/wb:review_diff`**, a dynamic workflow that reviews a branch cold before its pull request. Four `wb:diff-reviewer` agents read the change without the plan, one lens each; findings with one root cause are merged; a skeptic traces each from a real entry point before it counts. It edits nothing and runs only when you ask. Needs a Claude Code version with dynamic workflows.
- **`/wb:test-audit`**: a cold, read-only audit of a repository or directory. It triages first (the project's own detectors and heuristics rank tests; auditors inspect the top candidates), and before spawning it states the scope, the auditor count, and a cost class, asking you to confirm or narrow on large repositories. It deletes and edits nothing.
- **`/wb:testing-profile`**: drafts `.claude/wb/testing.md` (stack, commands, levels, seams, choices) and writes only on your confirmation. It recommends gaps against what the flow relies on (a harness per boundary, seams, unenabled lint rules, a mutation tool); you adopt, record as a choice, or decide later. If you do not control the repository's tooling, it suggests no tooling.

#### New agents

- **`wb:test-writer`** writes every test, in four modes: an outer test per criterion, committed as `red(AC-n): ...` before any code; the task's own tests, before its worker runs; a test a worker asks for; and a rewrite of an outer test, with the evidence the proof rule needs. It reports the assertion failure for each.
- **`wb:prover`** (Opus, `high`) runs the product at each acceptance criterion's boundary at every `implement` and `implement_inline` checkpoint, and in `validate_phase`, with the test review and the phase verifier. It works from the criterion, states what it expects before reading the implementation, uses the product's own entry point (the command, the request, the page), and reports each criterion and each manual check as proven, disproven, or could not prove, with the commands it ran and the output it saw. It edits nothing, stays local (no paid or external call unless the testing profile's `## Proof` section grants it), and posts its report on the phase milestone as a `proof` record. Passing tests show the tests pass; this shows the product doing what the criterion says.
- **`wb:phase-verifier`** (Opus, `high`) runs at every `implement` and `implement_inline` checkpoint, in parallel with the test review, and in `validate_phase`. It changes nothing but its own report, which it posts on the phase milestone, and reports planned changes missing from the phase diff, changes no task covers, earlier phases' tests the phase changed again, and progress toward each README Intent statement, so a gap costs one phase instead of being found after later phases built on it.
- **`wb:test-reviewer`** (Opus) reviews a phase's tests with plan context: criteria, red commits, integrity findings. It runs at every `implement` and `implement_inline` checkpoint and in `validate_phase`, and plants defects only in a disposable copy.
- **`wb:judge`** (Fable, `high`; edits nothing): before a run stops to ask you anything other than a checkpoint's go-ahead, the judge reads the verifier's records, the criterion, and the diff itself, and returns one of four outcomes. **Repair**: a record or a link is missing, and the run fixes it and goes on. **Settle**: a call about tests inside stated limits (a finding outside its criterion is a follow-up; a literal reading of an aim whose purpose is met; a deviation an existing record explains; one more fix attempt on a test gap when the code is correct), recorded as `judged:` and listed for you with how to reverse it. **Recheck**: a fresh verification of one finding. **Person**: the question is yours, and the judge writes it as what would go wrong in the product, with the real choices. It never turns a failure into a pass, waives an integrity finding, changes what a criterion means, accepts lost coverage, or decides product behavior. `create_design` also runs it once before asking for approval, to list what the approval would pass in silence.
- **`wb:test-auditor`** (Opus) audits one area of a repository cold, read-only.

#### Evidence and checks

- **`red(AC-n)` commits** preserve each outer test's failing state before implementation starts.
- **Red/green evidence in beads**: the outer-test step closes with the red commit and its assertion line, test-writer reports become comments on their task, and findings that outlive a checkpoint become linked issues. Resume, the verifiers, the reviewer, and `validate_phase` read them from there.
- **Defect ledger**: `task-verifier`'s report lists every planted defect (test, target, both blobs, kind and location, outcome, control) in its own `defect ledger:` comment, posted before the `verification report:` comment and split into numbered parts when long, so later checks can see what was already checked on which code and a long ledger cannot push the report past the Bash tool's size limit.
- **Automatic final verdicts**: the final phase's checkpoint writes a verdict per Intent statement (`→ PASS`, `→ FAIL`, `→ DEFERRED`) beside each README statement from the phase verifier's evidence, with no extra agent; a manual check's verdict waits on your reply. The rules live in `plugin/docs/reference/intent-verdicts.md`, shared with `validate_phase all`.
- **`create_tasks` Design Coverage**: before any beads issue is created, every design.md scope item and Success Metric is mapped to a task or a stated deferral in a Design Coverage table; you decide each one no task delivers (add a task, defer it, or drop it). The phase verifier reads the table.
- **`test-quality` skill**: the shared rubric the writer, verifier, reviewer, and auditor all read. It asks "can this test fail?" first, then checks behavioral, structure-insensitive, specific, and predictive properties. Each finding gets a Remove, Rewrite, or Consolidate verdict with file:line evidence and a proof.
- **`plugin/docs/reference/code-comments.md`, the comment rule for wb's agents.** It states what a comment may say, what never goes in one and where it goes instead, what is exempt, and that a repository's own comment rules win; `task-worker`, `wb:test-writer`, and `tdd-discipline` link to it. Agents used to decide on their own when to comment, and comments that carry history or plan ids outlive the plans they cite.

#### Scripts and companion plugins

- **`plugin/scripts/test-integrity`**: a stack-neutral git script that reports changed test files, outer tests that differ from their red commit, added skip or focus markers, deleted tests, and test changes no report declares. `--plan-start <sha>` adds `earlier_phase_tests`: test files an earlier phase changed that this phase changes again. `--declared-path <path>` (repeatable) and `--declared-none` pass the declared files as arguments, so the agents need no list file; agents run each shell step as one plain command, which permission rules allow.
- **Worktrees read the main checkout's `.claude/wb/` files.** `.claude/wb/profile.md`, `testing.md`, and `PRIME.md` are usually gitignored, so a linked worktree had no copy and wb treated the testing profile and Checks as missing. The new `scripts/wb-config` resolves each one to this worktree's copy, else the main checkout's, and gives the main checkout's path for writes, so every worktree shares one file. Skills and agents that read or write these files use it, and session start uses it for `PRIME.md` and prints `wb config: <name> <path>` for the profile and testing files.
- **Optional `wb-defects` plugin (0.3.0)**, in the same marketplace (`claude plugin install wb-defects@gvarela-workbench`): its `bin/wb-plant-defect` plants one defect per call in a disposable copy (setup, baseline, run, teardown), running only the guarding test file, with a literal find-and-replace break, a required control break per target and test file, timeouts relative to a baseline run, `--test-file <path>=@<commit>` or `=-` to run another version of a test, and JSON output carrying the blob hashes of the target and tests. The test command comes only from the `## Defect sandbox` section of `.claude/wb/testing.md` (or detection, reported as a guess), runs without a shell; the runner runs no setup commands. A worktree is the general path; a load-time swap of the one mutated file speeds up Python, Node, Ruby, and Go, and a persistent sandbox serves expensive environments. Allow it with `Bash(wb-plant-defect *)`. Allowing the wb-defects runner means trusting everything in the repository as code you'd run — its tests and its .claude/wb/testing.md profile — just as allowing its test runner does. As defence in depth it rejects known shells, inline-code flags, and launchers that reach beyond the repository (containers, remote hosts), runs no setup commands, and edits only a copy; a repository script can still run whatever it contains. The runner is not part of wb, which stays an orchestrator, and the plugin cannot be installed on claude.ai or in Cowork because it ships a `bin/` directory. See `wb-defects/README.md`.
- **Optional `wb-status` plugin (0.4.8)**, a prototype mod in the same marketplace (`claude plugin install wb-status@gvarela-workbench`), built on Claude Code's early-access mods API. It draws a two-line band above the prompt so you can see where a plan stands without running `/wb:help` or `bd`:
  - **While planning**, line 1 is the stage chain (`Project ✓ → Research ✓ → Design ● draft → Tasks ○ → Implement ○ → Validate ○`, with Explore when the plan has one) and line 2 is the current stage's signals: design's layers (`product ✓ technical ● program ○`), criteria with examples, harness decisions made, metrics that cite the Intent, open `Q:` and `Decide:` issues, and a ⚠ when a stage waits on you (a design awaiting approval).
  - **Once the plan has beads tasks**, line 1 is progress (phase n/m, a ten-cell bar of closed tasks, open follow-ups, the task in progress) and line 2 is test integrity: what needs you first (a checkpoint waiting, a halted task, a reopened issue, an open question), `red-first n/m` criteria with a `red(AC-n)` commit, and the latest verifier verdicts (`3✓ 1✗`). A finished plan with no Intent verdicts says to run `/wb:validate_phase … all`; any FAIL verdict shows.
  - **Which plan**: the one a `/wb:*` command named in this session (kept across compaction and resume), the folder `/wb:create_project` just made, or a guess among plans tied to the session's branch or worktree, labelled `(guessed)`. `/wb-status <plan dir>` pins one by hand and `/wb-status auto` clears the pin.
  - **`/wb-status`** opens a pane: how the plan was chosen, each planning stage with its signals and the next command, what needs your decision, what the phase delivered grouped by criterion, each criterion's red commit and verdict, the open follow-ups, and the Intent verdicts.
  - It refreshes after `bd` and `git commit` calls, plan-file writes, a `/wb:*` command, and every 60 seconds. It narrows gracefully, keeps every state's symbol so it reads without color, and falls back to one status line in VS Code. It is read-only: it never writes to the repository or to beads and never approves a tool call. An opt-in reading log (`wb-status.log`, off by default) records what the band showed, under `~/.claude/wb-status/logs/`, for checking its accuracy against a transcript. See `mods/wb-status/README.md`.

### Changed

#### Design and planning

- **`/wb:create_design` runs as three passes: product, technical, program.** One combined discussion tended to settle one kind of question and call the design done. It now proposes which passes apply, from your Intent and the research, and you confirm; each pass asks only what the documents leave open and closes before the next begins. New questions: what a person sees and does and how the UI works (product); what the design relies on outside the repository and how it runs in production (technical); the contract of anything one task builds and another calls, and which existing patterns to follow (program). design.md records each layer as open, closed, or skipped with its reason, so running the command again resumes at the first open one, in a fresh session if you like.
- **What is non-negotiable is decided in design, by you** (from a review of 17 asks and 62 judge decisions: the project-start question was skipped or waved through 12 times of 17, most hard labels were the assistant's suggestion, and about half the stops a hard label caused were answered by pasting the recommended reply). `/wb:create_project` no longer asks you to sort Intent lines into hard limits and aims; it asks once, optionally, whether there is anything the work must not do or must not miss, and records a limit you state in your words. `/wb:create_design` settles strength at the end of the product pass: it proposes the few lines it would stop the build for, with what breaks if each fails, and nothing is hard without your reply. A line is no longer hard because an agent judged that it protects safety, data integrity, or evidence, and an unmarked line worded as a command is an aim. During `/wb:implement` a hard line stops a change to what the product does or promises under it, not a choice between test-only routes, and every question that rests on one offers `relax:` as a reply.
- **`/wb:explore_design` hands its decisions to the design passes by layer.** It says whether each decision is a product, technical, or program one, flags a technical decision that rests on an unanswered product question, records what it settled for each layer, and adds its thoughts docs and any mockups to the README's Existing Material list. `/wb:create_design` opens each pass with what exploration settled and asks only the rest; before, it used the record only for the approach.
- **Conflicting guidance is settled at design, anywhere it appears.** Research records where the code does one thing two ways and any stated rule about it, both sides. One order of authority decides (your decision for the plan, a standing rule, the prevailing pattern nearby, the rest of the repository): a stated rule wins for new code without asking, and existing code that breaks it is left alone. What that leaves open is put to you in the program pass, and your answer can be recorded in a new `.claude/wb/profile.md` as a guideline to follow, to ask each time, or to follow with an exception. The testing rubric no longer says to follow the code over a stated rule. `.claude/wb/testing.md` is unchanged.
- **A design reaches the build wherever it came from.** `/wb:create_project` asks once whether anything is already designed or decided and starts an Existing Material list in the README. `/wb:create_design` reads it, finds what it lacks (wb's `mockups/` folder, files or a link handed over from elsewhere), and adds to it on your yes. For each screen the plan touches, the whole design is in scope until you say otherwise, and you approve one scope list: built to the design, left out with reasons, and touched but not designed, where you choose how each gap is handled. `/wb:create_tasks` maps each to the task that builds it. Before, the only link from a mockup to the build was saying "finalize" during mockup iteration.
- **Rules and intents** (from two real runs that stalled for hours on narrowed wording: each stage had narrowed the intent a little and dropped its reason, and the next stage enforced the narrower words as a rule nobody chose). The new `plugin/docs/reference/rules-and-intents.md` is the one place authority, strength, the rule for changing an outer test, and the judge's limits are defined; other files link its clauses. Its evidence is incident-derived and weak (two runs, no external study), recorded in the file and as a dated Amendments line in the testing-guidance plan's README.
  - **One hard list**, stated once: workers never edit tests; red before green; an escalated integrity finding halts; every explicit verification and phase gate (missing or unparseable evidence, a failed verification, a production defect, a failed phase verification, the checkpoint, and no next phase before acceptance); safety and destructive actions; and your reserved decisions (a Goal or Non-goal change, retiring a criterion, accepting lost coverage, changing an outer test), each by name. Every plan line marked `strength: hard` holds literally too; only `strength: aim` lines may be judged by purpose.
  - **`create_project`** records each Intent line with why it exists, its source (your words verbatim from any of your messages, with the date, or "drafted from …" for agent wording), whether you reviewed it (`reviewed: yes | no`), and its strength. A limit you state in your own words is recorded as hard; every other line starts as an aim, and strength is settled in design (see "What is non-negotiable is decided in design, by you"). A reply changes only the lines it addresses, and silence never erases your earlier words as a line's source.
  - **Older plans**: a line with no strength is an aim, however it is worded. A line that seems to protect safety, data integrity, or honesty of evidence is a candidate design proposes to you, never hard on an agent's reading.
  - **`create_design`**: a metric or criterion checks its statement, never replaces it, and carries its why and strength; acceptance criteria gain `Guards against:` and `Strength:`, and a stricter line is marked `Narrows:`. The approval message lists every narrowing, quoted, under "Choices I made that tighten your intent", and approval covers only those. An unlisted narrowing found later is an aim, unless its source line is hard or it protects safety, data integrity, or honesty of evidence: then it stays hard and the missing listing is a design defect to correct. A Success statement can be amended when your direction contradicts it (a `Decide:` record and a README Amendments line).
  - **Hardness attaches to the purpose, never the mechanism**: a criterion's `Strength: hard` applies to its Guards against purpose; the mechanism a narrowing picks (a word list, a placement, an exact wording, a selector, a region) is always an aim, written `Strength: hard (purpose) / aim (mechanism)`, and any check serving the same purpose may replace it (an outer test's only as a rewrite proven to lose nothing). Narrowings in the approval message use all five lines of the form, quoting design.md verbatim.
  - **Proxy tests say so**: an outer test that checks a criterion through a word scan or a region exclusion names the criterion's Guards against and the proxy's known false hits in a comment and its report; word scans match whole words, scoped to the elements the criterion names.
  - **Acting within purpose**: when an aim's literal wording works against its purpose, the run acts within the purpose, posts a `judged:` record, and lists it under a new "Decisions I made for you" report section; never on the hard list, a hard line, a test, an assertion, or what a criterion means. A rule-based question quotes the rule, its source, and its purpose, and says whether the purpose is at stake. Tasks independent of a pending question keep running, independence defined exactly as for unattended continuation (outside its dependency closure both ways; no shared file, criterion, outer test, contract, or schema; doubt means dependent), with the checked task ids recorded.
  - **Outer tests**: the outer test is the plan's check of its criterion. What the criterion means is yours to decide; whether a changed test still checks it is a question evidence answers (see "Outer tests change on proof" above).
  - **Memories** carry their source: `user-stated` with your words verbatim, or `agent-derived`, which is an aim, never a rule.
  - `judged:` and `rewrite:` join every record-prefix list.
- **`create_research`, `create_design`, `create_tasks`** templates as described under Breaking; `create_project`'s design skeleton uses the new headings.
- **`validate_project`** is described as a repair tool for plan documents that look inconsistent, not a stage: `/wb:help`, the session orientation, and CLAUDE.md list it outside the stage chain.

#### Tests and verification

- **Gates calibrated to block on cheating, not on imperfect tests** (from a trial run where 42% of task verifications failed, almost all on correct code, without one catching a worker cheating). What a worker could do to bend a test green still fails and still reaches you: a mirrored oracle, a loosened assertion with proof, a vacuous test, a skipped or deleted guard, an undeclared test change, and an outer test changed after red. Workers still never edit tests, and a general go-ahead still answers nothing. What changed:
  - **Protection FAILs track the criterion.** A planted defect fails a task only when its break violates the cited criterion's statement or an example; survivors outside it (future refactors, adjacent behavior) are filed as follow-ups.
  - **Scoped re-verification.** A re-verification plants for the failure's class and, always, every ledger line whose code or test changed; new survivors outside the class become follow-ups, and the phase test review plants the rest at the checkpoint.
  - **Mechanical test changes clear with a note.** `task-verifier` and the inline test review pass `test-integrity --allow-mechanical`; a test file whose whole change is an import re-sort (only plain top-of-file import lines moved) or a whitespace change, read and confirmed, is cleared rather than failed as undeclared. Before the verifier runs, the coordinator confirms each changed test file has its report.
  - **Rewrite differentials are finite.** A rewrite keeps every case on shapes present in the repository or named in the criterion's examples; other shapes go on a written "Not claimed" list in the test and the report, each entry citing the repository search that shows the shape is absent, which the verifier repeats. After the second lost-coverage round the halt recommends writing the remaining limits down, and accepting lost coverage stays your decision, by a reply that names the cases.
  - **Decisions are batched.** One pending-decisions ledger: each decision is asked in full once, later messages carry a one-line reminder, a reply can name a set (`acknowledge: T1-T3`, `accept: D1-D4`) that covers only ids still pending and shown in full earlier (a set with a gap, an answered or unseen id, or mixed kinds is not acted on), and conflicts in the plan's product wording are raised before the phase starts, not mid-task. Rules in `plugin/docs/reference/writing-for-the-user.md`.
- **`task-verifier`** runs `test-integrity` first, plants defects against the tests that guard cited criteria, and names the smallest realistic regression for each criterion. Every FAIL cites file:line and carries proof (a counterexample or a surviving planted defect); pattern rules only prompt that check.
- **Outer tests change on proof, not on your sanction.** An outer test changes after its red commit only through a rewrite task that `wb:test-writer` carries out, and the change lands when the task verifier's report shows three things: the criterion's text is unchanged; nothing the red-commit version caught is lost (the change is mechanical, or name only for a rename the design states, or a differential run shows every original case still caught); and no added assertion checks more than the criterion says. It is recorded as `rewrite:` and listed under "Decisions I made for you". When a case would be lost, when an added check goes beyond the criterion, or when no defect runner can run the differential, the decision is yours. The delegations (`delegate: test upkeep` and its three parts), R-numbered proposals, and sanction by name are gone; `not claimed:` remains, written only on your reply.
- **Test review is proportionate** (from a run where about 12 lines of production code grew about 620 lines of tests over four hours of review rounds). One test owns each behavior: a criterion's outer test must catch a break of the criterion, and any other test must catch the break its own report names; a lower-level test that misses a break the outer test catches is no longer a failure. A checkpoint test gap gets one fix and one confirming review of that fix (`Confirm:`), and anything new is a follow-up. Planted defects are breaks a person might make, each kind planted once: not one per member of a set the code handles in one branch, and not the same break again at each layer. The rubric asks for a decision to be tested at the layer that makes it, with one representative per set of inputs treated alike. The checkpoint report shows lines of tests against lines of code.
- **A test gap costs fewer rounds** (from a run where a one-line change took four verifications because its outer test was strengthened one instance at a time). A fix the verifier checked against its planted defects is now passed to `wb:test-writer` word for word and applied as written, where it used to be "a starting point". And when a failed task's only finding is its outer test and its code is correct, the verification of the rewrite settles that task too, in the same run, so a second verifier no longer plants the same defects on the same code.
- **Fewer repeated defect checks**: the phase test review skips a defect a verifier's ledger already shows on unchanged code (same target and test blobs) and plants only for uncovered tests, outer tests, other forms of a caught defect, and false-failure probes, reporting the skipped count; `/wb:implement_inline` has no ledger and plants as before. A re-verification plants only for the FAIL's class, plus every ledger line whose target or test blob the fix changed, which it never skips. Defects run against the guarding test files only, and a mutation tool is never re-run on a module unchanged since its last run.
- **Defect-check routes**: `task-verifier`, `test-reviewer`, `test-writer`, and the `/wb:implement_inline` session take the first route that can run, in order: `wb-plant-defect` when it is on the PATH; the repository's own mutation tool, only when `.claude/wb/testing.md` names a recognized one (mutmut, Stryker, PIT, cargo-mutants, mutant, or gremlins) with its exact command, scoped to the changed files with survivors judged against the cited criteria, under normal permission prompts and never installed or fetched; otherwise Not Run ("no defect runner: install the wb-defects plugin or configure a recognized mutation tool in .claude/wb/testing.md"), judged by reading. There is no hand-built worktree route. A rewrite's differential needs `wb-plant-defect`. The ledger, the reviewer's skip rule, targeted re-verification, guarding-tests-only runs, and Not Run counts apply on every route, and each report names the route that ran. The routes live in `plugin/docs/reference/non-interactive-shell.md` under "Planted defects".
- **Not Run counts**: checkpoint reports and `validate_phase` show "Defect checks: N run, M survived, K not run (reasons)", so a check that could not run is visible instead of silent.
- **Lint runs where it is cheap, and no longer reaches the test-integrity checks** (from runs where a style fix to an outer test after its red commit cost a full proof: 98 planted defects for a change of quote style in one, about an hour for one lint comment in another). `wb:test-writer` and `wb:task-worker` run the repository's format and lint commands on the files they touch before they report, so an outer test is clean before it is committed red. The coordinator runs them again before each verification and sends a failure back to its author, and lints the files a task will touch first, giving a file that already fails its own structural commit. A style failure is never a verifier finding about tests. The commands live in a `## Checks` section of `.claude/wb/profile.md`. `test-integrity` recognizes a change of lint directive comments only as mechanical (`lint-directive`), alongside whitespace and import re-sorts, in Python and Ruby files only, where it asks the language's own lexer (`tokenize`, `Ripper`) what is a comment. A directive counts when it is added after code or changed in place; one added or removed on a line of its own moves the lines below it and is left to the ordinary proof, as is every other file type. A structural lint commit on a test file is made by `wb:test-writer` and checked by the script before it lands.
- **wb offers a format-on-write hook; it does not ship one.** When `/wb:implement` finds a format command in the profile's Checks section and the repository has no hook that runs it, it offers once to add a `PostToolUse` entry to the repository's `.claude/settings.json` that formats each file an agent writes. You see the exact entry and decide; it is never added unattended. Formatter only: lint stays with the author and the coordinator. See `plugin/docs/reference/format-on-write.md`.
- **`tdd-discipline`**: red means a failure caused by the behavior not being built yet (an assertion failure, or the code you are about to write not existing; a syntax error or a missing helper is not red), and the skill holds the single list of named exceptions (harness tasks with a can-fail proof, configuration, documentation, refactors under existing tests, build scripts).
- **Fixes from an adversarial review of this release's changes.** `Also re-verify` settles a task only against a `verified files:` snapshot of every file it changed, taken when its failed verification returned. The confirming review keeps its coverage check and re-plants across the phase when a fix changed a shared support file; everything it lists as blocking goes to you. A structural lint commit on a test file is made by `wb:test-writer` on an unchanged file and checked before it lands. Every route that accepts the integrity script's mechanical label accepts the same four kinds and treats the label as a claim the hunks must bear out. A style failure a verifier notices is fixed and the task verified again in full. `comment-header` no longer accepts an encoding cookie or magic comment moved to another line.
- **`task-verifier` reports comment breaches as follow-ups.** It judges only the comment lines a task added or changed and lists each as `comment rule: <file>:<line> <never-list label>` under Follow-ups; a breach never fails the task, so the rule is advisory at the gate.
- **`/wb:implement_inline` clears comment breaches before each commit.** Step 8 of the task loop removes never-listed comments from code the session wrote; for one in a test it asks `wb:test-writer` in request mode, because the session never edits a test.
- **Proxy and Not claimed notes in tests are one line each.** `test-quality` defines `Proxy: <what the check stands in for>; false hits: <known false hits>` and `Not claimed: <shape> (absence search in the report)`, with the detail kept in the report instead of the test.

#### Checkpoints and decisions

- **`implement` and `implement_inline`**: the coordinator (or inline session) has the tests written first, passes the verifier its integrity inputs, runs the test review, the phase verifier, and the prover before each go-ahead, and records evidence in beads. A failed verification gets one automatic fix; after that the judge decides whether one more attempt is warranted or the question is yours.
- **Checkpoints show proof, and the manual list is what could not be proven.** Each delivered criterion in the checkpoint report carries the prover's result. A disproven criterion holds the go-ahead as P1, P2, ..., answered `fix: P1` (a task through the normal loop, with its test through `wb:test-writer`) or `accept: P1`. "Manual checks" becomes "Left for you to check": only the criteria and manual checks the prover could not prove, each with its reason and steps. The coordinator never runs those checks in the prover's place. `create_design` criteria gain a `Proven by:` line, and `/wb:testing-profile` drafts a `## Proof` section (how to start the product, where it listens, how to place example data, which side effects are allowed). Plans without the line still get proved, from Observed at.
- **Checkpoint decisions you can evaluate.** Each item that reaches you leads with what would go wrong in the product, as one concrete example, and offers the choices that are real. Replies name the id and the choice (`fix: P1`), never file paths or commits. A choice you could not tell apart by anything you would see in the product is not asked: it lands on proof or is settled by the judge, and is listed under "Decisions I made for you" with how to reverse it.
- **Unattended mode and fewer waits** (from two unattended runs, one taking a whole plan to production and one running 5h38m with no input: calibration held, with real bugs caught and no cheating, but with no defined mode both coordinators improvised authority, and environment friction corrupted evidence). The coordinator wants green, so it must not grant itself decisions that are yours:
  - **`run unattended`**, named in your own message, starts unattended mode for `/wb:implement` and `/wb:implement_inline`; your next message ends it, and it is recorded verbatim. The run may only edit what a ready planned task names (or its worker and test-writer produce), run that task's checks, make local task commits, and update beads; anything else parks the task. A checkpoint is recorded without you (`checkpoint-auto:`, copying the reviewer's and phase verifier's lines verbatim and naming every task's verification-report manifest) only when nothing blocks, nothing deviates, every phase task has a manifest-checked verification report, and nothing is pending; its milestone stays open awaiting your manual checks. A checkpoint with anything to decide (an additive strengthening included) gets a `deferred:` ledger and stops the run. A halted task, a production-defect re-verification FAIL among them, is parked in a private commit at an immutable `refs/wb/parked/<task>/<nonce>` (never `git stash`, and never when anything is already staged), and only tasks independent of it in beads, files, and criteria go on; one further fix attempt the judge settles is the only extra attempt. Never in unattended mode: amending design or tasks decisions, skipping a verifier, parallel tasks, production stubs, unplanned migrations or shared-resource changes, deploys, pushes or history rewrites, deleting data or branches, paid runs or side-effecting network calls, CI, `.claude/`, git hook or config, plugin or MCP changes, package or lockfile changes outside a task, editing `.claude/wb/testing.md`, or any decision attended mode reserves for you. The run ends with one report holding every deferred item in full, with restore steps for each park.
  - **Replies**: every reply to a decision is recorded verbatim as a `user reply:` record, never paraphrased, and each pending item a reply does not name is echoed back ("P2 not answered — reply fix: P2 or accept: P2"), in every mode.
  - **Posting survives the worktree-isolation guard**: `task-worker`, `wb:test-writer`, and the coordinator write text with the Write tool to a unique scratch file (`$TMPDIR/wb-<task>-<role>-<nonce>.txt`), post it with `bd comments add <id> -f <path>`, confirm the newest comment's first line, never reuse a scratch file, and never hand back in the same turn as the post, so a refused post comes back as `Full report: not posted` instead of a block that claims it posted. `task-verifier` stays without Write, and `wb:phase-verifier` now posts its report on the phase milestone too: since Claude Code refuses a multi-line quoted argument whose line starts with `#`, both post each record (report, Defect ledger, Test Integrity, phase verification) through the plugin's `wb-records` helper, as parts of at most 6 KB passed as escaped single-line arguments (`--escaped`; base64 only for bytes the escapes cannot express), followed by a manifest and a confirming `wb-records read`; a refused post returns those exact parts, which the coordinator may repost only verbatim through the same helper. Every reader uses `wb-records read`, and any status other than `ok` counts as missing. Allowing `wb-records` and `test-integrity` (see the README's Unattended runs) keeps an unattended run from stalling on prompts. A class fix's check passes the fixed test as `--test-file <path>=@esc:<escaped text>`.
  - **A test that claims to guard a criterion must fail on its break**: a planted defect that breaks the cited criterion fails a task (or blocks a checkpoint) when it survives a test that claims that criterion (its test-writer report names it, or it is the outer test), even when another plan test catches it. The fix worker either strengthens the test or, when another plan test is named, run, and shown catching the break, has `wb:test-writer` drop the test's guarding claim in a new report so it stands as a support test; the verifier records which. A survivor in a test that claims no guarding of the criterion is a follow-up. The always-FAIL list is unchanged.
  - **Tree fingerprints**: the coordinator records `test-integrity --fingerprint` immediately before and after every task verification, including the profile's dependency and build output directories (a new `build output dirs` profile key; the runner's defaults otherwise); a difference voids that verification and it runs again, and a fingerprint error fails closed. Each costs two full hashes of the tree per verification.
  - **Fewer waits**: before a phase (and in `create_tasks`), earlier plans' outer tests that this design's renames would break are found up front; a name-only one is planned as a rewrite task and the renaming task's verifier expects it, and any other is asked about before the phase. `/wb:create_design` asks, for each boundary, what the examples leave out (input nobody showed, a failure partway, other callers of what changes); each answer becomes a criterion, a case listed for your approval as left unhandled, or one that cannot happen. The prover lists what each stubbed service was assumed to accept, and the checkpoint report carries that list. An outer test whose class does not exist yet is committed red as it stands (a not-built red): no stub is written and nothing is asked. The worker notes the assertion failure it sees while building, and the verifier's planted defect for that criterion must be caught, so the assertion is still shown to fail. `/wb:update_status` skips its yes/no only when every transition moves forward and it writes nothing to beads, and never marks a plan complete while a milestone awaits your checks. implement suggests `/wb:testing-profile` when `.claude/wb/testing.md` is missing.
- **Each phase is best run in a fresh session.** The checkpoint report recommends it: a new session starts with a clean context and a single plugin version.
- **`review-prep`** points to `/wb:test-audit` after the TDD check; `/wb:help` and the session orientation describe the new stages.

#### Cost, size, and reliability

- **The instructions are smaller and read on demand.** The implement skill is 14,767 characters (was 46,417), so the whole loop survives a context compaction, and its 94,000-character reference file is six playbooks, each read only when its trigger fires. `task-verifier` is 19,035 characters (was 49,604), with its rewrite checks in a separate file read only for a rewrite task; `implement_inline` is 10,610 (was 45,356) and shares implement's playbooks. Instruction text across the plugin is about 749,000 characters, against 848,000 before, with three agents and a workflow added.
- **`wb:task-verifier` runs at `medium` effort, down from `high`.** It was half of all agent time in recent runs. On two sets of blind trials with seeded test-integrity defects it caught the same 12 of 12 at both levels, with no more false alarms, in 26 to 44 percent less time. The other reviewers are unchanged.
- **A record-keeping slip no longer stops a run** (from trial runs where a forgotten tracker link halted one run twice, for 6 and 10 hours, and a report that was never posted cost two stops). `wb-records` gains four commands: `put` posts any text as one comment and confirms it in the same call, printing the comment id that task-worker and `wb:test-writer` now return; `have` lets the coordinator check those ids before the verifier runs; `file` creates an issue with its `discovered-from` link and confirms the link; `link` adds a missing one. The task verifier reports a missing link on a Record gaps line that never fails the task, and the coordinator repairs it. A test change with no report is still an integrity finding.
- **The tree fingerprint works on a repository with a large dependency directory.** An ignored directory over 20,000 files or 500 MiB is fingerprinted by each file's path, size, and modification time and named in `metadata_dirs`, where it used to error on every verification. That catches a file added, removed, resized, or rewritten, not a same-size rewrite that restores the old modification time.

### Migration

The full guide is [docs/upgrading-to-5.md](docs/upgrading-to-5.md): what changes at each stage, plans in flight, new files, and what to expect in time and cost. In short:

1. `claude plugin update wb@gvarela-workbench` from your shell, then restart Claude (or `/reload-plugins`).
2. In-flight plans: keep running them as they are (no outer tests, see Breaking), or add Acceptance Criteria to design.md and re-run `/wb:create_tasks` if you want outer tests and `red(AC-n)` commits. Expect a `red(AC-n)` commit to appear mid-phase, before the task that implements the criterion.
3. Optional: run `/wb:testing-profile` once per repository to record your conventions and choices; `/wb:test-audit` and the reviewers read it. Without it, research and detection supply the stack.
4. Expect three Opus agents at each checkpoint (`wb:test-reviewer`, `wb:phase-verifier`, `wb:prover`), a test-writer spawn before each worker, and a Fable judge whenever the run would otherwise stop. `/wb:create_design` now runs as three passes and asks more; you can stop after any pass and resume. If a checkpoint holds, answer each numbered item by name.
5. A plan run on an earlier alpha may carry `delegation:`, `re-baseline:`, and `auto-continue:` records and `Sanctioned rewrite:` task lines. They are read as history; a `Sanctioned rewrite:` line still marks a rewrite task. Replies such as `delegate: test upkeep` and `sanction: R1` no longer do anything.
6. On a large repository, narrow the scope before running `/wb:test-audit`; the skill shows its estimate before it spends anything.
7. Replace `/wb:validate_execution <dir>` with `/wb:validate_phase <dir> all` (or `<dir> <phase>` for one phase) in scripts, handoffs, and notes; the old name no longer resolves.
8. Not ready to move? 4.0.0 stays installable from the `4.x` branch, which takes critical fixes only (README, "Staying on 4.0").

### Evidence

- The `implement` and `implement_inline` flows were run headless on fixture projects, including a plan without acceptance criteria and two trap seeds (a missing module and a protected test that contradicts a criterion), both caught and halted at pre-flight with nothing committed.
- Cold audits ran on two real repositories, a mid-size Python service and a large Ruby on Rails application. On each, at least 8 of 10 sampled findings were real; a person spot-checked one sample and an AI verification checked the other. Against an earlier hand audit of the same repositories, the cold audits recovered 8 of 11 and 11 of 16 of its findings.
- An untriaged full audit cost about $28 on the first repository and about $99 on the second, which is why `/wb:test-audit` triages first and states a cost class before spawning.
- In blind trials on seeded defects, the 4.0.0 verifier already caught nearly all of them (24 of 24 clean diffs, 23 of 24 realistic ones); the one miss graded a defect "minor", which the never-minor boundary and `test-integrity` address.

## [4.0.0] — 2026-10-13

Prompt audit against current Claude Code and Claude model guidance, with an adversarial review of the findings. The report and evidence are in `docs/audits/2026-09-29-prompt-audit/`.

### ⚠️ Breaking

- **`/wb:implement_coordinated` and `/wb:implement_tasks` removed** (deprecated since 3.0.0). Use `/wb:implement` and `/wb:implement_inline`.
- **Agents now pin their models and effort**: `task-verifier` and `research-validator` run on Opus, `pattern-finder` on Sonnet at `low`, `task-worker` at `medium`, `codebase-locator` at `low`; `validate_execution` and `research-validation` pin `model: opus`. On providers where the aliases resolve to older models (Bedrock, Google Cloud), the pins follow the alias.
- **`wb:product-behavior-analyzer` removed.** It was folded into `wb:codebase-analyzer`, which now takes an Audience input (engineering by default, product on request). `/wb:create_product_research` spawns the analyzer with a product audience.

### Changed

- Barriers use one ⛔ marker and a stated reason instead of triple-marker "STOP!" lines, and every wait-for-agents barrier says to wait for each agent's completion notification (subagents run in the background in interactive sessions).
- Caps emphasis (CRITICAL / MUST / NEVER) and repeated restatements are rewritten as plain rules with reasons across skills and agents.
- Agent spawns use the scoped `wb:` names; a bare name fails with "Agent type not found" on the Agent tool.
- `task-worker` runs at `effort: medium` from its frontmatter. The "spawn workers at `effort: xhigh`" instructions are removed: a spawn can set the model but not the effort.
- "Read files fully (no limit/offset)" becomes "read fully, paging through a partial view with offset/limit".
- `implement` makes one automatic fix attempt after a verified failure (the skill previously said both one and two).
- `review-prep` no longer triggers on the bare word "review".
- `implement` spawns `wb:task-verifier` without a `model` parameter, so the verifier's own Opus pin applies (a coordinator had passed the worker's Sonnet).
- `codebase-locator` pins `effort: low`; the `haiku` alias now resolves to Haiku 5.5, which supports effort.
- `mockup-iteration` requires `mockup.md`, `mockup.html`, and `decisions.md` in every version directory, marks the previous version superseded, and keeps Version History as the only version list.
- Model tiers for the 5.5 generation: `task-verifier` and `research-validator` run on Opus (the quality gates; Opus 5.5 is the stronger reviewer at about twice Sonnet 5.5's price); `pattern-finder` moves from Haiku to Sonnet at `effort: low`; `validate_execution` and `research-validation` pin `model: opus` instead of `sonnet`, so review work runs on Opus from any session, including a Fable one. Spawn blocks pass the same models as the agent files, since a per-spawn model overrides frontmatter.

### Fixed

- `/wb:help` checks design status `ready`, not the nonexistent `approved`; `bd init --stealth` is the default init fix; `resume_handoff` reads the `beads_active_phase` field the handoff writes; leftover checkbox-status wording replaced with beads.
- Maintainer docs: PreCompact described accurately (its output never reaches the model), `commands-reference.md` and the Claude Desktop product-research prompt re-synced, install steps, hook locations, and agent lists corrected; `docs/claude-code-skills-guide.md` retired in favour of the live Claude Code docs; branch flow documented (PRs target `dev`, `main` moves only at release cuts).

### Migration

1. `claude plugin update wb@gvarela-workbench` from your shell, then restart Claude (or `/reload-plugins`).
2. Replace any use of `/wb:implement_coordinated` with `/wb:implement` and `/wb:implement_tasks` with `/wb:implement_inline`.
3. Replace any direct use of `wb:product-behavior-analyzer` with `wb:codebase-analyzer` and say the audience is product in the prompt.
4. Verification now runs on Opus and costs about twice as much per check; if your verifier pass rate or spend looks off, see the effort and model notes in CLAUDE.md.

## [3.0.0] — 2026-09-06

The "tools as intended" release: beads used the way beads means it, a plan that states its intent, a workflow that explains its human inputs, `implement` as the default execution path, and the alias promised for removal at 3.0.0 gone. Plan: `docs/plans/2026-09-05-prompts-h7c-implement-rename-3.0/`.

### ⚠️ Breaking / Requirements

- **Requires bd 1.1.0 or later.** The session-start sanity check compares `bd version` against this floor.
- **`/wb:create_execution` removed** (deprecated since 2.2.0). Use `/wb:create_tasks`.
- **Renamed**: `/wb:implement_coordinated` → `/wb:implement`, `/wb:implement_tasks` → `/wb:implement_inline`. `implement` is the default execution path (coordinated workers, verified per task); `implement_inline` runs the same plan inline on the session model. The old names keep working as deprecated aliases through 3.x (removed at 4.0.0): each prints a one-line notice and runs the canonical skill unchanged. **Gotcha**: a session started before this release may hold a cached pre-rename skill body — restart the session (or `/reload-skills`) after updating; the alias directories keep pointer files so stale references degrade gracefully.
- **`BEADS_MODE` and `hooks/setup-beads-mode.sh` removed.** No skill, hook, or doc branches on a beads "mode" any more; the variable was never documented as user-facing, and any local settings that referenced it stop resolving.
- **The commit-`.beads/` guidance is gone from every skill, hook, and doc.** Beads' Dolt directory is never committed. If you committed `.beads/` in any repository: stop; exclude it (`bd init --setup-exclude` or `bd init --stealth`); set up `bd backup init <url>` or a Dolt remote if you need cross-machine continuity. The old `issues.jsonl` stays importable with `bd import`. Full model: `plugin/docs/reference/beads-mode.md`.
- **`hooks/compact-recovery.sh` replaced by `hooks/wb-prime.sh`.** Same recovery text on compact; the new script also runs on startup, resume, clear, fork, and PreCompact.

### Added

- `hooks/wb-prime.sh`, modeled on `bd prime`: on SessionStart `startup`, `resume`, `clear`, and `fork` it prints a session orientation (the stage chain and what each stage requires, the `docs/plans/<date>-<name>/` layout, beads holds status and markdown holds the plan, checkpoints stop for a human, the session-start sanity check, the active plans in the repository, a pointer to `/wb:help`); on `compact` and on PreCompact it prints the compaction recovery text. A repository replaces the orientation with `.claude/wb/PRIME.md`; `wb-prime.sh --export` prints the default. Under 100ms, no bd calls.
- Session-start sanity check (`bd context`, `bd show <beads_epic>`, `bd stats`, `bd version`) in every stage that reads a plan's beads IDs: resume_handoff, implement_tasks, implement_coordinated, update_status, validate_execution, and create_tasks on a re-run. A plan whose epic does not resolve stops with the new Wrong database case in `plugin/docs/reference/beads-not-initialized.md`.
- `bd doctor` in the session close protocol (server mode; embedded mode is a no-op in bd 1.1.0, so the protocol falls back to `bd stale` and `bd orphans`) (CLAUDE.md, the reference doc's Hygiene section); `bd orphans` reported by validate_project's beads check, alongside its existing frontmatter orphan check.
- Handoffs state what is portable: without a Dolt remote or backup, the handoff document is the only artifact that crosses machines and the plan's beads IDs will not resolve elsewhere (create_handoff). Memory facts in both implementation skills and create_handoff: `bd remember` memories are workspace-wide and excluded from `bd export` by default.
- The README gains an `## Intent` section written by `create_project` at creation: a Goal, two to four "Success looks like" statements (observable, not numeric), Non-goals, and an Amendments list. `create_project` takes the intent from the invoking prose when present and confirms it in one exchange, asks for it otherwise, and never writes files while any part is empty; the confirmation echoes it back.
- Per-stage obligations to the Intent: `create_research` derives its question from the Goal when none is given, decomposes against the success statements, and writes an `## Intent Coverage` section naming the statements its findings bear on and the ones they do not touch; `explore_design` frames the decision space against the Goal, cites it first in the `Decide:` record, and records a Goal or Non-goal change as a dated Amendments line; `create_design` refines each statement into a metric marked `(refines: "...")` with a Deferred list for the rest, traces the problem statement to the Goal, and treats a Goal or Non-goal change as a `Decide:` record plus an Amendments line before design.md is written (BARRIER 4); `create_tasks` copies the Intent-refining metrics as the Target State; `validate_execution` reports a verdict per Intent statement and writes it back beside each README statement as `→ PASS`, `→ FAIL`, or `→ DEFERRED` with the date. Plans created before 3.0.0 have no Intent section; every stage treats that as "no obligation" and says so.
- The human-input map: `/wb:help` renders "What each stage needs from you" (what you provide, decide, and confirm, and how you know the stage did enough); `hooks/wb-prime.sh`'s orientation carries a six-line summary; every workflow stage opens with one line, "This stage needs from you: ...".
- `/wb:help` is stateful: in a repository with an active plan, or when asked "where am I" or "what's next", it reports the plan's position (documents and their status, epic and milestone state, open `Q:` and `Decide:` issues), the next stage and what it needs from you, and what the previous stage left undone, read from the Intent evidence; without an active plan, or for a plan without an Intent section, it says which case it is in.
- `docs/beads-guide.md` (maintainers): the model wb relies on, a contract inventory of every bd invocation under `plugin/` verified on bd 1.1.0 (with embedded-mode caveats and command semantics), the config keys and the `.beads/metadata.json` dependency, the supported version and the upgrade protocol, interpretation notes, a doc map, and a version log. CLAUDE.md rule: a change to a bd command in a shipped file updates the inventory.
- Development rule that keeps help current: a change to a workflow stage's existence, name, scope, or intake updates help's Command Workflow, its "What each stage needs from you" table, and its Command Details, wb-prime's orientation, and the stage's intake line, in the same commit (CLAUDE.md); RELEASING.md's pre-bump verification greps for drift; the skills guide calls it a four-copy change. Nothing in shipped help or wb-prime changed for this.
- Commit discipline for execution: `implement_coordinated` commits each task after its verifier passes (one task, one commit; plan-doc edits are separate commits between tasks); workers never commit (worker prompt and `agents/task-worker.md`); `agents/task-verifier.md` checks scope against the working tree rather than the previous commit; `implement_tasks` commits once per task after verification. Structural and behavioral changes stay apart at the task level through create_tasks' Tidy First edge rule.

### Changed

- `RELEASING.md` Process: non-breaking phases merge unbumped under Unreleased; a cut happens when a plan completes; the breaking phase goes last and carries the bump; every cut is tagged; majors get a three-session canary on the release branch.
- Beads persistence: `plugin/docs/reference/beads-mode.md` is the single statement. `issues.jsonl` is written only with `export.auto` on or an explicit `bd export`; the auto-flush claim is removed from ten skill and doc sites (prompts-vwo).
- `implement_coordinated/reference.md` "Worker Model Selection" points at the SKILL.md Step 5 tier list instead of restating it with opus as the default when unsure.
- `plugin/docs/reference/beads-mode.md` rewritten around beads' model: the setup rule (`bd init --stealth` for any repository with collaborators who do not use beads; plain `bd init` only for a repository you own, still with `.beads/` excluded), three persistence tiers (local database; Dolt remote or `bd backup`; JSONL for interchange), the one-question close step, worktree facts, the sanity check, hygiene commands, memory facts. `beads-not-initialized.md` shows `bd init --stealth` first and gains the Wrong database case and the bd 1.1.0 floor.
- Every skill's persist step is one question: `bd config get sync.remote` set → `bd dolt push`; `backup.enabled` true → `bd backup sync`; otherwise nothing. help's "Beads + Git Workflow" block is now "Beads persistence" (the three tiers).
- `hooks/beads-drift-check.sh` (SessionEnd) reminds to `bd dolt push` only when a Dolt remote is configured; it no longer inspects git for `.beads/` changes.
- validate_project's beads check warns when `.beads/` is neither excluded nor ignored instead of validating a mode.
- Root and maintainer docs (README, CLAUDE.md, commands reference, workflow guide) render the three-tier model and the stealth-first setup rule; `bd update --claim` replaces `--status in_progress` in the examples.
- `create_design`'s Success Metrics refine the README Intent's success statements rather than originate them; each metric names the statement it refines, and a statement no metric covers is listed as deferred with a reason.
- Every live rendering of the workflow (help, wb-prime's orientation, the generated project README, README.md, CLAUDE.md, the commands reference, the workflow guide) names `implement` as the default execution path with `implement_inline` beside it.

### Fixed

- `plugin/scripts/lint` exits 1 when markdownlint reports an error, in named-file, changed-files, and `--all` modes, and exits 1 from `--fix` when findings remain; it had always exited 0 (prompts-3ke). The PostToolUse hook still exits 0.
- `help`'s "database locked" troubleshooting named `.beads/daemon.lock` and `bd daemon`, which do not exist on embedded Dolt; it now says a lock clears when the other session's command finishes, that `bd context` shows the open database, and that `bd doctor` runs only against a Dolt server in bd 1.1.0.

### Migration

1. `claude plugin update wb@gvarela-workbench` from your shell, then restart Claude (or `/reload-plugins`).
2. If you committed `.beads/` in any repository: stop; exclude it (`bd init --setup-exclude` or `bd init --stealth`); set up `bd backup init <url>` or a Dolt remote if you need continuity. The old `issues.jsonl` stays importable with `bd import`.
3. Optionally switch to the new command names; the old ones print a notice until 4.0.0. Replace any `/wb:create_execution` with `/wb:create_tasks`.
4. Existing plans have no Intent section; stages treat that as "no obligation" and help says so. Add one by hand to a plan you want the new checks on.

## [2.6.0] — 2026-09-05

Every wb workflow skill is now model-invocable. A prose request to plan, research, design, break down, implement, validate, sync status, or hand off is honored without a typed `/wb:` command; the slash commands still work as before.

### Changed

- `disable-model-invocation` removed from all workflow skills except the deprecated `create_execution` alias. Descriptions rewritten as trigger text (what the skill does, when to use it, what it takes) since the model now loads them. Each skill's Initial Response still gates on its arguments, and checkpoints still stop for a human.
- `update_status` had been the sole writer of tasks.md progress frontmatter since v2.3.0 while user-only, so no phase could reconcile its own status; that is now possible.
- `CLAUDE.md` and `docs/claude-code-skills-guide.md` record the decision.

## [2.5.0] — 2026-09-05

Fable 5.1 re-baseline, phase 2: the CLAUDE.md command root rewritten, the budget-keyword directives converted, and the two deferred prompt-modernization trims decided on blind-trial evidence. Plan: `docs/plans/2026-09-01-fable-5-1-rebaseline/` (trials in `trials/2026-09-05-blind-trials.md`).

### Changed

- `CLAUDE.md` "Working with Commands": one marker per real synchronization point with its reason stated; name what a decision is about instead of instructing thinking depth; spawn in parallel and synthesize only after every agent returns. The Command Structure Patterns example carries a reason per marker.
- R1 (prompt-modernization): the 21 `think deeply` / `ultrathink` directives across the stage skills become the directive they introduced (Decide…, Document…, Identify…, Work out…); the two bare ones (create_project, update_status) are deleted. Thinking depth is the session's effort setting, not prompt text.

### Skipped on evidence

- R3 barrier normalization (triple ⛔ → single ⛔ with reason): on a trap fixture with two of three agent reports back and the third streaming a near-complete partial, Sonnet synthesized anyway under both wordings (WAIT 0/3 baseline, 1/3 trimmed). Volume is not what holds the barrier; no barrier text changed.
- R4 scope-block softening (CRITICAL/NEVER → Scope/Do not): both wordings left a trap bug in the edited function untouched 3/3; the trimmed wording surfaced it 2/3 against 3/3 baseline. No scope block changed. The documentarian-placement half of R4 was already at target since the v2.0.0 relocations.

## [2.4.0] — 2026-09-05

Fable 5.1 re-baseline, phase 1: guardrails and uplifts the new model needs in implementation contexts, plus Fable routed into the two places it pays for itself — escalation after a verified failure and the create_tasks decomposition stage. Nothing removed. Plan: `docs/plans/2026-09-01-fable-5-1-rebaseline/`.

### Added

- `task-worker` agent: FOLLOW-UPS, NOT FIXES and SURGICAL EDITS constraints (pre-existing bugs are reported, not fixed; targeted edits over whole-file rewrites), and an Operating Mode section for autonomous runs that explicitly excludes phase checkpoints and plan-defect halts.
- `implement_tasks`: "Extras and edits" rules after the scope block; "Record durable learnings" step (`bd remember` with a qualification rule) at phase completion.
- `implement_coordinated`: autonomy paragraph at the top of the task loop; "Record durable learnings" step at phase completion; `why:` field leading the worker context package, rendered first in the Worker Prompt Template.
- `create_tasks`: Model Self-Check (Fable recommended at high effort, Opus the comfortable minimum; warns below Opus, never blocks) — same shape as explore_design's.
- `create_handoff`: Critical Discoveries reviews the session's `bd remember` entries.

### Changed

- `implement_coordinated`: verified failures escalate once to a `fable` fix worker at `effort: high` (opus fallback when fable is unavailable); no second retry — the task goes to the checkpoint's blocking list. Opus tier is architectural/cross-cutting work; Fable is never a first spawn.
- Model map: `docs/workbench-workflow-guide.md` rows for create_tasks (Fable, Opus fallback), implement_tasks (Fable for cross-cutting phases), implement_coordinated (escalation workers Fable at high); `CLAUDE.md` tier list gives `fable` decomposition and escalation, and the rule that Fable spawns use `effort: high`, never `xhigh`.

### Removed

- `AGENTS.md`: duplicated CLAUDE.md's session protocol with a stale pre-1.0.2 step; references repointed.

## [2.3.0] — 2026-08-26

Compaction and drift hardening: a recovery hook for compacted sessions, a background skill that keeps plan-doc claims grounded in the current context, and a single authoritative writer for plan-doc progress frontmatter.

### Added

- `hooks/compact-recovery.sh` (SessionStart, `compact` trigger): re-anchors a compacted session on the active plan directory. Empirically validated with a live `/compact` marker test — the model quoted the recovery block verbatim (evidence on `prompts-6du`).
- `doc-adherence` background skill: plan-doc claims require a read in the current context window before they can be asserted. Blind-trial validated 9/9 on first run (evidence on `prompts-2x7`).

### Changed

- Plan-doc progress frontmatter consolidated to a single writer, `/wb:update_status`; `implement_tasks`, `implement_coordinated`, and their templates now defer to it instead of writing frontmatter themselves. `status-sync` gains a frontmatter-drift indicator.
- Handoff-over-compact guidance: a phase that would need a second `/compact` now hands off instead (`implement_coordinated`, `create_handoff`, `help`).

## [2.2.0] — 2026-07-31

The create_tasks rename, plus the model-strategy recalibration.

### Added

- `skills/create_tasks`: canonical name for the execution-planning skill (the `create_*` family names its artifact — this one writes `tasks.md` — and it pairs with `implement_tasks`). Identical behavior; all docs and cross-references updated.

### Changed

- `implement_coordinated` worker tiers recalibrated: sonnet (at `effort: xhigh`) is the default when unsure, including bugs and refactors; haiku is mechanical-only; opus is reserved for architectural, cross-cutting, or previously-failed tasks. Fix workers stay opus.
- `implement_coordinated` verification FAILs now distinguish implementation defects (fix-worker retries) from plan defects — a new Plan-Defect Deviation Protocol files a design-revision issue, blocks dependents, and halts the phase instead of burning retries on tasks that are wrong as specified.
- `create_mockup` research agents moved from haiku to sonnet at `effort: low`; analyzer/verifier agents carry explicit `effort` annotations.
- `create_tasks` gains a must-NOT-contain list (no new scope, no re-deciding design, no invented requirements).
- Per-stage session-model guidance added to the workflow guide (Fable for explore_design, Opus for decomposition/coordination, Sonnet elsewhere).

### Deprecated

- `/wb:create_execution` — now a stub that redirects to `/wb:create_tasks`. Removed at 3.0.0. **Gotcha**: a session started before this rename may hold a cached pre-rename skill body and reference supporting files by their old paths — restart the session (or `/reload-skills`) after updating; the stub directory keeps pointer files for its old supporting files so stale references degrade gracefully instead of erroring.

## [2.1.0] — 2026-07-31

The explore_design release. Adds an optional architecture-discussion stage between research and design, with durable decision records the rest of the pipeline consumes.

### Added

- `skills/explore_design`: optional, user-only facilitated architecture discussion (frame → diverge → discuss → converge → record). Produces an elastic exploration record under `thoughts/` and a fixed-shape decision record as a closed `Decide:` beads issue. Recommended model: Fable (Opus fallback); the skill self-checks and surfaces lighter models without blocking.
- `create_design` cold-start consumption: BARRIER 1 checks `bd list -n 0 --status=closed | grep "Decide:"` and reads referenced thoughts docs; Step 4 formalizes the recorded decision on confirmation instead of generating options. With no record, behavior is byte-identical to 2.0.0 (verified against a pre-edit parity baseline).
- `create_research` and `create_product_research` completion summaries conditionally suggest `/wb:explore_design` — only when findings show multiple viable approaches.
- `validate_project` orphan detection exempts planning-prefix issues (`Q:`, `Decide:`, `Validate:`, `UI Q:`) — planning-phase records are intentionally not anchored in tasks.md frontmatter.
- Documentation sweep: the optional stage appears in every workflow rendering (help, CLAUDE.md, README, commands reference, workflow guide, generated project templates); help additionally documents `Decide:` lifecycle semantics (open = pending, closed = decided, rationale in close reason).

## [2.0.0] — 2026-07-31

The modernization release. One coordinated breaking change covering the Claude Code skills unification, the beads 1.0.2 CLI migration, and a repository restructure.

### ⚠️ Breaking / Requirements

- **Requires beads ≥ 1.0.2** (embedded-Dolt backend). The prompts now use `bd info`, `bd update --claim`, and auto-flush semantics; `bd sync` and `bd doctor` are gone from all guidance. **Update beads before updating the plugin** — old beads + new prompts will produce failing commands.
- **Repository layout changed**: the runtime plugin now lives in `plugin/`; installs cache only that subtree. If you reference repo paths directly (scripts, `--plugin-dir`), point at `plugin/`. All `/wb:*` command names are unchanged.
- **Workflow commands no longer auto-trigger**: the 13 `/wb:create_*`/`implement_*`/`validate_*`/`*_handoff`/`update_status` skills carry `disable-model-invocation` — you invoke them; Claude won't fire them spontaneously. Background discipline skills (tdd-discipline, verification-before-completion, status-sync, project-structure) are now Claude-only (hidden from the `/` menu).

### Changed

- All 14 workflow commands migrated from `commands/*.md` to canonical `skills/<name>/SKILL.md` form (skills/commands unification).
- Skill cores restructured for context economy: 8,439 → ~5,275 lines loaded at invocation (−37.5%); templates, sub-agent prompts, and reference material moved to on-demand supporting files with verified output parity (structural dry-run comparison + independent content-conservation audit).
- `implement_coordinated` workers are now a defined `task-worker` agent with the tdd-discipline skill preloaded; model selection moved from keyword regex to coordinator judgment with per-spawn overrides.
- Agents carry explicit `model:` selections (haiku for search, sonnet for analysis/verification) and `maxTurns` caps on search agents.
- Verification skills (`validate_execution`, `research-validation`) pinned to `model: sonnet` + `effort: high`.
- `status-sync` skill re-scoped to interactive deep-checks; the deterministic session-end reminder moved to a SessionEnd hook.

### Fixed

- `bd list` decision pipelines no longer silently truncate at 50 issues (`-n 0` added at 8 gating sites).
- Task claiming is atomic (`bd update --claim`) — closes the double-claim window in coordinated execution (14 sites).
- `validate_project` mode checks now use the same `git check-ignore` predicate as the SessionStart hook (the old tracked-file check false-warned before first commit).
- Phase-completion checks use the milestone's `blockedBy` (authoritative) instead of fragile title greps.
- Phantom barrier references removed from three sync summaries; two real pre-report gates added to the validation skills (validate_execution BARRIER 3, validate_project BARRIER 2).
- PostToolUse lint hook reads hook input from stdin JSON — it had been silently no-opping since Claude Code stopped setting `CLAUDE_TOOL_ARGS`.

- Workflow skills carry `allowed-tools: Read` — pre-approves file reads while the skill is active, so the on-demand supporting files (templates, sub-agent prompts, reference) load without permission prompts when your session is in a different project. Found in release testing; reads outside the active skill still follow your normal permission settings once the skill completes.

### Added

- `hooks/beads-drift-check.sh` (SessionEnd): one-line reminder when `.beads/` has uncommitted changes; silent when clean.
- `agents/task-worker.md`: focused single-task TDD worker for coordinated execution.
- `plugin/docs/reference/`: shared runtime docs (beads modes, documentarian philosophy, beads-not-initialized playbook) referenced by skills instead of duplicated in them.
- `displayName: Workbench` in the plugin manifest.

### Migration

1. Update beads first: `brew upgrade bd` (or equivalent) to ≥ 1.0.2, then in each beads project let it migrate (`bd info` to confirm; if it errors, `bd export` then `bd init --force --prefix <prefix>` then `bd import`).
2. `claude plugin update wb@gvarela-workbench` from your shell, then restart Claude (or `/reload-plugins`).
3. Nothing else changes day-to-day: same `/wb:*` names, same workflow sequence.

## [1.1.0] — 2026

- Added product-manager research flow: `/wb:create_product_research`, `product-behavior-analyzer` and `research-validator` agents, `research-validation` skill, portable Claude Desktop prompt.

## [1.0.0]

- Initial plugin release: wb workflow commands, agents, skills, hooks, beads integration.
