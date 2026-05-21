$lines = netstat -ano | Select-String ":5173\b"
$pidsToKill = @()
foreach ($line in $lines) {
    $pidRaw = ($line.ToString().Trim() -split '\s+')[-1]
    $pidClean = $pidRaw -replace '[^\d]', ''
    if ($pidClean -and $pidClean -ne "0") {
        $pidsToKill += $pidClean
    }
}
Write-Host "pidsToKill before unique: $($pidsToKill.Count)"
$pidsToKill = $pidsToKill | Select-Object -Unique
Write-Host "pidsToKill after unique: " $pidsToKill
if ($pidsToKill) {
    Write-Host "IT WORKED"
} else {
    Write-Host "IT FAILED"
}
