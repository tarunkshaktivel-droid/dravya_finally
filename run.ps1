$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$BackendDir = Join-Path $Root "backend"
$FrontendDir = Join-Path $Root "frontend"

# Pick working Python launcher
$PyExe = $null
if (Get-Command py -ErrorAction SilentlyContinue) {
    $PyExe = "py"
} elseif (Get-Command python -ErrorAction SilentlyContinue) {
    $PyExe = "python"
} else {
    throw "Python was not found. Install Python 3.11+ and re-run."
}

# Copy .env.example to .env on first run if missing
$EnvFile = Join-Path $BackendDir ".env"
$EnvExample = Join-Path $BackendDir ".env.example"
if (-not (Test-Path $EnvFile) -and (Test-Path $EnvExample)) {
    Copy-Item $EnvExample $EnvFile
    Write-Host "Created backend\.env from .env.example (update DATABASE_URL password if needed)."
}

# Start Docker Postgres only if port 5432 is not already listening
$pgListening = Get-NetTCPConnection -LocalPort 5432 -State Listen -ErrorAction SilentlyContinue
if ($pgListening) {
    Write-Host "1. PostgreSQL is already listening on port 5432."
} elseif (Get-Command docker -ErrorAction SilentlyContinue) {
    Write-Host "1. Starting PostgreSQL via Docker..."
    Push-Location $BackendDir
    docker compose up -d
    Pop-Location
} else {
    Write-Host "1. Make sure PostgreSQL is running on port 5432."
}

Write-Host "2. Installing backend dependencies..."
& $PyExe -m pip install -q -r (Join-Path $BackendDir "requirements.txt")

Write-Host "3. Installing frontend dependencies if needed..."
if (-not (Test-Path (Join-Path $FrontendDir "node_modules"))) {
    npm --prefix $FrontendDir install
}

Write-Host "4. Launching Flask backend (http://127.0.0.1:5000) and React frontend (http://localhost:5173)..."
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$BackendDir'; $PyExe app.py"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$FrontendDir'; npm run dev"
