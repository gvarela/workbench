# create_research — Output Templates

Read the relevant section in full when its step directs you here; match its structure exactly.

## research.md Template (Step 6)

````markdown
---
project: [from existing frontmatter]
ticket: [from existing frontmatter]
created: [from existing frontmatter]
status: complete
last_updated: [YYYY-MM-DD]
---

# Research: [Project Name]

**Created**: [original date]
**Last Updated**: [YYYY-MM-DD]
**Ticket**: [ticket-reference or N/A]

## Research Question

[Original user query]

## Summary

[High-level documentation of what was found, answering the user's question by describing what exists - 2-3 paragraphs]

## Intent Coverage

Against the README Intent's "Success looks like" statements:

- **Statements the findings bear on**: [statement] — [which finding, one clause]
- **Statements the findings do not touch**: [statement], or "none"

(For a plan without an Intent section: "no Intent section (plan predates 3.0.0)".)

## Detailed Findings

### [Component/Area 1]

**Location**: `path/to/component/`

**What exists**:
- Description of current implementation ([`file.ext:123`](link))
- How it connects to other components
- Current implementation details (without evaluation)

**Key code**:
```language
// Actual code snippet from file.ext:123-145
// Showing how it currently works
```

**How it works**:

1. [Step-by-step explanation of current flow]
2. [With specific file:line references]
3. [Describing actual behavior]

### [Component/Area 2]

[Continue pattern...]

## Architecture Documentation

**Competing patterns and stated rules** (in the areas this plan touches; facts only, both sides):

- [what is done two ways]: [pattern A] (`file:line`, about [n] places, [where]) and [pattern B] (`file:line`, about [n] places, [where]); stated rule: "[quoted]" (`[file:line]`), or none
- (or: None found)

**Current patterns found**:

- Pattern 1: [Description of pattern and where used]
  - Example: `src/auth/validator.ts:45-67`
  - Example: `src/api/middleware.ts:23-30`

**Component connections**:

- [Component A] → [Component B]: [How they interact]
  - Entry point: `file1.ext:123`
  - Exit point: `file2.ext:456`

**Conventions observed**:

- Files are organized by [observed pattern]
- Naming follows [observed convention]
- Testing: see Testing Conventions below

## Testing Conventions

Facts about how tests are written and run here; the test-writer, verifier, and test-reviewer read this section first. Record what exists, with file:line references and no recommendations.

- **Frameworks and versions**: [test framework(s), assertion/mocking libraries, versions]
- **Commands**: fast: `[command]`; full: `[command]`
- **Test file grouping**: [how tests are split into files (for example one file per class, module, endpoint, or feature) and where acceptance-level tests live, with an example path]
- **Levels and harness per boundary**: [levels present (unit, integration, system, end-to-end) and, for each boundary the code crosses (database, HTTP, queue, UI), the harness that exists]
- **Fixtures vs factories**: [which are used, where defined]
- **Seams and mocking patterns**: [how collaborators are replaced or stubbed, with examples]
- **Skip markers**: [skip/pending markers in use and how many]
- **Test-quality linters and profilers**: [installed tools (for example rubocop-rspec, rubocop-minitest, ruff, eslint test plugins, TestProf) and what each currently enables]
- **Mutation tool**: [installed tool, or "none installed"]
- **Services the suite needs**: [for example Postgres or Redis, or "none"]
- **Profile**: [when a testing profile exists (`.claude/wb/testing.md`, in this worktree or the main checkout, as `wb-config path testing` resolves it), cite it as the baseline and record where it and the code differ, and list its Planned entries as not present; otherwise "no profile"]

## Code References

Quick reference list:

- `path/to/file1.ext:123` - Main entry point for X
- `path/to/file2.ext:45-67` - Core validation logic
- `path/to/file3.ext:89` - Database queries for Y
- `path/to/file4.ext:200-250` - Error handling implementation

## Similar Implementations

Existing patterns in the codebase that might be relevant:

**Example from `path/to/example.ext:100-120`**:

```language
// Code showing similar pattern already in use
```

This pattern is also used in:

- `other/file.ext:50` - For feature X
- `another/file.ext:75` - For feature Y

## Open Questions

Questions that require resolution before proceeding are tracked in beads, NOT in this document.

**To add a question** ([plan-dir-name] is the plan directory's name, for example `2025-01-08-my-project`, so create_design can find this plan's questions):

```bash
bd create "Q: [your question]" --type=task --priority=2 \
  -d "Research question for [plan-dir-name]. Blocks: [what can't proceed without this answer]"
# → Returns issue ID (e.g., prompts-abc)
```

**Active questions** (reference only, beads is source of truth):

Use `bd list --status=open` to see all open questions, or reference by ID:
- `[id]`: [Brief question summary] - blocks design decisions about [area]
- `[id]`: [Brief question summary] - blocks [what it blocks]

To see full question details: `bd show [id]`

## Next Steps

Based on the research findings:

1. [Area the findings did not cover that design will need answered, stated as a question about what exists]
2. [Another uncovered area, or omit]
3. Review the research document
4. [Only when findings show multiple viable approaches: Findings show multiple viable approaches — consider `/wb:explore_design` to explore directions before `/wb:create_design`.]
5. Run `/wb:create_design` to create design decisions

````
