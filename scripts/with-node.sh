#!/usr/bin/env sh
# Runs a command with Node on the PATH. Marecage starts scripts from a non-interactive login shell,
# which skips ~/.zshrc, where fnm is usually loaded.
set -eu

if ! command -v npm >/dev/null 2>&1 && command -v fnm >/dev/null 2>&1; then
    eval "$(fnm env --shell bash)"
fi

if ! command -v npm >/dev/null 2>&1; then
    echo "[tiffany] Error: npm not found; install Node or add it to your login shell's PATH." >&2
    exit 1
fi

exec "$@"
