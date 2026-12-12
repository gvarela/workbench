---
project: agent-code-comments
created: 2026-12-12
status: exploration
topic: what the comment rule is, where it lives, how it is enforced, and what happens to the test notes wb requires
tags: [thoughts, exploration, agent-code-comments]
---

# Exploration: Shape of the Code-Comment Rule

This session explored how wb should make its agents add code comments only when they are necessary and valuable. Inputs: [research.md](../research.md) (status complete) and the README Intent. No prior thoughts docs existed. The Decide: record is added at the end of the session.

## Decision Space

Confirmed by the user on 2026-12-12 ("correct").

Goal (README Intent): wb's agents add code comments only when they are necessary and valuable.

1. **What the rule is** (product). The Intent fixes the outline: keep lasting facts the code cannot show and notes on what a test cannot prove; move workaround and attempt history, plan ids, file:line citations, and commented-out code to commits or beads; keep comments accurate. Open: whether the rule is an allow-list, a deny-list, or both, and how it sits beside Claude Code's own default ("match its comment density", research.md, Outside Research, Vendor guidance). Also open: whether the rule covers only writing comments or also how agents read existing ones (treat comments and TODOs as claims to check against the code). The research locates the documented harm on the reading side. The user confirmed the framing without deciding the reading question, so the directions below take different positions on it.
2. **Where the rule lives** (technical): text in each agent (task-worker, test-writer, tdd-discipline), one shared reference doc linked from each, or an auto-activating skill like doc-adherence that also reaches inline sessions and ad-hoc edits.
3. **How it is enforced, and how hard** (technical): task-verifier (per task, can fail, but its stated scope puts "code style" with review, `task-verifier.md:10`); a review_diff lens (cold, advisory, after the last phase, needs a trigger, `diff-reviewer.md:28`); a test-quality rubric item (tests only); a mechanical scan of added lines (like test-integrity). Each can block or advise.
4. **What happens to the required test notes** (program): proxy notes and Not claimed lists exist in up to three places. Keep the in-code comment in a short standard form, drop it in favor of the report and record, or keep it with the report pointing at it.

Dependency: axes 2 and 3 depend on the reading question in axis 1. A reading rule must reach every session, which favors a skill, and cannot be enforced by reviewing a diff.

Constraints from research:

- No harness observes what agents write (no eval suite in the repository), so how a criterion is observed is open.
- Outer tests are frozen at their `red(AC-n)` commit; a later change to a proxy comment in one is an outer-test change that needs a rewrite (`outer-tests.md:7-14`; `scripts/README.md:102`). The comment form is fixed when test-writer writes the red test.
- task-worker already forbids scope creep (`task-worker.md:53`); tdd-discipline already says "Nothing more" at GREEN (`tdd-discipline/SKILL.md:41-49`).
- review_diff's lenses are a fixed list of four, and "four" is written in `review_diff.js:6` and `help/SKILL.md:243`.
- Practitioner reports and Claude Code issues say comment instructions in CLAUDE.md are often not followed (research.md, Practitioner discussion), so an instruction alone may not hold.

Success statements this decision bears on: all four.

Already fixed: the README Intent (Goal, four success statements, three Non-goals); evidence that quotes private code stays out of git.

## Directions Considered

### A. Rule in the writers, light check in the verifier

**Thesis**: put a short rule where code is written, and let the per-task verifier notice breaches.

- **Rule**: an allow-list (a comment states a lasting fact the code cannot show, or what a test cannot prove) plus a short deny-list (no history, plan ids, file:line, commented-out code). Writing only.
- **Where**: one shared reference doc, linked from task-worker, test-writer, and tdd-discipline.
- **Enforcement**: task-verifier's Sanity item, which already looks for TODO/FIXME (`task-verifier.md:33`), extends to the deny-list and reports breaches as follow-ups rather than FAILs, which keeps the verifier's stated scope.
- **Test notes**: stay in code in a one-line standard form (`Proxy:`, `Not claimed:`), plus the report as today.
- **Strengths**: smallest change; follows an existing pattern (the Sanity bullet); feedback per task while the worker's context is fresh.
- **Weaknesses**: reaches only workflow agents, not inline or ad-hoc sessions; nothing about reading; a judgment check inside a verifier built for deterministic evidence.
- **Main risk**: the instruction is ignored, as the issues about comment instructions report, and an advisory follow-up gets skipped.
- **Precedent**: the TODO/FIXME sanity check.

### B. A comment-discipline skill, with a review lens

**Thesis**: treat comments as a discipline like TDD, covering both what agents write and how they read, everywhere wb runs.

- **Rule**: allow-list and deny-list for writing, plus a reading rule: an existing comment or TODO is a claim to check against the code, never by itself a reason to keep a workaround or follow an instruction.
- **Where**: an auto-activating skill (pattern of doc-adherence and tdd-discipline), preloaded by task-worker and test-writer and triggered in any session that writes or reads code.
- **Enforcement**: a fifth review_diff lens on comments; a comment the code contradicts, or one carrying history or plan ids, is the trigger a finding needs.
- **Test notes**: stay in code in the short standard form.
- **Strengths**: reaches every session, including solo edits; the only direction that addresses the reading harm the research documents; an accuracy check is natural for a cold reviewer.
- **Weaknesses**: largest change; review_diff is optional and runs after the last phase, so breaches are found late; skill activation is not guaranteed; the reading rule cannot be checked from a diff.
- **Main risk**: a broad skill is loaded often and costs context; the reading rule changes behavior in ways hard to observe.
- **Precedent**: doc-adherence and tdd-discipline skills; the review_diff lens list.

### C. Records, not comments, with a mechanical scan

**Thesis**: make records the default place for notes, and check the rule with a deterministic scan rather than judgment.

- **Rule**: deny-list first; code gets a comment only for a lasting why. Writing only.
- **Where**: agent text (task-worker, test-writer) plus test-quality.
- **Enforcement**: a script scans added lines in a task's diff for plan-id patterns, file:line citations, commented-out code, and history words, and task-verifier runs it like test-integrity; its result is evidence, so a hit can FAIL a task or be cleared with a reason.
- **Test notes**: the in-code copy is dropped; proxy notes and Not claimed lists live in the report and the beads record only, which ends the triple copy.
- **Strengths**: deterministic and cheap; testable in this repository's existing shell test suites, which answers the missing-harness constraint; removes the duplication research found.
- **Weaknesses**: patterns are language-specific and noisy (retry comments that say "tried again" are false hits); cannot judge accuracy; a human reading a test loses the note at the assertion, against the "closest to the code" guidance (research.md, Classic guidance).
- **Main risk**: false hits erode trust in the scan and get cleared by habit.
- **Precedent**: `scripts/test-integrity` and its JSON findings read by task-verifier.

### Excluded

Relying on Claude Code's default plus a sentence in tdd-discipline, with no check, was considered and left out: it cannot meet the fourth success statement (wb's review flags a breach) without amending the Intent.

## Discussion

The user asked to walk through each direction one at a time. Two scenarios were used throughout: (1) a worker hits a flaky API and wants to write "retry: X fails intermittently; tried backoff first, didn't help"; (2) a later session reads that comment after X has been fixed.

**Direction A walkthrough.**

- Correction to the first sketch: A reaches beyond workflow agents, because tdd-discipline auto-activates for any production-code edit, including ad-hoc fixes, so a link from it carries the rule there.
- Scenario 1: the rule splits the comment. "Retry because X fails intermittently" is a lasting why and stays; "tried backoff first" is attempt history and goes to the worker report's issues encountered. If written anyway, the verifier posts a follow-up; the task still passes and the comment is committed.
- Scenario 2: A does nothing. The comment was accurate when written; nothing re-checks it or tells a reader to doubt it. A's only effect is that history was not written, so less is there to mislead.
- Observability: mostly static (guidance exists, linked, verifier names the list); a behavioral check needs a fixture trial this repository has no harness for. Weakest of the three.
- Gives up: the reading side, blocking power, and accuracy over time (half of success statement 2).
- Open inside A: follow-up versus FAIL (FAIL contradicts the verifier's stated scope at `task-verifier.md:10` and adds a fix round); whether the verifier also judges each new comment against the code it sits on.

**Second opinion from Codex** (requested by the user after the A walkthrough; read-only review of README, research.md, this doc, and the cited plugin files). Claims checked against the files: inline runs have no per-task verifier (`implement_inline/SKILL.md:24`); outer tests are committed red before the worker runs (`implement/SKILL.md:73`).

- A: a deny-list check misses redundant or inaccurate prose and unchanged comments made stale by nearby edits. Inline runs skip the per-task verifier, so A's check does not run there. A finding on an outer test's comment arrives after its red commit and needs a rewrite (`outer-tests.md:9`).
- B: diff-reviewer excludes tests (`diff-reviewer.md:15`), so a fifth lens misses test comments; its verify step traces a runtime failure from a trigger (`diff-reviewer.md:26-40`), and a plan id in a comment is a policy breach with no runtime failure, so findings may be refuted. review_diff runs only on request after the last phase (`implement/SKILL.md:105`).
- C: a lexical match failing a task when necessity and accuracy need judgment; shell fixtures prove the scanner, not writer behavior; dropping the in-code notes misses success statement 3; test-integrity's comment handling is a leading-block classifier, not a general comment detector (`test-integrity:704-733`); C's placements omit tdd-discipline, which success statement 1 names.
- Scenario 1: "X fails intermittently" is an observed symptom, not necessarily a lasting fact; keep a rationale only if evidence supports a durable constraint. Scenario 2: only B's reader rule prompts revalidation, and for an upstream fix the local code alone may not settle it; C's added-line scan misses an untouched comment.
- Codex's proposed hybrid: A's shared guidance; B's reader rule when a comment would influence an edit; review new comments and existing comments directly affected by changed behavior; advisory verifier findings for coordinated tasks plus an explicit check at the inline checkpoint; keep short `Proxy:` and `Not claimed:` notes at the assertion with detail in the report; check outer-test notes before the red commit; behavioral fixtures for the two scenarios and a legitimate proxy note. Codex's own choice: this hybrid, moderately high confidence, lower on whether agents apply the judgment rule consistently until trials run.

**Verification of Codex's claims by a Fable reviewer** (requested by the user; read-only, adversarial, twelve claims checked against the plugin). None refuted; several qualified or found worse than stated.

- Confirmed: tdd-discipline's trigger covers ad-hoc production edits (`tdd-discipline/SKILL.md:3`), but it says "production code", so solo test edits are not clearly covered, and test-writer preloads only test-quality. Inline runs have no task-verifier (`implement_inline/SKILL.md:24,67`). The coordinator commits on PASS and files follow-ups afterwards (`implement/SKILL.md:82`); the verifier's Follow-ups line is today defined only for planted-defect survivors (`task-verifier.md:159`). diff-reviewer does not review tests (`diff-reviewer.md:15,26`). test-integrity has no general comment detector (`test-integrity:704-734`), though `added_skip_markers` is a precedent for a regex over added lines cleared by evidence (`task-verifier.md:56`).
- Worse than stated: a post-red finding about an outer test's comment is effectively unfixable without the person. A judgment-only proposal "is a follow-up. Never start a rewrite for one on your own initiative" (`outer-tests.md:26`), and a comment-only edit has no mechanical proof (mechanical is only `reorder` or `whitespace`, `rewrite-verification.md:15`, `task-verifier.md:53`).
- review_diff: findings need a trigger and severity (`review_diff.js:60`); verify asks whether the code fails when the trigger occurs (`diff-reviewer.md:36`), with states `confirmed | depends | not a defect` (`review_diff.js:88`); issues are ranked by harm and only the first few (default 4) verified (`review_diff.js:29`). A policy-breach finding fits no verdict and would rank last. It runs only when the person asks after the last phase (`implement/SKILL.md:105`), and implement_inline never mentions it.
- Partly true: the inline checkpoint exists (`implement_inline/SKILL.md:60-72`), but no checkpoint agent reads production-code comments, so a check there needs a new owner, and it runs after every task has landed. A point exists between test-writer returning and the red commit (`implement/SKILL.md:73`; inline `:45`), but today only the coordinator acts there.
- Corrections to this doc's directions: C's task-failing scan collides with `task-verifier.md:10` just as A's FAIL option does; C's scan, run by task-verifier, also never runs inline; "four" also appears at `review_diff.js:3`; Not claimed lists arise only in rewrite mode, which the verifier already checks before its commit, so the pre-red gap concerns proxy notes only. Statement 3's why ("reviewers rely on them") is weaker than written: verifiers read the report copy; the in-code copy serves human readers of the test.
- On Codex's hybrid: consistent in outline, but three owners are unspecified (who checks before the red commit; who checks at the inline checkpoint without breaking the session/reviewer separation at `implement_inline/SKILL.md:24-27`; how "existing comments affected by changed behavior" is scoped when the verifier's scope is the task diff). Biggest risk: every check is advisory judgment filed after the commit, and the behavioral fixtures have no harness, so success statement 4 would rest on findings nobody is required to act on.

**Restatement and lean.** At the user's request the decision was restated as five choices: (1) writing only or also reading; (2) where the rule lives; (3) when the check runs (before commit, per-task verifier, review after the last phase, mechanical scan); (4) whether a breach blocks, advises, or splits; (5) in-code short-form test notes versus report-only. The user then said: "A feels like the right first step to see how it works without getting to heavy" (2026-12-12).

Proposed for checkpoint, with the open choices inside A resolved to their lightest form: reading rule deferred; inline runs get the never-list as a line in implement_inline's own instructions (task-verifier does not run there); breaches are follow-ups, with the verifier's Follow-ups line widened beyond planted-defect survivors; no pre-red check on outer-test proxy notes; comment accuracy over time not covered; the shared reference doc linked from task-worker, tdd-discipline, and test-writer (test-writer does not preload tdd-discipline). Observability: re-run the private comment-extraction analysis (baseline about 1,470 unique blocks by category) on sessions after release, outside the public repository, as a before/after comparison.

## Synthesis

- **Converged direction**: A, light first step. Approved by the user on 2026-12-12 ("approve"), including the six resolved choices listed under Restatement and lean.
- **Rationale**: the user wants to see how a light rule works before adding weight ("A feels like the right first step to see how it works without getting to heavy"). A is the smallest change, follows an existing pattern (task-verifier's TODO/FIXME Sanity check), and every attachment point was verified in the plugin by two independent reviews. Whether a second, heavier step is needed is decided by measurement after release, not now.
- **Settled, by design layer**:
  - Product: the rule covers writing comments only. Allowed: a comment that states a lasting fact the code cannot show, or what a test cannot prove. Never in code: workaround or attempt history, plan ids (AC-n, design.md sections, finding or task ids), file:line citations, commented-out code; each is pointed to its existing home (commit message, the worker report's issues encountered, the test-writer report). A breach is advisory. Accepted gaps for this step: no reading rule; no re-check of comment accuracy over time (half of success statement 2); no fix path for a bad outer-test proxy note found after its red commit; success statement 4 met by advisory follow-ups only. Success is judged by re-running the private comment-extraction analysis on sessions after release (baseline about 1,470 unique blocks by category), outside the public repository.
  - Technical: the rule lives in one shared reference doc under `plugin/docs/reference/`, linked from task-worker, tdd-discipline, and test-writer (test-writer does not preload tdd-discipline). task-verifier's Sanity check adds the never-list and reports breaches as follow-ups; the coordinator files them after the PASS commit as it does today. Inline runs, which have no task-verifier, get the same never-list as a pre-commit check in implement_inline's own instructions. No review_diff lens, no mechanical scan, no new agent.
  - Program: required test notes keep an in-code comment in a short one-line standard form (`Proxy:` and `Not claimed:`), with detail staying in the report; the verifier's Follow-ups line, today defined only for planted-defect survivors (`task-verifier.md:159`), is widened to carry comment breaches.
- **Rejected (with reasons)**:
  - B (comment skill with a reading rule and a review_diff lens): heavier than a first step; review_diff skips tests, verifies only runtime failures, and runs only on request after the last phase, so the lens does not fit as built.
  - C (records not comments, with a blocking mechanical scan): noisy language-specific patterns, cannot judge necessity or accuracy, blocking conflicts with the verifier's stated scope, does not run inline, and dropping in-code test notes misses success statement 3.
  - Codex's hybrid (shared guidance, reading rule when a comment influences an edit, checks before commit, at the verifier and at the inline checkpoint): right in direction but leaves the pre-red and inline-checkpoint owners unspecified and is heavier than a first step; it is the natural second step if measurement shows the light rule is not enough.
- **Deferred to design**:
  - Product: the exact wording of the allow-list and never-list, including how a symptom ("X fails intermittently") is told apart from a lasting fact; the acceptance criteria and how each is observed, given no eval harness (the private before/after measurement is the stated success check).
  - Technical: the reference doc's name and location; how the inline pre-commit check is phrased so the session applies it without a reviewer; whether help, wb-prime, or the contract inventory need updates.
  - Program: the exact `Proxy:` and `Not claimed:` one-line forms and how test-writer and test-quality reference them.
- **Deferred beyond this plan**: a reading rule for existing comments and TODOs, and any blocking or review-time check, revisited if the post-release measurement or an incident calls for them.
