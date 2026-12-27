# Non-Interactive Shell Commands

Shared reference for agents that copy, move, remove, or restore files from a shell, or post text to beads.

The plugin runs in shells and repositories its author does not control, and a user's shell may alias `cp`, `mv`, or `rm` to their interactive forms (`cp -i`). Claude Code's Bash tool loads those aliases, so a bare `cp` can stop at an `overwrite ...? (y/n)` prompt that nothing answers. The command then waits forever, the agent that ran it stays listed as running, and whatever it was about to clean up stays behind.

Use forms that cannot prompt:

- Write `command cp -f` and `command mv -f`: `command` skips aliases and functions, and `-f` skips the overwrite question.
- Prefer a git-native form where it fits: `git show <rev>:<path> > <file>` or `git restore` to bring a file back, `git archive` for an export, `git worktree add` for a disposable checkout; for planted defects, the routes under "Planted defects" below.
- Keep git from opening a pager with `git --no-pager` (or `GIT_PAGER=cat`) and from opening an editor with `-m <message>` or `--no-edit` (or `GIT_EDITOR=true`), and pass `-f` to `rm` where deleting is the intent.

## One plain command per Bash call

Permission rules in the user's settings approve or deny each Bash call by its text, and they cannot see inside a compound command, so a for loop, a `cd <dir> && ...` chain, or a command built from shell variables (`$tmp`, `$(mktemp -d)`) is often denied even where each part alone would be allowed. A denied call does not stop you; it silently skips the check it was for. So run one plain command per Bash call: no loops, no `cd … &&`, no shell variables, and write every path out in full. Where you need a value from one command in the next, such as the repository root from `git rev-parse --show-toplevel`, read it from the first call's output and type it into the second. A single pipe or output redirect between two plain commands is fine.

When a call you need is still denied, do not work around it with another form: record the check under Not Run with the denied command and the reason, so the person sees what went unchecked.

## Posting text to beads

A report, a record, or a test's full text runs to many lines and quotes backticks, `$`, and angle brackets. A heredoc on the command line used to carry it, but a worktree-isolated session refuses heredocs, and a refused post that the agent did not notice left reports that were never in beads while its returned block said they were. So an agent that has the Write tool (task-worker, `wb:test-writer`, the coordinator) posts text through a file:

1. **Write the text with the Write tool** to a new file, `<tmp>/wb-<task>-<role>-<nonce>.txt`: `<tmp>` is what `printenv TMPDIR` prints (one Bash call, once per run; `/tmp` when it prints nothing), `<task>` the beads id the text is for, `<role>` who writes it (`worker`, `tw` for `wb:test-writer`, `coordinator`), and `<nonce>` a value unique to this post, such as the output of `date +%s` followed by a post counter. Never reuse a scratch file, not even for a retry of the same text: a reused path can post a stale report, and the Write tool refuses to overwrite a file it has not read. The file is outside the repository, so it never lands in a task's diff.
2. **Post a comment with `wb-records put <id> --file <path>`** (the plugin's helper; agents use the path their definition gives). It posts the file and reads it back in one call, and prints `{"posted": true|false, "comment_id": ...}`. The comment id is the proof the post landed: an agent names it in the block it returns, and a caller can check it with `wb-records have <id> <comment-id>`.
3. **Other text takes the same file**: `bd close <id> --reason-file <path>` for a close reason (confirm `close_reason` with `bd show <id> --json`), `bd update <id> --body-file <path>` for a description, `git commit -F <path> -- <files>` for a commit message.
4. **A post that did not land is reported, never assumed**: when the call was refused, failed, or printed `"posted": false`, return the full text with `Full report: not posted (<reason>)` so your caller posts it.

Where heredocs are allowed, the quoted-heredoc form (`-f /dev/stdin <<'WB_REPORT_END'`, every line and the delimiter at column 0) still works, but the file form works in both kinds of session, so use it.

**An agent without the Write tool** (`task-verifier`, `wb:phase-verifier`, `wb:prover`) posts each record through the plugin's `wb-records` helper, as numbered parts with a manifest, the way its own definition spells out: Claude Code refuses a multi-line quoted argument whose line starts with `#`, so each part goes as one escaped line. A reader runs `wb-records read <issue> '<record>'` and treats any status other than `ok` or `ok_with_newer_invalid` as missing. When such a post is refused, the agent returns its exact parts; whoever posts them for it posts those exact strings with `wb-records post --escaped`, then the manifest with the returned hashes, and never composes, edits, or summarises them, because the record is the agent's and the manifest is how anyone can tell.

## Planted defects

A planted defect is a small break in the code a test guards, made in a disposable copy, to show the test fails on it. It must never touch the user's working tree, which holds their work. There are two routes and a fallback, tried in this order; take the first that can run, and name it in your report's Defect checks line (`wb-plant-defect`, `mutation tool`, or `not run`):

1. **wb-plant-defect**, when `which wb-plant-defect` (one Bash call, once per agent run) prints a path; only then call the runner, whose calls the `Bash(wb-plant-defect *)` rule covers. Do not probe with the runner itself: with the plugin absent, no rule covers that call, so it would prompt the person on every spawn. It comes from the optional `wb-defects` plugin, which puts it on the Bash tool's PATH while that plugin is enabled. If `which` prints nothing, is refused, or fails, the runner is absent: that is a lookup, not a check the person refused, so go to route 2.
2. **The repository's own mutation tool**, only when the testing profile gives its command, as route 2 below defines.
3. **Not run**, with the reason.

A route that is absent, or that reports it cannot run here (`strategy: none`, a refusal in `errors`, a mutation tool that will not start), passes to the next. A denied defect call (not the probe) does not: the checks it was for are not run, with the denied command as the reason, because trying another form of a call the person refused works around their decision. When neither route applies, the reason is one line: "no defect runner: install the wb-defects plugin or describe a mutation tool in .claude/wb/testing.md".

### On every route

- **Guarding test files only**: run only the test files that guard the code under the break, never the whole suite or a filter over it. A defect needs only those tests, and a suite run per defect is where most of the time goes.
- **A control first**: before you trust a defect the test survives, prove the copy is under test with one break against the same target file and guarding test file that must be caught: a break in the function the test calls directly, such as making it raise or return a wrong constant. A survivor counts only when its pair's control was caught; otherwise it is not run, with the reason "control not established". A load or syntax error caused by a break proves nothing, so make a smaller break.
- **Outcomes**: caught means the test protects against that defect; survived, with a caught control, is a defect the test misses; anything else (not applied, a timeout, an error, a test run that could not start) is not run, with its reason.
- **Ledger line**: an agent that keeps a Defect ledger writes one line per defect, the control included: `test path(s) | target file | target_blob | test blob(s) | kind@location | outcome | control`. Test paths and blobs are comma-separated when the run named a set. `kind` is one of `control`, `boundary`, `constant`, `rounding`, `dropped-filter`, `negated-condition`, `removed-call`, `wrong-value`, `other`; `location` is the function name or line. `control` is `caught` or `none` for that pair. No backticks and no `|` inside a field, so the line splits cleanly. wb-plant-defect prints the blobs; on the mutation-tool route take them with `git hash-object --no-filters <path>` for a file with uncommitted changes, or `git rev-parse <commit>:<path>` for a committed one. A mutation tool's survivor gets a line with kind `other` and its mutant at the location; a killed mutant needs none.
- **The rest holds whichever route ran**: the test reviewer's skip rule over the verifiers' ledgers, the targeted re-verification, the no-repeat rule for mutation tools, and the count of not-run checks in every checkpoint report.

### Route 1: wb-plant-defect

`wb-plant-defect` keeps its copies in a directory of its own (setup prints it as `root`; never type a temporary path yourself), keyed by the id your agent definition gives so two agents do not collide, and prints one JSON object per call. Each call is its own Bash call, starting with the bare command name as below, because the permission rule that allows it (`Bash(wb-plant-defect *)`, from "Planted-defect checks" in the wb README) matches the command text as written. Never run it through an interpreter (`bash wb-plant-defect …`): its `#!/bin/bash -p` first line is what keeps `BASH_ENV` from running code before it starts.

```bash
wb-plant-defect setup --id <id> --working-tree         # or --commit <sha>; once per agent run
wb-plant-defect baseline --id <id> --test <test file>     # once per guarding test file
wb-plant-defect run --id <id> --test <test file> --batch-deadline <s> --case --control --label control@<location> --file <source file> --find '<literal>' --replace '<literal>' --case --label '<kind>@<location>' --file <source file> --find '<literal>' --replace '<literal>'   # one batch per pair, control case first
wb-plant-defect run --id <id> --file <source file> --find '<literal>' --replace '<literal>' --test <test file> --label '<kind>@<location>'   # single run, for a one-off check
wb-plant-defect teardown --id <id>                        # always, even after a failed step
```

- **Setup**: `--working-tree` brings in uncommitted and untracked changes (task-verifier: the task is not committed yet); `--commit <sha>` uses a commit (test-reviewer: the phase end; with neither flag, HEAD). The test command comes only from the `test command` line under `## Defect sandbox` in `.claude/wb/testing.md`, which a person confirmed through `/wb:testing-profile`, and runs without a shell, and as defence in depth the runner rejects known shells, inline-code flags, and launchers that reach beyond the repository as that command, and runs no setup commands; without that line the runner detects one, and `test_cmd_source: detected` is a guess, so report it as a caveat. Report the `strategy` (and `adapter`) the setup used: a worktree is the general path, and `swap` is a faster one the runner picks from the command text and drops, with the reason in `strategy_notes`, when it cannot be trusted. `strategy: none` means this route cannot run here, and `errors` says why (for want of a command: "no test command in .claude/wb/testing.md (Defect sandbox); run /wb:testing-profile"): pass to the next route and carry that reason. When setup prints `needs_setup: true`, a sandbox's dependencies must be installed first: every check is not run, with the reason "sandbox needs dependencies installed", and you relay `setup_hint` in your report as an action for the person (for example a `!` command), never running it yourself; the checkpoint or validate report lists it under Follow-ups. Give every path repository-relative: the runner refuses `..`, absolute paths, paths that start with `-`, and paths through a symlinked directory.
- **One guarding test file per baseline and run**: name more than one only when they form one test, such as a spec and the shared-example file it includes, because a ledger line covers exactly the tests its run named.
- **Baseline**: runs the guarding test file unchanged and sets the timeout for later runs of it (`timeout_s`; `--timeout` overrides). A failing baseline means the defects against that test cannot be judged: later runs against it come back `not_run`.
- **Bash timeout**: set the Bash tool's `timeout` above twice the `timeout_s` the baseline printed (for the 120 second default, `timeout: 300000`), so a slow run finishes instead of moving to the background.
- **One batch per pair**: after the baseline, run a pair's defects (one target file against one guarding test set) as one `run` call: the shared options (`--test`, `--test-file`, `--timeout`, `--batch-deadline`) before the first `--case`, then one `--case` group per defect with its own `--file`, `--find`, `--replace`, and `--label`, all naming the same target file, at most 50 cases. Each case applies the edit to a copy of the one file, confirms it applied, runs only the named test files, and restores the copy. The break is `--find`/`--replace` with a literal that occurs exactly once in the file, so it either applies or is reported as not applied. The single-run form (no `--case`) stays for one-off checks; a class fix's check against several defects can be one batch with `--test-file <path>=@esc:<escaped text>` among the shared options.
- **The control**: a batch never runs an automatic control, so its first case is the pair's `--case --control --label control@<location>`, unless a control for that exact pair (including any `--test-file` content) was already caught in this setup; without one the batch is refused with exit 2. A control that is not caught leaves the pair's later cases `not_run`. The runner tracks `control_ok` per pair; `control_ok` false or null means a survivor is not run, "control not established". A single run with no control gets an automatic one on its first survivor (`auto_control`), a syntax error that proves only that the test loads the file, so run your own.
- **Reading a batch**: the output is `{"results":[...],"completed":n,"total":m,"aborted":bool,"errors":[]}`. Each entry in `results` is the same object a single run prints, and each is one ledger line. `aborted: true` means a restore could not be verified and the remaining cases are `not_run`; `completed` below `total` means cases did not run (a deadline or an abort): each goes under Not Run with its error.
- **One call at a time per id**: never make two calls on the same id at once: never put two `wb-plant-defect` calls in one message, since tool calls in one message can run in parallel. Calls on one id wait behind its lock; a wait that times out returns `not_run` (or `passed: false`, or strategy `none`) with an error that mentions the lock: retry that call once, after the other has finished. An id may not start with `lock-`.
- **Bash timeout for a batch**: set the Bash tool's `timeout` above the sum of the cases' `timeout_s` from the baseline plus a margin for restores, and pass `--batch-deadline` a little under it (in seconds), so the batch returns its JSON before the tool gives up on it. A batch that needs more than the tool's 600 second limit is split into several calls.
- **Outcomes in the JSON**: `caught`; `survived`, counted only with that pair's `control_ok: true`; `not_run`, `timeout`, `error`, and `applied: false` are not run, with the reason from `errors` or `output_tail`. `error` covers a command that could not start (exit 126 or 127) and, for pytest only, a run that collected no tests (exit 4 or 5); other runners can exit 0 having run nothing, which only the pair's control exposes.
- **Another version of a test**: `--test-file <path>=@<commit>` on `baseline` or `run` runs that test path as it was at a commit. For a version no commit holds (a class fix's fixed test), pass its full text as `--test-file <path>=@esc:<escaped text>`: one line in the argument with no real newline, `\n` for a newline, `\t` for a tab, `\\` for a backslash, and each `'` written as `'\''`, at most 48 KiB decoded. Only a text holding bytes those escapes cannot express goes as `=@b64:<base64>` (at most 64 KiB encoded). Both work on `baseline`, single runs, and batches, need no file and no heredoc, and so work in every session; a text over the limit is not checked, with the reason "too large". `--file` may not name a `--test-file` path. Baseline with the same `--test-file` first; a baseline that fails to load the test means the encoding or the text is wrong:

  ```bash
  wb-plant-defect run --id <id> --file <source file> --find '<literal>' --replace '<literal>' --test <test file> --test-file <test file>=@esc:<the test's full text, escaped> --label '<kind>@<location>'
  ```

- **A usage error is your call's fault**: exit 2 with a usage message means fix the call and run it again. Still no JSON after a corrected call means this route cannot run: pass to the next.
- **Cleanup**: no `trap` spans separate calls, so run `teardown` for every id you set up before you hand back, whether the checks passed, failed, or stopped early.

### Route 2: the repository's mutation tool

Any mutation tool can take this route. What makes a command safe to run is that a person confirmed it, so this route runs only when the `## Mutation` section of the testing profile (the file `wb-config path testing` prints) says `advisory` and names a command. Research's Testing Conventions may mention a tool, but nobody confirmed that as a command to run, so it never supplies one.

The section holds `key: value` lines, drafted and confirmed through `/wb:testing-profile`:

- `level`: `off` or `advisory`.
- `command`: the exact command. A slot stands as a whole argument or as `--name={slot}`: `{files}` is the changed production files (the task's for a verifier, the phase's for a reviewer) of the kinds the tool can mutate, one argument each; `{tests}` is the guarding test files, one argument each; `{since}` is the starting commit (the task's or the phase's), for a tool that can limit itself to changed lines.
- `env`: `NAME=value` variables the run needs, one per line.
- `results`: where the results are (printed, or a file), which statuses mean killed, survived, and no test ran, and what the exit code means.
- `writes`: every path the tool creates in the repository, temporary files included, or `none`.
- `limits`: what a run must not exceed or overlap, such as one worker because the specs share a Redis database.

A profile may hold only `advisory` and a command, as profiles written before these keys do. Run it, and take what is missing from the tool's own output; where the output does not settle a point below, the check is not run, with the missing key as the reason.

- **Run the command as written**: fill the slots and change nothing else, except that a command with no slot may take the tool's own options that narrow the run to the changed files and guarding tests. Give paths repository-relative, and never one that starts with `-`. Put the `env` variables before the command in the same Bash call (`NAME=value <command>`), and leave out, with a note, any that sets `PATH`, `HOME`, `SHELL`, or `IFS`, or that loads code into a shell, interpreter, or linker (`BASH_ENV`, `RUBYOPT`, `NODE_OPTIONS`, `PYTHONPATH`, `LD_*`, `DYLD_*`).
- **What is refused**: a pipe, `&&`, `;`, a redirection, or a substitution in the command; a shell or `env` as its program (`sh -c`, `bash`); and inline code (`python -c`, `ruby -e`). Each hides what runs from the permission prompt. A script in the repository, such as `bin/mutate {files}`, is allowed when the profile names it, so people and agents can share one command.
- **Never install or fetch a tool**, and never let one fetch itself: a package launcher (`npx`, `bundle exec`, `uv run`) only when the tool is already installed in the repository.
- **Writes**: run it only when `git check-ignore` accepts every path under `writes` (for a pattern, one sample path that matches it), so nothing lands in the task's diff; otherwise the check is not run, with that reason. A tool that edits a source file in place, even one that restores it, is not run: a stopped run would leave the break in the user's work. Compare `git status --short` before and after the run, and report a path that is new or changed; do not delete it.
- **Time**: the Bash `timeout` is the budget (`timeout: 600000` at most). A run that passes it is not run, with that reason.
- **Say what ran**: report the exact resolved command. It runs the repository's code and build with the user's privileges, under Claude Code's normal permission prompts; wb recommends no allow rule for it.
- **Read the results, not the exit code**: some tools exit 0 with survivors and others exit 1 on any survivor. A mutant no test ran against (uncovered, or a source with no matching test) is not a survivor: count it apart, as code the selected tests do not reach, because the tool may only have failed to match the test. A mutant that timed out or errored is not run.
- **Triage the survivors** against the criteria the task or phase cites: only a survivor that changes a criterion's behaviour counts as a defect the test survives. An equivalent mutant (one no test could tell apart) or one outside the criteria's behaviour is a note, not a finding.
- **The control**: the tool must show that the unmutated code passes, in a baseline run or per subject, and at least one mutant against each pair must be killed; without a kill against a pair, its survivors are not run, "control not established".
- **No repeats**: for a module unchanged since the tool last ran on it, read the cached or incremental results the tool keeps, or the results an earlier ledger cites, instead of running it again.
- **Another version of a test** has no form on this route: a check that needs one (a rewrite's differential, a class fix's check) needs route 1, and without it is not run, with that reason.

### Route 3: not run

When no route can run, or a call is denied, each check goes under Not Run with the reason, and protection is judged by reading the test against the criterion's example, labelled judgment-only. Never plant a defect any other way: no `python -c` or `-e` or exec of modified source, no monkeypatching a module, no copy of the file, no worktree, no edit. (Evaluating a test's assertion on literal values as a counterexample, importing and changing no code, is not a planted defect.)

## End background shells before handing back

A shell you start with `run_in_background`, or that the Bash tool moves to the background on its own, keeps running after your report is written. Claude Code lists an agent as running for as long as one of its shells lives, so a finished agent can look stuck for hours, and a notification from the shell can wake the agent again after it has already reported. Before you hand back, end every background shell you started with the `TaskStop` tool, passing the task ID that Bash returned when the shell went to the background.

Avoid the forms that leave a shell behind:

- Do not use `tail -f`, a detached `&` loop, or a loop with no bounded exit (an `until ... sleep` loop must stop after a fixed number of tries).
- When a command may run long, pass a longer Bash tool `timeout` (for example `timeout: 300000`), because a command that passes the 120 second default is moved to the background instead of finishing. A full test suite can exceed it, so give it the longer timeout or run the targeted test files.
- macOS has no `timeout` command, so rely on the Bash tool's `timeout` parameter.
