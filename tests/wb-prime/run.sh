#!/usr/bin/env bash
# Tests for plugin/hooks/wb-prime.sh: where it finds .claude/wb/ files, and
# which copy of the plugin it says is running.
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

# ---------------------------------------------------------------- which copy is running
# copy_plugin <dir>: the parts of the plugin the hook uses, at version 9.8.7
copy_plugin() {
  mkdir -p "$1/.claude-plugin"
  cp -R "$HERE/../../plugin/hooks" "$HERE/../../plugin/scripts" "$1/"
  printf '{\n  "name": "wb",\n  "version": "9.8.7"\n}\n' > "$1/.claude-plugin/plugin.json"
}
start_copy() { (cd "$MAIN" && printf '{"hook_event_name":"SessionStart","source":"startup"}' | "$BASH_BIN" "$1/hooks/wb-prime.sh" 2>/dev/null); }

INSTALLED="$TMP_ROOT/installed"
copy_plugin "$INSTALLED"
out="$(start_copy "$INSTALLED")"
has "$out" "wb 9.8.7, running from $INSTALLED" "names the running version and folder"
has_not "$out" "(git " "a copy outside git names no commit"

CHECKOUT="$TMP_ROOT/checkout"
git init -q "$CHECKOUT"
copy_plugin "$CHECKOUT/plugin"
git -C "$CHECKOUT" add -A
git -C "$CHECKOUT" commit -qm plugin
SHA="$(git -C "$CHECKOUT" rev-parse --short=7 HEAD)"
out="$(start_copy "$CHECKOUT/plugin")"
has "$out" "running from $CHECKOUT/plugin (git $SHA)" "a git checkout names its commit"
has_not "$out" "uncommitted" "a clean checkout claims no uncommitted changes"
printf 'unrelated\n' > "$CHECKOUT/notes.md"
has_not "$(start_copy "$CHECKOUT/plugin")" "uncommitted" "a change outside the plugin does not count"
printf '# edited\n' >> "$CHECKOUT/plugin/hooks/wb-prime.sh"
has "$(start_copy "$CHECKOUT/plugin")" "(git $SHA, with uncommitted changes)" "an edited checkout says so"

HOME_REPO="$TMP_ROOT/home"
git init -q "$HOME_REPO"
git -C "$HOME_REPO" commit -q --allow-empty -m dotfiles
copy_plugin "$HOME_REPO/cache/wb"
out="$(start_copy "$HOME_REPO/cache/wb")"
has "$out" "running from $HOME_REPO/cache/wb" "a copy inside another repository names its folder"
has_not "$out" "(git " "a copy inside another repository does not claim that repository's commit"

printf 'CUSTOM PRIME FROM MAIN\n' > "$MAIN/.claude/wb/PRIME.md"
has "$(start_copy "$INSTALLED")" "wb 9.8.7, running from" "a custom PRIME.md does not hide the running copy"
rm "$MAIN/.claude/wb/PRIME.md"
has_not "$("$BASH_BIN" "$INSTALLED/hooks/wb-prime.sh" --export)" "running from" "--export leaves the running copy out, so it is not frozen into a PRIME.md"
out="$(cd "$WT" && printf '{"hook_event_name":"PreCompact"}' | "$BASH_BIN" "$INSTALLED/hooks/wb-prime.sh" 2>/dev/null)"
has_not "$out" "running from" "compaction payload: no running-copy line"

echo
echo "$PASS passed, $FAIL failed"
[ "$FAIL" -eq 0 ]
