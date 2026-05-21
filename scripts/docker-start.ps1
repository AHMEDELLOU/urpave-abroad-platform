$ErrorActionPreference = "SilentlyContinue"

# Check if Docker is running
docker info > $null 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Docker Desktop is not running. Open Docker Desktop first." -ForegroundColor Red
    exit 1
}

Write-Host "Starting Docker Services..." -ForegroundColor Yellow

# Start docker-compose in detached mode
docker compose up -d --build

Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "🐳 Docker Services:" -ForegroundColor Blue
Write-Host "http://localhost:8001/docs"
Write-Host "http://localhost:9092"
Write-Host "http://localhost:3000"
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━`n" -ForegroundColor Cyan

# Follow the logs
docker compose logs -f
