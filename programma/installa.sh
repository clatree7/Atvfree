#!/bin/sh
# Installa e avvia A tv su Linux o macOS. Non serve sudo.
cd "$(dirname "$0")" || exit 1
if ! command -v python3 >/dev/null 2>&1; then
  echo "Manca Python 3. Installalo dal gestore di programmi del sistema o da https://www.python.org/downloads/"
  exit 1
fi
exec python3 avvia.py --installa
