# Testing Profile

## Frameworks and versions

- Shell test runners for scripts: `tests/test-integrity/run.sh`, `tests/wb-records/run.sh` (with the `tests/wb-records/fake-bd` stub)
- Node runner for the review workflow: `tests/review-diff/run.mjs`
- markdownlint via `plugin/scripts/lint` (`.markdownlintrc`)

## Commands

- Fast: `./plugin/scripts/lint` (changed markdown)
- Full: `tests/test-integrity/run.sh`, `tests/wb-records/run.sh`, `node tests/review-diff/run.mjs`, `./plugin/scripts/lint --all`, `claude plugin validate ./plugin`

## Test file grouping

- One directory per script or workflow under `tests/`
- Agent and skill prose has no committed tests; a plan checks it with a harness in its git-ignored `docs/plans/<plan>/validation/` folder

## Levels and harness per boundary

- Scripts: shell tests against git fixtures and a fake `bd`
- Agent output: headless `claude -p --plugin-dir` runs on a fixture, driven from a plan's `validation/` folder

## Fixtures vs factories

- Fixture repositories built inside the shell runners

## Seams and mocking patterns

- `tests/wb-records/fake-bd` replaces `bd`

## Skip markers

- none in use

## Test-quality linters and profilers

- markdownlint, with MD013, MD033, MD036 and MD040 relaxed; none for code

## Services the suite needs

- git, bash, node; no database

## Choices

- none recorded

## Mutation

off

## Proof

start: none recorded (the comment-rule trial driver was removed with its plan at 5.0.0; a plan that needs headless proof records its own)
address: none (no server)
example data: none
allowed: none (no paid runs granted)

## Open

- Defect sandbox: no `test command` is recorded, so the planted-defect runner cannot run on this repository's scripts
