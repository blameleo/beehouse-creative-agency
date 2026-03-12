#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
STATE_DIR="$ROOT_DIR/.dev"
LOG_DIR="$STATE_DIR/logs"
API_PID_FILE="$STATE_DIR/api.pid"
WEB_PID_FILE="$STATE_DIR/web.pid"
API_LOG_FILE="$LOG_DIR/api.log"
WEB_LOG_FILE="$LOG_DIR/web.log"
POSTGRES_CONTAINER="beehouse-postgres"
POSTGRES_IMAGE="postgres:16"
POSTGRES_VOLUME="beehouse-postgres-data"
POSTGRES_PORT="5432"
API_PORT="4000"
WEB_PORT="3000"

mkdir -p "$LOG_DIR"

print_line() {
  printf '%s\n' "$1"
}

fail() {
  print_line "$1" >&2
  exit 1
}

require_command() {
  local command_name="$1"

  if ! command -v "$command_name" >/dev/null 2>&1; then
    fail "Missing required command: $command_name"
  fi
}

pid_is_running() {
  local pid_file="$1"

  if [[ ! -f "$pid_file" ]]; then
    return 1
  fi

  local pid
  pid="$(cat "$pid_file")"

  if [[ -z "$pid" ]]; then
    return 1
  fi

  kill -0 "$pid" >/dev/null 2>&1
}

listening_pid_for_port() {
  local port="$1"

  lsof -tiTCP:"$port" -sTCP:LISTEN 2>/dev/null | head -n 1 || true
}

wait_for_port() {
  local port="$1"
  local label="$2"
  local timeout_seconds="${3:-60}"
  local seconds_waited=0

  until [[ -n "$(listening_pid_for_port "$port")" ]]; do
    if (( seconds_waited >= timeout_seconds )); then
      fail "$label did not start on port $port within ${timeout_seconds}s."
    fi

    sleep 1
    seconds_waited=$((seconds_waited + 1))
  done
}

ensure_port_available() {
  local port="$1"
  local pid_file="$2"
  local label="$3"
  local port_pid

  port_pid="$(listening_pid_for_port "$port")"

  if [[ -z "$port_pid" ]]; then
    return 0
  fi

  if pid_is_running "$pid_file" && [[ "$port_pid" == "$(cat "$pid_file")" ]]; then
    print_line "$label is already running on port $port (pid $(cat "$pid_file"))."
    return 1
  fi

  fail "Port $port is already in use by pid $port_pid. Stop that process before running dev:up."
}

ensure_postgres() {
  require_command docker

  if ! docker info >/dev/null 2>&1; then
    fail "Docker is not running. Start Docker Desktop and try again."
  fi

  if ! docker container inspect "$POSTGRES_CONTAINER" >/dev/null 2>&1; then
    print_line "Creating PostgreSQL container $POSTGRES_CONTAINER..."
    docker run \
      --name "$POSTGRES_CONTAINER" \
      --detach \
      --env POSTGRES_USER=postgres \
      --env POSTGRES_PASSWORD=postgres \
      --env POSTGRES_DB=beehouse \
      --publish "$POSTGRES_PORT:5432" \
      --volume "$POSTGRES_VOLUME:/var/lib/postgresql/data" \
      "$POSTGRES_IMAGE" >/dev/null
  elif [[ "$(docker inspect -f '{{.State.Running}}' "$POSTGRES_CONTAINER")" != "true" ]]; then
    print_line "Starting PostgreSQL container $POSTGRES_CONTAINER..."
    docker start "$POSTGRES_CONTAINER" >/dev/null
  else
    print_line "PostgreSQL container $POSTGRES_CONTAINER is already running."
  fi

  print_line "Waiting for PostgreSQL..."
  until docker exec "$POSTGRES_CONTAINER" pg_isready -U postgres -d beehouse >/dev/null 2>&1; do
    sleep 1
  done
}

start_api() {
  ensure_port_available "$API_PORT" "$API_PID_FILE" "API" || return 0

  print_line "Starting API on http://localhost:$API_PORT ..."
  (
    cd "$ROOT_DIR"
    nohup npm --workspace @beehouse/api run start:dev >"$API_LOG_FILE" 2>&1 &
    echo $! >"$API_PID_FILE"
  )

  wait_for_port "$API_PORT" "API"
  print_line "API started. Logs: $API_LOG_FILE"
}

start_web() {
  ensure_port_available "$WEB_PORT" "$WEB_PID_FILE" "Web" || return 0

  print_line "Starting web app on http://localhost:$WEB_PORT ..."
  (
    cd "$ROOT_DIR"
    nohup npm --workspace @beehouse/web run dev >"$WEB_LOG_FILE" 2>&1 &
    echo $! >"$WEB_PID_FILE"
  )

  wait_for_port "$WEB_PORT" "Web app"
  print_line "Web app started. Logs: $WEB_LOG_FILE"
}

require_command lsof
require_command npm

ensure_postgres
start_api
start_web

print_line ""
print_line "Beehouse is running."
print_line "Web: http://localhost:$WEB_PORT"
print_line "API: http://localhost:$API_PORT"
print_line "Stop everything with: npm run dev:down"
