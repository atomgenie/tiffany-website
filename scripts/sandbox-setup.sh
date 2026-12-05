#!/bin/sh
# Prepares an Adorable sandbox (Debian container running as root, see adorable.toml), once per new sandbox:
# - git-lfs: downloads the media (public/ is in Git LFS) and stores new media in LFS when Adorable commits;
# - tools `npm run add-media` uses: heif-dec (iPhone HEIC photos), ffmpeg (MOV videos), Ghostscript (big PDFs);
# - npm dependencies.
set -eu

missing=""
command -v git-lfs >/dev/null 2>&1 || missing="$missing git-lfs"
command -v heif-dec >/dev/null 2>&1 || command -v heif-convert >/dev/null 2>&1 || missing="$missing libheif-examples"
command -v ffmpeg >/dev/null 2>&1 || missing="$missing ffmpeg"
command -v gs >/dev/null 2>&1 || missing="$missing ghostscript"

if [ -n "$missing" ]; then
  echo "Installing:$missing"
  apt-get update -qq
  # shellcheck disable=SC2086
  DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends $missing >/dev/null
  rm -rf /var/lib/apt/lists/*
fi

# --skip-smudge: later checkouts keep LFS pointers instead of downloading media again; `git lfs pull` fills them in.
git lfs install --local --skip-smudge
git lfs pull

npm ci --no-audit --no-fund
