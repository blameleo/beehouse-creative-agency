#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
STATE_DIR="$ROOT_DIR/.dev"
API_PID_FILE="$STATE_DIR/api.pid"
WEB_PID_FILE="$STATE_DIR/web.pid"
POSTGRES_CONTAINER="beehouse-postgres"

print_line() {
  printf '%s\n' "$1"
}

stop_pid_from_file() {
  local pid_file="$1"
  local label="$2"

  if [[ ! -f "$pid_file" ]]; then
    print_line "$label is not tracked."
    return
  fi

  local pid
  pid="$(cat "$pid_file")"

  if [[ -z "$pid" ]]; then
    rm -f "$pid_file"
    print_line "$label pid file was empty and has been cleared."
    return
  fi

  if kill -0 "$pid" >/dev/null 2>&1; then
    print_line "Stopping $label (pid $pid)..."
    kill "$pid" >/dev/null 2>&1 || true

    local attempts=0
    while kill -0 "$pid" >/dev/null 2>&1; do
      if (( attempts >= 10 )); then
        print_line "$label did not exit after 10s. Sending SIGKILL."
        kill -9 "$pid" >/dev/null 2>&1 || true
        break
      fi

      sleep 1
      attempts=$((attempts + 1))
    done
  else
    print_line "$label was not running."
  fi

  rm -f "$pid_file"
}

stop_postgres() {
  if ! command -v docker >/dev/null 2>&1; then
    print_line "Docker is not installed. Skipping PostgreSQL shutdown."
    return
  fi

  if ! docker container inspect "$POSTGRES_CONTAINER" >/dev/null 2>&1; then
    print_line "PostgreSQL container $POSTGRES_CONTAINER does not exist."
    return
  fi

  if [[ "$(docker inspect -f '{{.State.Running}}' "$POSTGRES_CONTAINER")" == "true" ]]; then
    print_line "Stopping PostgreSQL container $POSTGRES_CONTAINER..."
    docker stop "$POSTGRES_CONTAINER" >/dev/null
  else
    print_line "PostgreSQL container $POSTGRES_CONTAINER is already stopped."
  fi
}

stop_pid_from_file "$API_PID_FILE" "API"
stop_pid_from_file "$WEB_PID_FILE" "Web app"
stop_postgres

print_line ""
print_line "Beehouse services stopped."
