#!/bin/sh
# Versão POSIX do run.sh para o container grafana/k6 (que não tem bash).
TYPE="${1:-smoke}"; [ $# -gt 0 ] && shift
case "$TYPE" in smoke|load) ;; *) echo "Tipo inválido: $TYPE (use smoke|load)"; exit 2;; esac
STAMP="$(date +%Y%m%d-%H%M%S)"
export RUN_ID="${RUN_ID:-${TYPE}-docker-${STAMP}}"
export RESULTS_DIR="${RESULTS_DIR:-test/k6/results/${RUN_ID}}"
mkdir -p "$RESULTS_DIR"
export K6_NO_USAGE_REPORT=true K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_OPEN=false
export K6_WEB_DASHBOARD_EXPORT="${RESULTS_DIR}/dashboard.html"
echo "▶ k6 $TYPE | BASE_URL=$BASE_URL | perfil=${LOAD_PROFILE:-media} | modelo=${MODEL:-both} | resultados=$RESULTS_DIR"
{ k6 run "test/k6/tests/${TYPE}.test.js" --out "json=${RESULTS_DIR}/raw-metrics.json.gz" "$@"; echo $? > "${RESULTS_DIR}/exit-code.txt"; } 2>&1 | tee "${RESULTS_DIR}/k6-output.log"
CODE="$(cat "${RESULTS_DIR}/exit-code.txt")"
[ "$CODE" = "99" ] && echo "⚠ Código 99: thresholds (SLOs) violados. Veja ${RESULTS_DIR}/endpoint-report.md"
exit "$CODE"
