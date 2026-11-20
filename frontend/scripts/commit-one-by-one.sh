#!/usr/bin/env bash

set -euo pipefail

FRONTEND_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if ! git -C "$FRONTEND_DIR" rev-parse --show-toplevel >/dev/null 2>&1; then
    echo "Error: Not inside a Git repository."
    exit 1
fi

if ! git -C "$FRONTEND_DIR" diff --cached --quiet; then
    echo "Error: You already have staged changes."
    echo "Commit or unstage them before running this script."
    exit 1
fi

if [ "$#" -eq 0 ]; then
    echo "Usage: ./scripts/commit-one-by-one.sh file1 file2 ..."
    exit 1
fi

for file in "$@"; do
    if [[ "$file" == /* || "$file" == ../* || "$file" == *"/../"* ]]; then
        echo "Skipping invalid path: $file"
        continue
    fi

    if [[ ! -f "$FRONTEND_DIR/$file" ]]; then
        echo "Skipping missing file: $file"
        continue
    fi

    echo
    echo "======================================"
    echo "File: $file"
    echo "======================================"

    git -C "$FRONTEND_DIR" add -- "$file"

    if git -C "$FRONTEND_DIR" diff --cached --quiet -- "$file"; then
        echo "No changes to commit."
        git -C "$FRONTEND_DIR" restore --staged -- "$file"
        continue
    fi

    git -C "$FRONTEND_DIR" diff --cached --check -- "$file"

    git -C "$FRONTEND_DIR" diff --cached -- "$file"

    echo
    read -r -p "Commit message: " message

    if [[ -z "$message" ]]; then
        echo "Empty message. Skipping file."
        git -C "$FRONTEND_DIR" restore --staged -- "$file"
        continue
    fi

    read -r -p "Commit this file? [y/N] " confirm

    if [[ "$confirm" =~ ^[Yy]$ ]]; then
        git -C "$FRONTEND_DIR" commit -m "$message"
    else
        echo "Skipped: $file"
        git -C "$FRONTEND_DIR" restore --staged -- "$file"
    fi
done

echo
echo "======================================"
echo "Finished. Current Git status:"
echo "======================================"

git -C "$FRONTEND_DIR" status --short
