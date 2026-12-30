#!/usr/bin/env sh
# Prepares a new Marecage worktree (see .marecage/settings.toml).
set -eu

# public/ is in Git LFS. Worktrees share the main checkout's LFS files, so this only downloads what's missing.
git lfs pull

npm ci --no-audit --no-fund
