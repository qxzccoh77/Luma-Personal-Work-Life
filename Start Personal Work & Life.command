#!/bin/zsh
# Double-click this file in Finder to run the local app.
cd "$(dirname "$0")"

if [[ ! -d "node_modules" ]]; then
  echo "Dependencies are missing. Run: npm install"
  read -k 1 "?Press any key to close."
  exit 1
fi

npm run dev -- --host 127.0.0.1 --port 5173 --strictPort &
server_pid=$!

sleep 2
open "http://127.0.0.1:5173"

trap 'kill $server_pid 2>/dev/null' EXIT INT TERM
wait $server_pid

