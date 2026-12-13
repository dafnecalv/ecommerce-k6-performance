# Execução via CLI no Windows (PowerShell).  Uso: .\test\k6\scripts\run.ps1 smoke   |   .\test\k6\scripts\run.ps1 load
param([ValidateSet('smoke','load')][string]$Type = 'smoke', [Parameter(ValueFromRemainingArguments=$true)]$Extra)
$Root = Resolve-Path (Join-Path $PSScriptRoot '..\..\..'); Set-Location $Root
$Stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
if (-not $env:RUN_ID) { $env:RUN_ID = "$Type-$Stamp" }
if (-not $env:RESULTS_DIR) { $env:RESULTS_DIR = "test/k6/results/$($env:RUN_ID)" }
New-Item -ItemType Directory -Force -Path $env:RESULTS_DIR | Out-Null
$env:K6_NO_USAGE_REPORT = 'true'; $env:K6_WEB_DASHBOARD = 'true'; $env:K6_WEB_DASHBOARD_OPEN = 'false'
$env:K6_WEB_DASHBOARD_EXPORT = "$($env:RESULTS_DIR)/dashboard.html"
k6 run "test/k6/tests/$Type.test.js" --out "json=$($env:RESULTS_DIR)/raw-metrics.json.gz" @Extra 2>&1 | Tee-Object -FilePath "$($env:RESULTS_DIR)/k6-output.log"
$code = $LASTEXITCODE; Set-Content "$($env:RESULTS_DIR)/exit-code.txt" $code
if ($code -eq 99) { Write-Warning "Thresholds (SLOs) violados. Veja $($env:RESULTS_DIR)/endpoint-report.md" }
exit $code
