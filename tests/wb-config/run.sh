#!/usr/bin/env bash
# Tests for plugin/scripts/wb-config.
#
# Builds scratch git repositories (and linked worktrees) under a temporary
# directory and checks which .claude/wb/ file the script resolves. Run with
#   /bin/bash tests/wb-config/run.sh                 (bash 3.2 on macOS)
#   /opt/homebrew/bin/bash tests/wb-config/run.sh    (bash 5)

HERE="$(cd "$(dirname "$0")" && pwd)"
SCRIPT="${WB_CONFIG:-$HERE/../../plugin/scripts/wb-config}"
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

# is <got> <want> <description>
is() { [ "$1" = "$2" ] && ok "$3" || fail "$3 (got '$1', want '$2')"; }

# run_in <dir> <args...>: run the script from <dir>, stdout only
run_in() { local d="$1"; shift; (cd "$d" && "$BASH_BIN" "$SCRIPT" "$@" 2>/dev/null); }
# exit_in <dir> <args...>: the script's exit status from <dir>
exit_in() { local d="$1"; shift; (cd "$d" && "$BASH_BIN" "$SCRIPT" "$@" >/dev/null 2>&1); echo $?; }

# A main checkout with one commit; .claude/wb/ is ignored, as in a real repository.
MAIN="$TMP_ROOT/main"
git init -q "$MAIN"
printf '.claude/wb/\n' > "$MAIN/.gitignore"
git -C "$MAIN" add .gitignore
git -C "$MAIN" commit -qm init
mkdir -p "$MAIN/.claude/wb" "$MAIN/sub/dir"
printf 'main testing\n' > "$MAIN/.claude/wb/testing.md"

# ---------------------------------------------------------------- main checkout
is "$(run_in "$MAIN" path testing)" "$MAIN/.claude/wb/testing.md" \
    "main checkout: path testing prints the checkout's own file"

# ---------------------------------------------------------------- linked worktree
WT="$TMP_ROOT/wt"
git -C "$MAIN" worktree add -q -b wt "$WT"
is "$(run_in "$WT" path testing)" "$MAIN/.claude/wb/testing.md" \
    "worktree without its own copy: path testing falls back to the main checkout's file"
is "$(run_in "$WT" path profile)" "" \
    "worktree, neither copy exists: path profile prints nothing"
is "$(exit_in "$WT" path profile)" "1" \
    "worktree, neither copy exists: path profile exits 1"
mkdir -p "$WT/.claude/wb"
printf 'worktree testing\n' > "$WT/.claude/wb/testing.md"
is "$(run_in "$WT" path testing)" "$WT/.claude/wb/testing.md" \
    "worktree with its own copy: the worktree's file wins over the main checkout's"
mkdir -p "$WT/sub/dir"
is "$(run_in "$WT/sub/dir" path testing)" "$WT/.claude/wb/testing.md" \
    "worktree with its own copy, run from a subdirectory: resolves the worktree root's file"
rm "$WT/.claude/wb/testing.md"

# ---------------------------------------------------------------- arguments
printf 'secret\n' > "$MAIN/x.md"
is "$(exit_in "$MAIN" path ../../x)" "2" "path: a name that leaves .claude/wb/ is refused (exit 2)"
is "$(exit_in "$MAIN" path notes)" "2" "path: a name other than profile, testing, PRIME is refused (exit 2)"
is "$(exit_in "$MAIN" path "PRIME profile")" "2" "path: two names in one argument are refused (exit 2)"
is "$(exit_in "$MAIN")" "2" "no arguments: usage error (exit 2)"
printf 'main prime\n' > "$MAIN/.claude/wb/PRIME.md"
is "$(run_in "$WT" path PRIME)" "$MAIN/.claude/wb/PRIME.md" "path PRIME resolves like the others"

# ---------------------------------------------------------------- --write
is "$(run_in "$WT" path --write profile)" "$MAIN/.claude/wb/profile.md" \
    "path --write in a worktree: the main checkout's path, even when no file exists yet"
is "$(exit_in "$WT" path --write profile)" "0" "path --write: exits 0 when the file does not exist"
is "$(run_in "$MAIN/sub/dir" path --write testing)" "$MAIN/.claude/wb/testing.md" \
    "path --write in the main checkout: the checkout's own path"
is "$(exit_in "$MAIN" path --write ../x)" "2" "path --write: a bad name is still refused"

# ---------------------------------------------------------------- list
printf 'worktree prime\n' > "$WT/.claude/wb/PRIME.md"
is "$(run_in "$WT" list)" "PRIME $WT/.claude/wb/PRIME.md
testing $MAIN/.claude/wb/testing.md" \
    "list: one '<name> <path>' line per file that resolves, each resolved like path, missing ones left out"
rm "$WT/.claude/wb/PRIME.md"
is "$(exit_in "$WT" list extra)" "2" "list: takes no arguments (exit 2)"

# ---------------------------------------------------------------- outside git
PLAIN="$TMP_ROOT/plain"
mkdir -p "$PLAIN/.claude/wb"
printf 'plain\n' > "$PLAIN/.claude/wb/testing.md"
is "$(run_in "$PLAIN" path testing)" "$PLAIN/.claude/wb/testing.md" \
    "outside a git repository: the current directory's file"
is "$(run_in "$PLAIN" path --write profile)" "$PLAIN/.claude/wb/profile.md" \
    "outside a git repository: --write gives the current directory's path"

echo
echo "$PASS passed, $FAIL failed"
[ "$FAIL" -eq 0 ]
