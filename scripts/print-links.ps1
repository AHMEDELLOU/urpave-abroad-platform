$ErrorActionPreference = "SilentlyContinue"
Start-Sleep -Seconds 5

$ports = @(5173, 5174, 8001)
$allUp = $true

foreach ($p in $ports) {
    $listening = netstat -ano | Select-String ":$p"
    if (-not $listening) {
        $allUp = $false
    }
}

if ($allUp) {
    Write-Host "`n========================================"
    Write-Host "Urpave Abroad is running"
    Write-Host "========================================"
    Write-Host "Student Main Page: http://localhost:5173"
    Write-Host "Admin Panel:       http://localhost:5174"
    Write-Host "API Docs:          http://localhost:8001/docs"
    Write-Host "========================================`n"
} else {
    Write-Host "`nWarning: Services took too long to start or failed. Check logs above.`n" -ForegroundColor Yellow
}
