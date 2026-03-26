# PowerShell script to start all foodapp services
Write-Host "Starting Food Ordering Microservices Application..." -ForegroundColor Green
Write-Host ""

Write-Host "Starting MongoDB..." -ForegroundColor Yellow
Start-Process -FilePath "node" -ArgumentList "start-mongo.js" -NoNewWindow

Start-Sleep -Seconds 3

Write-Host "Starting API Gateway..." -ForegroundColor Yellow
Start-Process -FilePath "node" -ArgumentList "api-gateway/server.js" -NoNewWindow

Write-Host "Starting User Service..." -ForegroundColor Yellow
Start-Process -FilePath "node" -ArgumentList "user-service/server.js" -NoNewWindow

Write-Host "Starting Config Service..." -ForegroundColor Yellow
Start-Process -FilePath "node" -ArgumentList "config-service/server.js" -NoNewWindow

Write-Host "Starting Recipe Service..." -ForegroundColor Yellow
Start-Process -FilePath "node" -ArgumentList "recipe-service/server.js" -NoNewWindow

Write-Host "Starting Order Service..." -ForegroundColor Yellow
Start-Process -FilePath "node" -ArgumentList "order-service/server.js" -NoNewWindow

Write-Host "Starting Notification Service..." -ForegroundColor Yellow
Start-Process -FilePath "node" -ArgumentList "notification-service/server.js" -NoNewWindow

Write-Host "Starting Frontend..." -ForegroundColor Yellow
Set-Location "frontend"
Start-Process -FilePath "cmd.exe" -ArgumentList "/c npm run dev" -NoNewWindow
Set-Location ".."

Write-Host ""
Write-Host "All services are starting up..." -ForegroundColor Green
Write-Host "Frontend will be available at: http://localhost:5173/" -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop all services" -ForegroundColor Red

# Keep the script running
try {
    while ($true) {
        Start-Sleep -Seconds 1
    }
} catch {
    Write-Host "Stopping all services..." -ForegroundColor Red
}