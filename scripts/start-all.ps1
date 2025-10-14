$ErrorActionPreference = "Stop"

Write-Host "🔄 Starting Open Ordinal MCP (backend) and opening frontend..."

# Kill any existing bun servers on 3001
try {
  $p = (Get-NetTCPConnection -LocalPort 3001 -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1).OwningProcess
  if ($p) {
    Write-Host "🧹 Freeing port 3001 (PID $p)"
    Stop-Process -Id $p -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 1
  }
} catch {}

# Start backend
Start-Process -WindowStyle Minimized pwsh -ArgumentList "-NoLogo -NoProfile -Command cd `"$PSScriptRoot\..`"; bun index.ts"
Write-Host "🟢 Backend: http://localhost:3001"

# Open frontend (served by backend static ui/)
Start-Sleep -Seconds 1
Start-Process "http://localhost:3001"

Write-Host "✅ Started."


