#!/bin/bash
# SessionStart/PreCompact hook: session-start orientation and compaction recovery,
# modeled on the beads plugin's `bd prime`.
# Contract: <100ms, no bd invocations, plain-text stdout (SessionStart is one of the
# few events whose plain-text stdout is model-visible; PreCompact's stdout is not, but
# the hook must still exit 0 and print the recovery text harmlessly), silent on
# an empty payload, exit 0 always.
# Override: `.claude/wb/PRIME.md`, found by scripts/wb-config (this worktree, else the
# main checkout), replaces the orientation below (recovery text is never overridden).
# `--export` prints the default orientation and exits, regardless of stdin.

orientation() {
  cat <<'ORIENTATION'
wb: structured development workflow. Orientation for this session.
Stages, in order. Each stage reads the previous stage's document and stops if it is missing or not approved:
  /wb:create_project  -> docs/plans/<date>-<name>/ with README (Intent lines with why, source, strength), research.md, design.md, tasks.md skeletons
  /wb:create_research -> research.md: facts only (including testing conventions), file:line references, no recommendations
  /wb:explore_design  -> optional: think through trade-offs; records a decision in thoughts/ and a closed Decide: issue
  /wb:create_design   -> design.md: what to build and why, with acceptance criteria; needs research.md complete
  /wb:create_tasks    -> tasks.md: phased plan plus the beads epic, milestones, and task issues; needs design.md approved
  /wb:implement -> the default execution path: outer tests first, one worker per task, verified, one phase at a time; each checkpoint runs a prover on the product, a phase verifier, and a test review, and the final one writes the Intent verdicts to the README
  /wb:implement_inline -> the same plan, coded inline by this session, with the same outer tests and checkpoint verification
  /wb:validate_phase <dir> [phase|all] -> re-check one phase, or every phase plus the Intent verdicts, on demand
  /wb:create_handoff and /wb:resume_handoff -> carry context across sessions, models, and machines
Conventions:
  Plans live in docs/plans/<date>-<name>/ with three documents: research.md (facts), design.md (decisions), tasks.md (plan).
  Beads holds status (bd ready, bd show, bd close); markdown holds the plan. No TodoWrite, no checkboxes.
  Checkpoints stop for a human between phases; never close a milestone without confirmation.
  Before working from a plan's beads IDs: bd context; bd show <beads_epic from tasks.md>; bd stats. Stop if the epic does not resolve.
ORIENTATION
  cat <<'ORIENTATION'
What each stage needs from you (long form: /wb:help):
  create_research: the question, or confirm the one derived from the Goal
  create_design: confirm which design layers apply (product, technical, program), answer what each pass asks, say which few lines are non-negotiable, and approve the design scope (screens built to a design, what is left out, gaps with no design); approve the approach, the refined metrics, the acceptance criteria with how each will be proven and harness decisions, each listed choice that tightens your intent, and each case it leaves unhandled; answer each open question for the plan, defer it to a named owner, or rule it not this plan's
  create_tasks: confirm the phases and checkpoints; decide each design item no task delivers (add a task, defer it, or drop it), and each earlier outer test the design renames
  implementation: a go-ahead at each phase checkpoint after the checks the prover could not do, answering each disproven criterion and each unexplained deviation by name; a decision when a halt reaches you, which a judge agent sends only for a product question, an integrity finding, or a plan defect; or "run unattended" in your own message, until your next one
  validate_phase: the phase to check, or all; the checks the prover could not do; an answer for each disproven criterion and each unexplained deviation
Long form: /wb:help. Replace this text for a repository with .claude/wb/PRIME.md (print the default with hooks/wb-prime.sh --export).
ORIENTATION
}

# Which copy of wb this session runs. Claude Code can load the plugin straight from a
# folder while its install record names an older copy, so the hook reports its own.
running_copy() {
  local root manifest version state commit
  root="$(cd "${0%/*}/.." && pwd -P)" || return 0
  manifest="$(cat "$root/.claude-plugin/plugin.json" 2>/dev/null)"
  [[ $manifest =~ \"version\":[[:space:]]*\"([^\"]+)\" ]] || return 0
  version="${BASH_REMATCH[1]}"
  # Only when git tracks the plugin itself: an installed copy may sit inside some
  # other repository, such as a home folder kept in git.
  if git -C "$root" ls-files --error-unmatch .claude-plugin/plugin.json >/dev/null 2>&1; then
    state="$(git --no-optional-locks -C "$root" status --porcelain=v2 --branch -- . 2>/dev/null)"
    [[ $state =~ branch\.oid\ ([0-9a-f]{7}) ]] && commit="${BASH_REMATCH[1]}"
    # Every line that is not a "#" header is a changed file.
    [[ -n $commit && $'\n'$state =~ $'\n'[^#] ]] && commit="$commit, with uncommitted changes"
  fi
  echo "wb $version, running from $root${commit:+ (git $commit)}"
}

if [ "$1" = "--export" ]; then
  orientation
  echo "Active plans in this repository: <scanned at session start>"
  exit 0
fi

payload=$(cat 2>/dev/null || true)
[ -z "$payload" ] && exit 0

candidates=""
if [ -d docs/plans ]; then
  for f in $(ls -t docs/plans/*/tasks.md 2>/dev/null); do
    status=$(sed -n '2,30p' "$f" | grep -m1 '^status:' | sed 's/^status:[[:space:]]*//')
    [ "$status" = "complete" ] && continue
    dir=$(dirname "$f")
    candidates="$candidates${candidates:+ }$(basename "$dir")"
  done
fi

if echo "$payload" | grep -qE '"compact"|PreCompact'; then
  [ -z "$candidates" ] && exit 0

  count=$(echo "$candidates" | wc -w | tr -d ' ')

  echo "Context was just compacted — any plan-doc summaries above are paraphrase, not verified content."
  if [ "$count" -eq 1 ]; then
    echo "Active plan: docs/plans/$candidates"
  else
    echo "Candidate plans (newest first): $candidates"
  fi
  echo "Before asserting what research.md/design.md/tasks.md say, re-read them fully from the plan directory above. Check bd state (bd ready / bd list) for project status rather than trusting the summary."

  exit 0
fi

prime=""
wb_config_lines=""
while read -r name path; do
  case "$name" in
    PRIME) prime="$path" ;;
    profile|testing) wb_config_lines="${wb_config_lines}wb config: $name $path
" ;;
  esac
done <<EOF_WB
$("$(dirname "$0")/../scripts/wb-config" list 2>/dev/null)
EOF_WB
running_copy
if [ -n "$prime" ]; then
  cat "$prime"
else
  orientation
fi

count=$(echo "$candidates" | wc -w | tr -d ' ')
if [ "$count" -eq 0 ]; then
  echo "Active plans in this repository: none"
elif [ "$count" -eq 1 ]; then
  echo "Active plan: docs/plans/$candidates"
else
  echo "Candidate plans (newest first): $candidates"
fi
printf '%s' "$wb_config_lines"
echo "If this output is truncated by your host, read the full persisted hook output."

exit 0
