#!/usr/bin/env bash
# Fool-proof PM2 start for zigma standalone (PreProd :3001 / Prod :3000).
# Kills orphans on the listen port (with verify retries), then starts via ecosystem
# so PORT sticks. Retries once if the first bind hits EADDRINUSE.
#
# Usage:
#   bash scripts/pm2-start-app.sh preprod
#   bash scripts/pm2-start-app.sh prod
set -euo pipefail

ENV_NAME="${1:-}"
APP_DIR="${APP_DIR:-/var/www/zigma-technologies}"

case "$ENV_NAME" in
  preprod)
    PM2_NAME="${PM2_NAME:-zigma-preprod}"
    APP_PORT="${APP_PORT:-3001}"
    ;;
  prod)
    PM2_NAME="${PM2_NAME:-zigma}"
    APP_PORT="${APP_PORT:-3000}"
    ;;
  *)
    echo "Usage: $0 preprod|prod" >&2
    exit 1
    ;;
esac

cd "$APP_DIR"
[[ -f server.js ]] || { echo "ERROR: $APP_DIR/server.js missing" >&2; exit 1; }

# Prefer app-local static ffmpeg (tools/ffmpeg) before system PATH.
FFMPEG_TOOL_DIR="${ZIGMA_FFMPEG_DIR:-$APP_DIR/tools/ffmpeg}"
if [[ -x "$FFMPEG_TOOL_DIR/ffmpeg" && -x "$FFMPEG_TOOL_DIR/ffprobe" ]]; then
  export PATH="$FFMPEG_TOOL_DIR:$PATH"
fi
# Idempotent: install if still missing (apt or static). Do not fail PM2 start on miss.
if [[ -f "$APP_DIR/scripts/ensure-ffmpeg.sh" ]]; then
  APP_DIR="$APP_DIR" bash "$APP_DIR/scripts/ensure-ffmpeg.sh" >/tmp/zigma-ensure-ffmpeg.log 2>&1 \
    || echo "==> WARNING: ensure-ffmpeg failed (see /tmp/zigma-ensure-ffmpeg.log) — video compress may be unavailable" >&2
  if [[ -x "$FFMPEG_TOOL_DIR/ffmpeg" && -x "$FFMPEG_TOOL_DIR/ffprobe" ]]; then
    export PATH="$FFMPEG_TOOL_DIR:$PATH"
  fi
fi

pids_on_port() {
  local port="$1"
  local pids=""
  if command -v lsof >/dev/null 2>&1; then
    pids="$(lsof -ti tcp:"${port}" -sTCP:LISTEN 2>/dev/null || true)"
  fi
  if [[ -z "$pids" ]] && command -v ss >/dev/null 2>&1; then
    pids="$(ss -lptn "sport = :${port}" 2>/dev/null | sed -n 's/.*pid=\([0-9][0-9]*\).*/\1/p' | sort -u || true)"
  fi
  if [[ -z "$pids" ]] && command -v fuser >/dev/null 2>&1; then
    # fuser prints "3001/tcp:  1234" — extract digits only
    pids="$(fuser "${port}/tcp" 2>/dev/null | tr -cs '0-9' ' ' || true)"
  fi
  echo "$pids" | tr -s '[:space:]' '\n' | sed '/^$/d' | sort -u
}

port_is_busy() {
  local port="$1"
  if command -v ss >/dev/null 2>&1; then
    ss -lptn "sport = :${port}" 2>/dev/null | grep -q ":${port}" && return 0
  fi
  if command -v lsof >/dev/null 2>&1; then
    lsof -ti tcp:"${port}" -sTCP:LISTEN >/dev/null 2>&1 && return 0
  fi
  # Bash /dev/tcp probe (may succeed even if nothing listens during TIME_WAIT — treat carefully)
  if (echo >/dev/tcp/127.0.0.1/"${port}") 2>/dev/null; then
    # Prefer ss/lsof when available; only use this as last resort signal
    if ! command -v ss >/dev/null 2>&1 && ! command -v lsof >/dev/null 2>&1; then
      return 0
    fi
  fi
  return 1
}

kill_app_orphans() {
  # Orphaned `node server.js` outside PM2 still hold the port after crashed restarts.
  local pattern
  pattern="$(printf '%s/server\\.js' "$APP_DIR" | sed 's/\//\\\//g')"
  if command -v pgrep >/dev/null 2>&1; then
    local pids
    pids="$(pgrep -f "node .*${APP_DIR}/server\\.js" 2>/dev/null || true)"
    if [[ -z "$pids" ]]; then
      pids="$(pgrep -f "node ${APP_DIR}/server.js" 2>/dev/null || true)"
    fi
    for pid in $pids; do
      echo "==> Killing orphan node server.js pid=$pid"
      kill -TERM "$pid" 2>/dev/null || true
    done
    sleep 1
    for pid in $pids; do
      if kill -0 "$pid" 2>/dev/null; then
        kill -9 "$pid" 2>/dev/null || true
      fi
    done
  else
    # Fallback: pkill pattern (best-effort)
    pkill -f "${APP_DIR}/server.js" 2>/dev/null || true
  fi
  # Silence unused var warning under set -u when pgrep missing
  : "${pattern:=}"
}

free_listen_port() {
  local port="$1"
  local attempt max=8
  echo "==> Freeing TCP :${port}"

  kill_app_orphans

  for attempt in $(seq 1 "$max"); do
    if ! port_is_busy "$port"; then
      echo "==> Port :${port} is free (attempt $attempt)"
      return 0
    fi

    local pids
    pids="$(pids_on_port "$port")"
    echo "==> Port :${port} busy (attempt $attempt) pids=[${pids:-unknown}]"

    if command -v fuser >/dev/null 2>&1; then
      fuser -k -TERM "${port}/tcp" 2>/dev/null || true
      sleep 1
      fuser -k -KILL "${port}/tcp" 2>/dev/null || true
    fi

    for pid in $pids; do
      kill -TERM "$pid" 2>/dev/null || true
    done
    sleep 1
    for pid in $pids; do
      if kill -0 "$pid" 2>/dev/null; then
        kill -9 "$pid" 2>/dev/null || true
      fi
    done

    # Also re-scan in case PIDs changed mid-kill
    for pid in $(pids_on_port "$port"); do
      kill -9 "$pid" 2>/dev/null || true
    done

    sleep 1
  done

  if port_is_busy "$port"; then
    echo "ERROR: could not free TCP :${port}" >&2
    ss -lptn "sport = :${port}" 2>/dev/null || true
    lsof -i tcp:"${port}" -sTCP:LISTEN 2>/dev/null || true
    return 1
  fi
  return 0
}

pm2_stop_delete() {
  # Prefer a graceful stop so the listen socket closes before delete.
  pm2 stop "$PM2_NAME" >/dev/null 2>&1 || true
  sleep 1
  pm2 delete "$PM2_NAME" >/dev/null 2>&1 || true
  sleep 1
}

start_via_ecosystem() {
  # Embed PATH with tools/ffmpeg first so video compress finds bins without relying on login shell PATH.
  local PM2_PATH PM2_PATH_JS ECO
  PM2_PATH="$FFMPEG_TOOL_DIR:${PATH}"
  # Escape only what would break a single-quoted JS string literal.
  PM2_PATH_JS="${PM2_PATH//\\/\\\\}"
  PM2_PATH_JS="${PM2_PATH_JS//\'/\\\'}"

  ECO="$(mktemp /tmp/zigma-pm2-XXXXXX.config.cjs)"
  cat >"$ECO" <<EOF
module.exports = {
  apps: [{
    name: '${PM2_NAME}',
    script: '${APP_DIR}/server.js',
    cwd: '${APP_DIR}',
    instances: 1,
    exec_mode: 'fork',
    max_restarts: 8,
    min_uptime: '8s',
    restart_delay: 2000,
    env: {
      NODE_ENV: 'production',
      PORT: '${APP_PORT}',
      HOSTNAME: '127.0.0.1',
      ZIGMA_APP_DIR: '${APP_DIR}',
      MERIDIAN_SITE_ROOT: '${APP_DIR}',
      ZIGMA_FFMPEG_DIR: '${FFMPEG_TOOL_DIR}',
      PATH: '${PM2_PATH_JS}',
    },
  }],
};
EOF

  pm2 start "$ECO"
  rm -f "$ECO"
  pm2 save
}

install_boot_hooks() {
  # Keep reboot recovery in place after every successful start/deploy.
  if [[ -f "$APP_DIR/scripts/ensure-pm2-boot.sh" ]]; then
    chmod +x "$APP_DIR/scripts/ensure-pm2-boot.sh" 2>/dev/null || true
    bash "$APP_DIR/scripts/ensure-pm2-boot.sh" --install "$ENV_NAME" \
      || echo "==> WARNING: PM2 boot hook install failed — site may stay down after a VPS reboot" >&2
  fi
}

wait_online() {
  sleep 3
  pm2 status "$PM2_NAME"

  if ! pm2 describe "$PM2_NAME" 2>/dev/null | grep -q "status.*online"; then
    pm2 logs "$PM2_NAME" --lines 80 --nostream || true
    echo "ERROR: $PM2_NAME failed to stay online" >&2
    return 1
  fi

  echo "==> Waiting for TCP :${APP_PORT}"
  local READY=0 i
  for i in $(seq 1 30); do
    if command -v ss >/dev/null 2>&1 && ss -lptn "sport = :${APP_PORT}" 2>/dev/null | grep -q ":${APP_PORT}"; then
      READY=1
      break
    fi
    if (echo >/dev/tcp/127.0.0.1/"${APP_PORT}") 2>/dev/null; then
      READY=1
      break
    fi
    # Crash-loop / EADDRINUSE detection
    if pm2 describe "$PM2_NAME" 2>/dev/null | grep -qE 'status\s+errored|status\s+stopped'; then
      pm2 logs "$PM2_NAME" --lines 80 --nostream || true
      echo "ERROR: $PM2_NAME stopped/errored while waiting for port" >&2
      return 1
    fi
    if pm2 logs "$PM2_NAME" --lines 30 --nostream 2>/dev/null | grep -q 'EADDRINUSE'; then
      echo "ERROR: $PM2_NAME hit EADDRINUSE" >&2
      return 1
    fi
    sleep 1
  done
  ss -lptn "sport = :${APP_PORT}" || true
  if [[ "$READY" -ne 1 ]]; then
    pm2 logs "$PM2_NAME" --lines 80 --nostream || true
    echo "ERROR: $PM2_NAME never listened on :${APP_PORT}" >&2
    return 1
  fi
  echo "==> OK — $PM2_NAME on 127.0.0.1:${APP_PORT}"
  return 0
}

bootstrap_once() {
  pm2_stop_delete
  free_listen_port "$APP_PORT"
  start_via_ecosystem
  wait_online
}

# --- main: try once, on EADDRINUSE / failed bind retry with a harder free ---
if bootstrap_once; then
  install_boot_hooks
  exit 0
fi

echo "==> First start failed — hard-free :${APP_PORT} and retry once"
pm2_stop_delete
kill_app_orphans
free_listen_port "$APP_PORT" || true
# Extra settle time after aggressive kills
sleep 2
free_listen_port "$APP_PORT"
start_via_ecosystem
wait_online
echo "==> OK — $PM2_NAME on 127.0.0.1:${APP_PORT} (after retry)"
install_boot_hooks
