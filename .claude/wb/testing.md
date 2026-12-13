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

start: bash docs/plans/2026-12-12-agent-code-comments/validation/run-trial.sh <ac> [runs] (prints RESULT <ac> PASS or FAIL; exit 0 pass, 1 fail, 2 cannot run)
address: none (no server)
example data: the driver builds the fixture in a scratch copy for each run
allowed: headless claude -p --plugin-dir runs of the trial driver, up to 7 per checkpoint, no dollar cap

## Open

- Defect sandbox: no `test command` is recorded, so the planted-defect runner cannot run on this repository's scripts
