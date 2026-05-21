$ErrorActionPreference = "SilentlyContinue"
$ports = @(5173,5174,5175,5176,5177,5178,5179,5180,8001,8002,8003,8010,6379)
$maxRetries = 4



# Stop Docker containers using these ports
if (Get-Command docker -ErrorAction SilentlyContinue) {
    # Check if docker daemon is running
    docker info > $null 2>&1
    if ($LASTEXITCODE -eq 0) {
        $containers = docker ps -q
        if ($containers) {
            foreach ($c in $containers) {
                $portsMapped = docker port $c
                foreach ($port in $ports) {
                    if ($portsMapped -match ":$port\b") {
                        Write-Host "Stopping Docker container $c using port $port..."
                        docker stop $c | Out-Null
                    }
                }
            }
        }
    } else {
    }
}
foreach ($port in $ports) {
    $isFree = $false

    for ($i = 0; $i -lt $maxRetries; $i++) {
        $lines = netstat -ano | Select-String ":$port\b"
        
        if ($lines) {
            $pidsToKill = @()
            foreach ($line in $lines) {
                $pidRaw = ($line.ToString().Trim() -split '\s+')[-1]
                $pidClean = $pidRaw -replace '[^\d]', ''
                if ($pidClean -and $pidClean -ne "0") {
                    $pidsToKill += $pidClean
                }
            }
            
            $pidsToKill = $pidsToKill | Select-Object -Unique

            if ($pidsToKill) {
                foreach ($targetPid in $pidsToKill) {
                    Write-Host "Killing PID $targetPid on port $port"
                    taskkill /PID $targetPid /F /T | Out-Null
                }
                Start-Sleep -Seconds 2
            } else {
                # Only PID 0 (TIME_WAIT) exists. We can't kill it.
                Write-Host "Port $port is in TIME_WAIT (PID 0). Assuming it's free enough." -ForegroundColor Yellow
                $isFree = $true
                break
            }
        } else {
            $isFree = $true
            break
        }
    }

    if (-not $isFree) {
        Write-Host "ERROR: Port $port is still locked after $maxRetries attempts! Please manually kill the process." -ForegroundColor Red
        exit 1
    }
}
