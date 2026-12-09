#!/bin/bash
# DeclutterList AI — Frontend Launch Script
set -e

echo "Starting DeclutterList AI Frontend..."
cd "$(dirname "$0")/frontend"

npm run dev
