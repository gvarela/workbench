#!/usr/bin/env bash
# Tests for plugin/hooks/wb-prime.sh: where it finds .claude/wb/ files.
#
# Builds a scratch main checkout and a linked worktree, runs the hook from
# each with a SessionStart payload, and checks its stdout. Run with
#   /bin/bash tests/wb-prime/run.sh

HERE="$(cd "$(dirname "$0")" && pwd)"
HOOK="$HERE/../../plugin/hooks/wb-prime.sh"
BASH_BIN="${BASH:-bash}"

export GIT_CONFIG_GLOBAL=/dev/null
export GIT_CONFIG_NOSYSTEM=1
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@example.com
export GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@example.com

TMP_ROOT="$(cd "$(mktemp -d)" && pwd -P)" || exit 1
trap 'rm -rf "$TMP_ROOT"' EXIT

PASS=0
FAIL=0

ok()   { PASS=$((PASS + 1)); echo "ok   - $1"; }
fail() { FAIL=$((FAIL + 1)); echo "FAIL - $1"; }

# has <output> <fixed string> <description>
has()     { printf '%s' "$1" | grep -qF -- "$2" && ok "$3" || fail "$3"; }
has_not() { printf '%s' "$1" | grep -qF -- "$2" && fail "$3" || ok "$3"; }

start() { (cd "$1" && printf '{"hook_event_name":"SessionStart","source":"startup"}' | "$BASH_BIN" "$HOOK" 2>/dev/null); }

MAIN="$TMP_ROOT/main"
git init -q "$MAIN"
printf '.claude/wb/\n' > "$MAIN/.gitignore"
git -C "$MAIN" add .gitignore
git -C "$MAIN" commit -qm init
WT="$TMP_ROOT/wt"
git -C "$MAIN" worktree add -q -b wt "$WT"
mkdir -p "$MAIN/.claude/wb"

# ---------------------------------------------------------------- PRIME.md
printf 'CUSTOM PRIME FROM MAIN\n' > "$MAIN/.claude/wb/PRIME.md"
out="$(start "$WT")"
has "$out" "CUSTOM PRIME FROM MAIN" "worktree: the main checkout's PRIME.md replaces the orientation"
has_not "$out" "Orientation for this session" "worktree: the default orientation is not printed when a PRIME.md resolves"
rm "$MAIN/.claude/wb/PRIME.md"

# ---------------------------------------------------------------- profile paths
out="$(start "$WT")"
has_not "$out" "wb config:" "no profile or testing file: no config line"
printf 'testing\n' > "$MAIN/.claude/wb/testing.md"
out="$(start "$WT")"
has "$out" "wb config: testing $MAIN/.claude/wb/testing.md" "worktree: names the main checkout's testing.md"
has_not "$out" "wb config: profile" "worktree: a missing profile.md is not named"
printf 'profile\n' > "$MAIN/.claude/wb/profile.md"
out="$(start "$WT")"
has "$out" "wb config: profile $MAIN/.claude/wb/profile.md" "worktree: names the main checkout's profile.md"
out="$(cd "$WT" && printf '{"hook_event_name":"PreCompact"}' | "$BASH_BIN" "$HOOK" 2>/dev/null)"
has_not "$out" "wb config:" "compaction payload: no config line"

echo
echo "$PASS passed, $FAIL failed"
[ "$FAIL" -eq 0 ]
