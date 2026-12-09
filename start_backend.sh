#!/bin/bash
# DeclutterList AI — Backend Launch Script
set -e

DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$DIR"

if [ -d "backend/venv" ]; then
    source backend/venv/bin/activate
fi

export PYTHONPATH="$DIR"
exec uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
