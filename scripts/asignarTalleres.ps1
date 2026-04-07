$FIREBASE_URL = "https://powercar-603c3-default-rtdb.firebaseio.com"

Write-Host "Obteniendo usuarios registrados..." -ForegroundColor Cyan

$usersResponse = Invoke-WebRequest -Uri "$FIREBASE_URL/registeredUsers.json" -UseBasicParsing -Method Get
$usersJson = $usersResponse.Content

# Parsear JSON manualmente para evitar problemas de claves duplicadas
$usersMatch = Select-String -Pattern '"([^"]+)":' -InputObject $usersJson -AllMatches
$usernames = $usersMatch.Matches | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique

if ($usernames.Count -gt 0) {
    Write-Host "Encontrados $($usernames.Count) usuarios" -ForegroundColor Green
    Write-Host ""

    $talleres = @{
        "Taller Centro" = "user"
        "Taller Norte" = "mechanic"
        "Taller Sur" = "admin"
    }

    Write-Host "Asignando talleres..." -ForegroundColor Green

    foreach ($username in $usernames) {
        if ($username -ne "workshops") {
            $body = $talleres | ConvertTo-Json
            $response = Invoke-WebRequest -Uri "$FIREBASE_URL/registeredUsers/$username/workshops.json" -UseBasicParsing -Method Put -Headers @{"Content-Type" = "application/json"} -Body $body
            Write-Host "  OK: $username" -ForegroundColor Green
        }
    }

    Write-Host ""
    Write-Host "Listo! Astalleres fueron asignados" -ForegroundColor Cyan
}


