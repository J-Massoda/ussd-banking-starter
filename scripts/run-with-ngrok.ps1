param(
  [int]$Port = 3000,
  [int]$WaitSeconds = 30
)

Write-Host "Starting ngrok on port $Port..."
$ngrokProc = Start-Process -FilePath "ngrok" -ArgumentList "http $Port" -PassThru

$publicUrl = $null
$attempt = 0
Write-Host "Waiting for ngrok to expose a public URL (this may take a few seconds)..."
while (-not $publicUrl -and $attempt -lt $WaitSeconds) {
  Start-Sleep -Seconds 1
  try {
    $tunnels = Invoke-RestMethod -Uri http://127.0.0.1:4040/api/tunnels -UseBasicParsing -ErrorAction Stop
    if ($tunnels.tunnels -and $tunnels.tunnels[0]) {
      $publicUrl = $tunnels.tunnels[0].public_url
    }
  } catch {
    # ignore until the ngrok API becomes available
  }
  $attempt++
}

if (-not $publicUrl) {
  Write-Host "Failed to get ngrok public URL from http://127.0.0.1:4040/api/tunnels within $WaitSeconds seconds." -ForegroundColor Red
  exit 1
}

Write-Host "ngrok public URL: $publicUrl"

Write-Host "Starting server (npm start) in a new PowerShell window..."
Start-Process -FilePath "powershell" -ArgumentList "-NoExit","-Command","npm start"

# Give server a moment to boot
Start-Sleep -Seconds 2

$env:URL = "$publicUrl/ussd"
Write-Host "Running tests against $env:URL"

npm run test:ussd

Write-Host "Done. If you want to stop ngrok, close its window or terminate the process." -ForegroundColor Green
