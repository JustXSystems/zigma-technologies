#!/usr/bin/env bash
# Restore the Zigma Next.js app after a VPS reboot or a dead PM2 daemon.
#
# Production lost the site on 2026-12-30 because Nginx came back after reboot
# and PM2 did not. This installer prefers a systemd boot hook, then falls back
# to the deploy user's crontab. A one-minute watchdog covers a missed hook.
#
# Usage:
#   bash scripts/ensure-pm2-boot.sh --install prod
#   bash scripts/ensure-pm2-boot.sh --boot prod
#   bash scripts/ensure-pm2-boot.sh --watch prod
#   bash scripts/ensure-pm2-boot.sh --install preprod
set -euo pipefail

MODE=""
ENV_NAME=""
APP_DIR="${APP_DIR:-/var/www/zigma-technologies}"

usage() {
  cat <<'EOF'
Usage: ensure-pm2-boot.sh --install|--boot|--watch preprod|prod

  --install   Save PM2, enable linger, install boot + watchdog hooks
  --boot      Wait for MySQL, then resurrect or start the app
  --watch     If localhost health fails, run the same recovery
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --install|--boot|--watch) MODE="${1#--}"; shift ;;
    preprod|prod) ENV_NAME="$1"; shift ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown argument: $1" >&2; usage; exit 1 ;;
  esac
done

[[ -n "$MODE" && -n "$ENV_NAME" ]] || { usage; exit 1; }

case "$ENV_NAME" in
  preprod)
    PM2_NAME="${PM2_NAME:-zigma-preprod}"
    APP_PORT="${APP_PORT:-3001}"
    HEALTH_PATH="${HEALTH_PATH:-/zigma-technologies}"
    ;;
  prod)
    PM2_NAME="${PM2_NAME:-zigma}"
    APP_PORT="${APP_PORT:-3000}"
    HEALTH_PATH="${HEALTH_PATH:-/}"
    ;;
esac

export PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:${PATH:-}"
export HOME="${HOME:-$(getent passwd "$(id -un)" | cut -d: -f6)}"
HEALTH_URL="http://127.0.0.1:${APP_PORT}${HEALTH_PATH}"
LOG_DIR="${APP_DIR}/storage"
LOG_FILE="${LOG_DIR}/pm2-boot.log"
LOCK_FILE="${ZIGMA_PM2_BOOT_LOCK:-/tmp/zigma-pm2-boot.lock}"
UNIT_DIR="${HOME}/.config/systemd/user"
BOOT_UNIT="zigma-pm2-boot.service"
WATCH_UNIT="zigma-pm2-watch.service"
WATCH_TIMER="zigma-pm2-watch.timer"
CRON_MARK="# zigma-pm2-boot ${ENV_NAME}"

mkdir -p "$LOG_DIR" 2>/dev/null || true

log() {
  local line
  line="$(date -u +'%Y-%m-%dT%H:%M:%SZ') [$MODE/$ENV_NAME] $*"
  echo "$line"
  if [[ -d "$LOG_DIR" && -w "$LOG_DIR" ]]; then
    echo "$line" >>"$LOG_FILE" 2>/dev/null || true
  fi
}

health_ok() {
  local code
  code="$(curl -sS -o /dev/null -w '%{http_code}' --connect-timeout 2 --max-time 10 "$HEALTH_URL" 2>/dev/null || true)"
  case "$code" in
    200|301|302|307|308) return 0 ;;
  esac
  return 1
}

deploy_in_progress() {
  pgrep -f "apply-release.sh --env ${ENV_NAME}" >/dev/null 2>&1 && return 0
  pgrep -f "scripts/pm2-start-app.sh ${ENV_NAME}" >/dev/null 2>&1 && return 0
  pgrep -f "scripts/pm2-start-app.sh ${ENV_NAME}$" >/dev/null 2>&1 && return 0
  return 1
}

wait_for_mysql() {
  local i
  for i in $(seq 1 90); do
    if (echo >/dev/tcp/127.0.0.1/3306) >/dev/null 2>&1; then
      log "MySQL is accepting connections on :3306"
      return 0
    fi
    sleep 1
  done
  log "WARNING: MySQL :3306 did not open within 90s — starting app anyway"
  return 0
}

wait_for_health() {
  local i
  for i in $(seq 1 30); do
    if health_ok; then
      log "Health OK $HEALTH_URL"
      return 0
    fi
    sleep 2
  done
  log "ERROR: healthcheck failed for $HEALTH_URL"
  return 1
}

recover_app() {
  if health_ok; then
    command -v pm2 >/dev/null 2>&1 && pm2 save >/dev/null 2>&1 || true
    return 0
  fi

  if deploy_in_progress; then
    log "Skip recovery — deploy or PM2 start already running"
    return 0
  fi

  command -v pm2 >/dev/null 2>&1 || { log "ERROR: pm2 not found"; return 1; }
  [[ -f "$APP_DIR/server.js" ]] || { log "ERROR: $APP_DIR/server.js missing"; return 1; }

  wait_for_mysql
  log "App is down — recovering $PM2_NAME on :$APP_PORT"

  pm2 ping >/dev/null 2>&1 || true

  if [[ -f "${HOME}/.pm2/dump.pm2" ]]; then
    log "Trying pm2 resurrect"
    pm2 resurrect >/dev/null 2>&1 || true
    sleep 3
  fi

  if health_ok; then
    pm2 save >/dev/null 2>&1 || true
    log "Recovered $PM2_NAME via resurrect"
    return 0
  fi

  if [[ -f "$APP_DIR/scripts/pm2-start-app.sh" ]]; then
    log "Resurrect did not restore health — running pm2-start-app.sh"
    ZIGMA_PM2_BOOT_INNER=1 bash "$APP_DIR/scripts/pm2-start-app.sh" "$ENV_NAME"
  else
    log "ERROR: pm2-start-app.sh missing"
    return 1
  fi

  wait_for_health
}

install_systemd_system() {
  if ! sudo -n true >/dev/null 2>&1; then
    log "Passwordless sudo unavailable — skipping system pm2 startup unit"
    return 1
  fi
  local pm2_bin node_dir
  pm2_bin="$(command -v pm2)"
  node_dir="$(dirname "$(command -v node)")"
  log "Installing system PM2 startup unit"
  sudo -n env PATH="${node_dir}:/usr/bin:$PATH" "$pm2_bin" startup systemd -u "$(id -un)" --hp "$HOME"
  sudo -n systemctl enable "pm2-$(id -un).service" >/dev/null 2>&1 || true
  pm2 save >/dev/null 2>&1 || true
  return 0
}

install_systemd_user() {
  command -v systemctl >/dev/null 2>&1 || return 1
  mkdir -p "$UNIT_DIR"

  cat >"${UNIT_DIR}/${BOOT_UNIT}" <<EOF
[Unit]
Description=Restore Zigma PM2 app after boot
After=default.target

[Service]
Type=oneshot
RemainAfterExit=yes
# Leave the PM2 daemon running when this unit stops.
KillMode=process
ExecStart=/bin/bash ${APP_DIR}/scripts/ensure-pm2-boot.sh --boot ${ENV_NAME}
TimeoutStartSec=180

[Install]
WantedBy=default.target
EOF

  cat >"${UNIT_DIR}/${WATCH_UNIT}" <<EOF
[Unit]
Description=Watch Zigma PM2 app health

[Service]
Type=oneshot
# Default control-group mode would kill the PM2 daemon we just revived.
KillMode=process
ExecStart=/bin/bash ${APP_DIR}/scripts/ensure-pm2-boot.sh --watch ${ENV_NAME}
TimeoutStartSec=180
EOF

  cat >"${UNIT_DIR}/${WATCH_TIMER}" <<EOF
[Unit]
Description=Watch Zigma PM2 app every minute

[Timer]
OnBootSec=45s
OnUnitActiveSec=60s
Persistent=true
Unit=${WATCH_UNIT}

[Install]
WantedBy=timers.target
EOF

  if command -v loginctl >/dev/null 2>&1; then
    loginctl enable-linger "$(id -un)" >/dev/null 2>&1 || true
  fi

  export XDG_RUNTIME_DIR="${XDG_RUNTIME_DIR:-/run/user/$(id -u)}"
  if [[ ! -d "$XDG_RUNTIME_DIR" ]]; then
    log "WARNING: XDG_RUNTIME_DIR missing — user systemd hooks written, cron remains the live fallback"
    return 1
  fi

  systemctl --user daemon-reload
  systemctl --user enable "$BOOT_UNIT" "$WATCH_TIMER"
  systemctl --user start "$WATCH_TIMER" || true
  log "Enabled user systemd boot service and watchdog timer"
  return 0
}

install_cron() {
  command -v crontab >/dev/null 2>&1 || { log "WARNING: crontab not found"; return 1; }
  local current filtered boot_line watch_line
  current="$(crontab -l 2>/dev/null || true)"
  filtered="$(printf '%s\n' "$current" | grep -v 'zigma-pm2-boot' | grep -v 'ensure-pm2-boot.sh' || true)"
  boot_line="@reboot /bin/bash ${APP_DIR}/scripts/ensure-pm2-boot.sh --boot ${ENV_NAME} >>${LOG_FILE} 2>&1 ${CRON_MARK}"
  watch_line="* * * * * sleep 20; /bin/bash ${APP_DIR}/scripts/ensure-pm2-boot.sh --watch ${ENV_NAME} >>${LOG_FILE} 2>&1 ${CRON_MARK}"
  {
    printf '%s\n' "$filtered" | sed '/^$/d'
    printf '%s\n' "$boot_line"
    printf '%s\n' "$watch_line"
  } | crontab -
  log "Installed crontab @reboot and one-minute watchdog"
}

install_hooks() {
  [[ -d "$APP_DIR" ]] || { log "ERROR: $APP_DIR missing"; return 1; }
  chmod +x "$APP_DIR/scripts/ensure-pm2-boot.sh" "$APP_DIR/scripts/pm2-start-app.sh" 2>/dev/null || true
  command -v pm2 >/dev/null 2>&1 && pm2 save >/dev/null 2>&1 || true
  install_systemd_system || true
  install_systemd_user || true
  install_cron || true
  log "Boot recovery hooks installed for $PM2_NAME"
}

with_lock() {
  mkdir -p "$(dirname "$LOCK_FILE")"
  exec 9>>"$LOCK_FILE"
  if [[ "$MODE" == "watch" ]]; then
    flock -n -x 9 || { log "Skip watch — recovery already running"; exit 0; }
  else
    flock -w 120 -x 9 || { log "ERROR: could not lock $LOCK_FILE"; exit 1; }
  fi
}

if [[ "${ZIGMA_PM2_BOOT_INNER:-}" == "1" ]]; then
  :
else
  with_lock
fi

case "$MODE" in
  install)
    install_hooks
    ;;
  boot)
    recover_app
    ;;
  watch)
    if health_ok; then
      exit 0
    fi
    recover_app
    ;;
esac
