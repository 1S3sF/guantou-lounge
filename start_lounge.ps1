$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$loungeUrl = 'http://127.0.0.1:3017'
$loungeListener = Get-NetTCPConnection -LocalPort 3017 -State Listen -ErrorAction SilentlyContinue
if (-not $loungeListener) {
    New-Item -ItemType Directory -Force -Path 'runtime_logs' | Out-Null
    $loungeNode = (Get-Command node).Source
    Start-Process -FilePath $loungeNode -ArgumentList @('node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', '3017') -WorkingDirectory $PSScriptRoot -WindowStyle Hidden -RedirectStandardOutput 'runtime_logs/server.log' -RedirectStandardError 'runtime_logs/error.log'
}
for ($loungeAttempt = 0; $loungeAttempt -lt 30; $loungeAttempt++) {
    try {
        $loungeResponse = Invoke-WebRequest -Uri $loungeUrl -UseBasicParsing -TimeoutSec 2
        if ($loungeResponse.StatusCode -eq 200) {
            Start-Process $loungeUrl
            exit 0
        }
    } catch {
        if ($loungeAttempt -eq 29) { throw }
        Start-Sleep -Milliseconds 500
    }
}
