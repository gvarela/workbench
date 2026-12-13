# Agent Code Comments

**Created**: 2026-12-12
**Ticket**: N/A
**Status**: Planning

## Intent

Each line ends with its record: (why: [reason]; source: "[the user's words, verbatim]" ([YYYY-MM-DD], [which message]) | drafted from [where]; reviewed: yes | no; strength: hard | aim). wb's rules-and-intents reference (Strength) says how a line without a strength is read.

**Goal**: wb's agents add code comments only when they are necessary and valuable. (why: comments that aren't valuable, such as workaround notes, can steer later sessions into carrying the workaround forward; source: "I want to make sure that we're only adding necessary and valuable comments" (2026-12-12, message on comment research); reviewed: yes; strength: aim)

**Success looks like**:

- The comment guidance for task-worker, test-writer and tdd-discipline says when a comment is warranted, allowing only lasting facts the code cannot show and notes on what a test cannot prove. (why: agents currently decide on their own and no instruction says when not to comment; source: drafted from the 2026-12-12 conversation (comment analysis and research); reviewed: yes; strength: aim)
- Workaround and attempt-history notes, plan references (AC-n, design.md sections, finding ids), file:line citations and commented-out code go in commit messages or beads reports instead of code, and a comment that stays must stay accurate to the code: when the code changes, the comment changes or goes. (why: published research and the user's example show such comments steer later sessions, they go stale, and a review in a consuming repository found an explanatory comment that misstated behavior; source: drafted from the 2026-12-12 conversation (comment analysis and research); reviewed: yes; strength: aim)
- Comments wb requires, such as proxy notes and "Not claimed" lists, keep their function in a shorter, standard form. (why: reviewers rely on them; source: drafted from the 2026-12-12 conversation (comment analysis and research); reviewed: yes; strength: aim)
- Something in wb's own review flags a new comment that breaks the rule, so it is not left to the writer to follow. (why: an instruction alone is easy to ignore; source: drafted from the 2026-12-12 conversation (comment analysis and research); reviewed: yes; strength: aim)

**Non-goals**:

- Cleaning up existing comments in repositories that use wb. (why: this plan changes wb's guidance, not past output; source: drafted from the 2026-12-12 conversation (comment analysis and research); reviewed: yes; strength: aim)
- Changing wb's plan documents, red(AC-n) commits, or beads reports. (why: they are where the moved content goes; source: drafted from the 2026-12-12 conversation (comment analysis and research); reviewed: yes; strength: aim)
- Rules for comments in throwaway files (mockups, probes, scripts). (why: never shipped; source: drafted from the 2026-12-12 conversation (comment analysis and research); reviewed: yes; strength: aim)
- Committing content from private repositories (their code, comments, file paths, or session ids) in any file this plan adds or changes, including the rule doc's examples, fixtures, and trial output. (why: the evidence behind this plan quotes private code and this repository is public; source: "4 yes hard" (2026-12-13, reply to the design's non-negotiable proposal); reviewed: yes; strength: hard)

**Amendments**:

- 2026-12-13: added the Non-goal on private repository content, marked hard on the user's reply "4 yes hard" (create_design, Decide: prompts-1kjv)

## Existing Material

What this plan builds on that already exists, and where it is: a design or mockups, a spec, a ticket, a decision made elsewhere. Later stages read this list, so add a line when something turns up.

- Comment analysis of agent sessions in two consuming repositories (about 1,470 unique added comment blocks; 49% in throwaway files, 35% in tests, 16% in app code; categories: rules the code cannot show, plan references, test-limit notes, file:line citations, headings): local-only, outside git, at `~/Development/Tools/workbench-private/agent-code-comments/handoff-2026-12-12-10-50.md` (prior session, 2026-12-12). It quotes private code, so it is never committed here.
- Transcript search for workaround comments that later sessions carried forward (0 cases found; 2 genuine workaround notes; 1 explanatory comment a review found misstating behavior): local-only at `~/Development/Tools/workbench-private/agent-code-comments/evidence-workaround-comments.md`, with its scripts (this session, 2026-12-12). Never committed, for the same reason.
- Published research on comments misleading coding models (gathered 2026-12-12, from search snippets only): Comment Traps, arXiv 2512.20334; context rot in agent instruction files (position paper), arXiv 2606.09090; coherence debt (stale written standard followed over working code), arXiv 2608.16630; CodeCrash, arXiv 2504.14119; comments and bug fixing, arXiv 2601.23059
- Design exploration and decision of record (direction A, light first step; Decide: prompts-gguw, closed): [thoughts/2026-12-12-comment-rule-shape.md](thoughts/2026-12-12-comment-rule-shape.md) (explore_design, 2026-12-12)
- Comments wb already requires: plugin/agents/test-writer.md:34, plugin/skills/test-quality/SKILL.md:15, :61, :90, :94 (at 60c0acc)

## Documentation Structure

- **[research.md](research.md)** - Codebase research and findings
- **[design.md](design.md)** - Architectural design decisions
- **[tasks.md](tasks.md)** - Execution plan and task tracking

## Workflow

1. ✅ Project structure created
2. ⏳ Research phase (`/wb:create_research docs/plans/2026-12-12-agent-code-comments`)
3. ⏳ Design exploration (optional) (`/wb:explore_design docs/plans/2026-12-12-agent-code-comments`)
4. ⏳ Design phase (`/wb:create_design docs/plans/2026-12-12-agent-code-comments`)
5. ⏳ Execution planning (`/wb:create_tasks docs/plans/2026-12-12-agent-code-comments`)
6. ⏳ Implementation (`/wb:implement docs/plans/2026-12-12-agent-code-comments`; `/wb:implement_inline` to run it in this session)
7. ⏳ Testing & Verification

## Quick Commands

```bash
/wb:create_research docs/plans/2026-12-12-agent-code-comments
/wb:explore_design docs/plans/2026-12-12-agent-code-comments
/wb:create_design docs/plans/2026-12-12-agent-code-comments
/wb:create_tasks docs/plans/2026-12-12-agent-code-comments
/wb:implement docs/plans/2026-12-12-agent-code-comments
/wb:update_status docs/plans/2026-12-12-agent-code-comments
```

## Git Information

- **Branch**: agent-code-comments
- **Commit**: 60c0acc45ce8e68683818603334cd3da2b9e6042
- **Repository**: gvarela/workbench
