#!/usr/bin/env bash
# Execução via CLI local.  Uso: ./test/k6/scripts/run.sh smoke|load [args extras do k6]
# Exemplos:
#   ./test/k6/scripts/run.sh smoke
#   LOAD_PROFILE=alta MODEL=both ./test/k6/scripts/run.sh load
#   BASE_URL=http://localhost:3000 ./test/k6/scripts/run.sh load -e PURCHASE_VUS=30
set -uo pipefail
TYPE="${1:-smoke}"; shift || true
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$ROOT"
case "$TYPE" in smoke|load) ;; *) echo "Tipo inválido: $TYPE (use smoke|load)"; exit 2;; esac

STAMP="$(date +%Y%m%d-%H%M%S)"
export RUN_ID="${RUN_ID:-${TYPE}-${STAMP}}"
export RESULTS_DIR="${RESULTS_DIR:-test/k6/results/${RUN_ID}}"
mkdir -p "$RESULTS_DIR"

# Web dashboard nativo do k6 + exportação HTML
export K6_NO_USAGE_REPORT=true
export K6_WEB_DASHBOARD=true
export K6_WEB_DASHBOARD_OPEN=false
export K6_WEB_DASHBOARD_PORT="${K6_WEB_DASHBOARD_PORT:-5665}"
export K6_WEB_DASHBOARD_EXPORT="${RESULTS_DIR}/dashboard.html"

echo "▶ k6 $TYPE | BASE_URL=${BASE_URL:-http://localhost:3000} | perfil=${LOAD_PROFILE:-media} | modelo=${MODEL:-both} | resultados=$RESULTS_DIR"
k6 run "test/k6/tests/${TYPE}.test.js" \
  --out "json=${RESULTS_DIR}/raw-metrics.json.gz" \
  "$@" 2>&1 | tee "${RESULTS_DIR}/k6-output.log"
CODE=${PIPESTATUS[0]}
echo "$CODE" > "${RESULTS_DIR}/exit-code.txt"
if [ "$CODE" -eq 99 ]; then
  echo "⚠ k6 terminou com código 99: um ou mais thresholds (SLOs) foram violados. Veja ${RESULTS_DIR}/endpoint-report.md"
elif [ "$CODE" -ne 0 ]; then
  echo "✗ k6 terminou com código $CODE (erro de execução/script). Veja ${RESULTS_DIR}/k6-output.log"
fi
exit "$CODE"
