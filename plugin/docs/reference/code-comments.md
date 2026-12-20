# Code Comments

Shared reference for every agent and session that writes or judges code comments: `task-worker`, `test-writer`, a session under tdd-discipline, `task-verifier`, and an inline session judging its own changes. A comment is read later by someone who has only the code in front of them, so it must still be true and useful when read alone. This file is the one place the rule is stated; other files link it.

## What a comment may say

**A lasting fact the code cannot show, and backed.** A comment states a reason, a constraint, or a contract the code cannot show for itself, backed by the code, a test, or a cited external fact. If the name and the code already say it, write no comment. A comment with nothing behind it reads as fact to the next session, which builds on it.

**What a test cannot prove.** A test that checks through a proxy, or leaves a case unclaimed, says so in the one-line `Proxy:` and `Not claimed:` forms that [test-quality](../../skills/test-quality/SKILL.md) defines. Without the line, a reader takes the test for proof of more than it checks.

**An observation or a guess goes in the report.** A reason you only observed or suspect (a dependency "seems flaky") goes in your report, not the code: unbacked, it outlives the run that saw it.

Good: `# Batches hold at most 100 items: the service's published API limit.`

Good: `# Keys are sorted so two runs write identical files; the snapshot test relies on it.`

## Never in a comment

Each item goes somewhere else instead. A later session reads these as current instructions, and they go stale as the code and the plan move on.

1. **workaround or attempt history**: what was tried, what failed, or why the code is "temporarily" this way. It goes in the worker report's issues encountered, or the commit message.
2. **plan id**: a criterion id, a design.md section, a finding id, or a task id, such as `AC-3` or `T-12`. It goes in the commit message and the task's beads records, which already link code to plans.
3. **file:line citation**: a pointer such as `see utils.py:88`. Lines move; it goes in the report.
4. **commented-out code**: delete it; git history keeps it.

## Exempt

These are not judged: tool directives (for example `# frozen_string_literal`, `# rubocop:disable`, `// eslint-disable`, `# type: ignore`), license headers, shebangs, and generated code.

Doc comments on public interfaces are not exempt: they are judged like any other comment.

## Repository rules

**A repository's own stated comment rules win for new code.** Rules stated in CLAUDE.md, AGENTS.md, or `.claude/wb/profile.md` win where they conflict with this file, in the order of [Conflicting guidance](rules-and-intents.md#conflicting-guidance); where they are silent, this file applies. A comment such a rule requires (for example a ticket id on every TODO) is not a breach. Overriding a stated rule makes wb's code break the repository's own conventions.

Checking, for `task-verifier` and inline sessions: only comment lines the task added or changed are judged, never the ones already there. A breach is reported as `comment rule: <file>:<line> <never-list label>`, naming the label from the list above and never quoting the comment's text.
