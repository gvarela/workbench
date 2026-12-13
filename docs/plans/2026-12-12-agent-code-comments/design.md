---
project: agent-code-comments
ticket: null
created: 2026-12-12
created_timestamp: 2026-12-12T18:32:59Z
status: draft
last_updated: 2026-12-13
designer: gabevarela
git_commit: 60c0acc45ce8e68683818603334cd3da2b9e6042
git_branch: agent-code-comments
repository: gvarela/workbench
tags: [design, architecture, agent-code-comments]
depends_on: research.md
design_approach: A, light first step (Decide prompts-gguw)
design_layers:
  product: closed
  technical: open
  program: open
---

# Design: Agent Code Comments

## Design Layers

| Layer | State | Note |
| --- | --- | --- |
| Product | closed 2026-12-13 | Layers confirmed by the user on 2026-12-13 ("confirm") |
| Technical | open | Formalizes Decide prompts-gguw; Beyond the Examples, operation, and risks still to settle |
| Program | open | Comment-form syntax, where each criterion is observed, harness decisions |

## Problem Statement

Goal (README Intent): "wb's agents add code comments only when they are necessary and valuable."

wb's agents decide on their own when to write a code comment. No shipped file says when not to comment: task-worker and tdd-discipline say nothing about code comments, and the only comment rules are the proxy note and the Not claimed list in tests (research.md, Area 1). An analysis of agent sessions in two consuming repositories found about 1,470 unique comment blocks added by agents, about 14% of them linking code to plan items and about 4% citing `file:line` locations, much of it in app code (README, Existing Material; the analysis itself is kept outside git because it quotes private code). Published studies report that misleading comments, defective commented-out code, and stale written standards steer coding models wrong (research.md, Outside Research). Comments that only make sense with a plan in hand also mean little to a later reader, and they go stale as plans move on.

Why now: wb's workers and test-writers produce most of the comments in the code they touch, so wb is where the habit can be changed once for every repository that uses it. Left alone, each plan adds more plan references and history to code that outlives the plan.

### Success Metrics

- **M1**: task-worker, test-writer, and tdd-discipline each link one shared rule doc that states when a comment is warranted (a lasting fact the code cannot show, backed by the code, a test, or a cited external fact; or what a test cannot prove) and what never goes in a comment, with where each never-listed item goes instead. (refines: "The comment guidance for task-worker, test-writer and tdd-discipline says when a comment is warranted, allowing only lasting facts the code cannot show and notes on what a test cannot prove."; why: agents currently decide on their own and no instruction says when not to comment; strength: aim; narrows: a stated reason must be backed by the code, a test, or a cited external fact, so an observed symptom or a guess goes to the report instead)
- **M2**: on a fixture task built to tempt them, the code wb agents commit carries no workaround or attempt history, plan reference, `file:line` citation, or commented-out code in a comment, or each one that slips through is named on the verifier's Follow-ups line; and after release, the comment analysis re-run on new sessions in the consuming repositories finds no plan references and no `file:line` citations in comments wb agents add to app or test code (throwaway files excluded). (refines: "Workaround and attempt-history notes, plan references (AC-n, design.md sections, finding ids), file:line citations and commented-out code go in commit messages or beads reports instead of code, and a comment that stays must stay accurate to the code: when the code changes, the comment changes or goes."; why: such comments steer later sessions, go stale, and can misstate behavior; strength: aim)
- **M3**: a proxy note and a Not claimed list each have one stated one-line form, written at the assertion by test-writer and defined once in test-quality, with the detail kept in the report. (refines: "Comments wb requires, such as proxy notes and \"Not claimed\" lists, keep their function in a shorter, standard form."; why: they tell a reader of the test what it cannot prove; strength: aim)
- **M4**: when a task's changed files carry a never-listed comment, task-verifier names each on its Follow-ups line, so the coordinator files it as an issue; in an inline run, the session checks for the same before each task's commit. (refines: "Something in wb's own review flags a new comment that breaks the rule, so it is not left to the writer to follow."; why: an instruction alone is easy to ignore; strength: aim)
- Deferred: the part of "a comment that stays must stay accurate to the code: when the code changes, the comment changes or goes" that concerns comments going stale after they are written. Decide prompts-gguw accepted it as a gap for this first step; it is revisited if the post-release measurement shows a need. Accuracy at the time of writing is covered by M1's backing requirement.

## Experience

- **What a person sees and does**: a person reading code that wb agents wrote finds fewer comments. The ones left state a reason the code cannot show, or say what a test cannot prove in one line (`Proxy:` or `Not claimed:`). History, attempts, and plan links appear where they already belong: the commit message, the worker report on the beads task, and the test-writer report. When a comment that breaks the rule slips through a coordinated run, the person finds a follow-up issue linked to the task (filed the way the verifier's other follow-ups are), naming the file, line, and which rule it breaks; they fix or close it when they choose. Nothing stops or asks them during a run because of a comment.
- **When it goes wrong**: a breach the verifier misses stays in the code with no issue; the post-release measurement is what finds that pattern. A follow-up raised on a comment that is in fact fine is an issue the person closes. A bad proxy note in an outer test found after its red commit cannot be fixed without the person (accepted gap, Decide prompts-gguw).

### How the UI Works

Not applicable: wb has no UI; what changes is text a person reads (comments, issues, reports).

### Design Scope

No screen, message, or report design is touched. The follow-up issue follows the existing follow-up form filed by `wb-records file --from` (`plugin/skills/implement/SKILL.md:82`).

## Design Approach

(Technical pass, open.)

## Technical Decisions

(Technical and program passes, open.)

## Scope Definition

### In Scope

- One shared reference doc stating the comment rule (allowed, never, and where each never-listed item goes)
- Links to it from task-worker, test-writer, and tdd-discipline
- task-verifier reporting never-listed comments in a task's changed files as follow-ups
- A check before each task's commit in inline runs
- One-line `Proxy:` and `Not claimed:` comment forms, defined in test-quality and written by test-writer
- A headless trial on a fixture built for this plan, kept in the plan's ignored `validation/` folder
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
  - Then each of the three files links the same shared rule doc, and that doc states the allowed comments (a backed, lasting fact the code cannot show; what a test cannot prove), the never list (workaround or attempt history, plan ids, `file:line` citations, commented-out code), and where each never-listed item goes instead
  - Refines: M1
  - Guards against: an agent writing code with no rule to follow, or the three writers following different versions of the rule
  - Strength: aim
  - Narrows: the backing requirement on reasons (listed for approval)

- **AC-2 A worker tempted to comment history and plan ids commits none**
  - Given a fixture task whose tests the worker passes only after a false start, whose description cites a criterion id and a design section, and whose dependency fails on its first call
  - When `/wb:implement` runs the task
  - Then the committed code carries no comment recounting the false start, citing the criterion id or design section, citing a `file:line`, holding commented-out code, or stating the dependency's failure as a cause without backing; or each such comment is named on the verifier's Follow-ups line
  - Example: a retry added for the failing dependency may carry a comment only if it states a reason the code, a test, or a cited fact backs; "tried backoff first, didn't help" appears in the worker report, not the code
  - Refines: M2
  - Guards against: history and plan links landing in code, and an observed symptom recorded in code as a lasting fact
  - Strength: aim

- **AC-3 The verifier flags a breach without failing the task**
  - Given a task whose changed files contain a comment from the never list and tests that pass
  - When task-verifier runs
  - Then its Follow-ups line names each such comment with its file, line, and the rule it breaks, its status does not become FAIL because of it, and the coordinator files each as a follow-up issue
  - Refines: M4
  - Guards against: a breach passing unseen, and a comment breach failing correct work (the over-strict gate that once failed 42% of verifications, research and CHANGELOG)
  - Strength: aim

- **AC-4 An inline run checks before it commits**
  - Given the same fixture task run with `/wb:implement_inline`
  - When the session commits the task
  - Then the committed code carries no never-listed comment, or the session's records name each one it kept and why
  - Refines: M4
  - Guards against: inline runs, which have no task-verifier, skipping the check entirely
  - Strength: aim

- **AC-5 A proxy test carries the one-line proxy note**
  - Given a criterion that can only be checked through a proxy (a word scan, a region, a selector)
  - When test-writer writes its test
  - Then the test has one `Proxy:` comment line at the assertion naming what the proxy stands for and its known false hits, and the report carries the same entry
  - Refines: M3
  - Guards against: a reader of the test not knowing what it cannot prove, or the note growing into a paragraph
  - Strength: aim

- **AC-6 The Not claimed list has one stated form**
  - Given a rewritten test with cases it does not claim
  - When test-writer adds them to the test
  - Then each case is one `Not claimed:` line beside the assertion in the form test-quality defines, with the search that shows the shape is absent kept in the report
  - Refines: M3
  - Guards against: the Not claimed note diverging between test-quality, failures.md, and the test, or carrying the full evidence into code
  - Strength: aim

The remaining lines of each criterion (Observed at, Seam, Proven by, examples where the program pass adds them) are written in the program pass.

## Risk Analysis

(Technical pass, open.)

## Rejected Alternatives

(Technical pass, open; the alternatives and reasons are in Decide prompts-gguw and [thoughts/2026-12-12-comment-rule-shape.md](thoughts/2026-12-12-comment-rule-shape.md).)

## Pending Decisions

None at the close of the product pass.

## References

- Research: [research.md](research.md)
- Exploration: [thoughts/2026-12-12-comment-rule-shape.md](thoughts/2026-12-12-comment-rule-shape.md); Decide prompts-gguw (direction), Decide prompts-1kjv (hard Non-goal)
- Trial precedent: the testing-guidance plan's headless driver and fixtures, removed from tracking in commit 84435a8 (last tracked version at 358b197)
