# create_research — Sub-Agent Prompts

Read the relevant section in full when its step directs you here; match its structure exactly.

## Agent 1: Component Locator (Step 4)

```javascript
Task({
  description: "Find [feature] components",
  prompt: `Find all files related to [feature].

  Search for:
  - Source files implementing [feature]
  - Test files for [feature]
  - Configuration files
  - Related documentation

  Focus on [specific directories if known].
  DO NOT write any files. Return your findings as a report.`,
  subagent_type: "wb:codebase-locator",
  model: "haiku"
})
```

## Agent 2: Implementation Analyzer (Step 4)

```javascript
Task({
  description: "Analyze [feature] implementation",
  prompt: `Understand how [feature] works.

  Analyze:
  - Entry points and main functions
  - Data flow through the system
  - Key algorithms and logic
  - Error handling approaches

  Start with [specific files if known].

  Constraints:
  - Document what exists, with file:line references; no suggestions or issues.
  - DO NOT write any files. Return your findings as a report.`,
  subagent_type: "wb:codebase-analyzer",
  model: "sonnet"
})
```

## Agent 3: Pattern Finder (Step 4)

```javascript
Task({
  description: "Find [pattern] examples",
  prompt: `Identify [pattern type] in the codebase.

  Find:
  - Similar implementations to [feature]
  - Naming conventions for [component type]
  - Common patterns for [functionality]
  - Competing patterns in the areas this work touches (the same thing done two ways), each with examples and a rough count, and any stated rule about them, quoted with its location
  - Testing approaches for [feature type]
  - Testing conventions: frameworks, assertion and mocking libraries, and versions; fast and full test commands; how tests are grouped into files and where acceptance-level tests live; levels present and the harness per boundary; fixtures vs factories; seam and mocking patterns; skip markers; installed test-quality linters and profilers and what they enable; any installed mutation tool; services the suite needs (for example Postgres or Redis); the testing profile at [the path `wb-config path testing` printed, or "none"] and, if there is one, where it and the code differ

  DO NOT write any files. Return your findings as a report.`,
  subagent_type: "wb:pattern-finder",
  model: "sonnet"
})
```

## Additional Specialized Agents (Step 4)

Additional specialized agents based on research focus:

- Database schema investigation
- API endpoint analysis
- Frontend component exploration
- Configuration and environment analysis
- Testing pattern discovery
