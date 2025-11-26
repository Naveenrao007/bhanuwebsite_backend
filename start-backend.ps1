# Backend Startup Script
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Starting Backend Services" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if we're in the backend directory
if (-not (Test-Path "package.json")) {
    Write-Host "Error: Please run this script from the backend directory" -ForegroundColor Red
    exit 1
}

# Check if dependencies are installed
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing root dependencies..." -ForegroundColor Yellow
    npm install
}

# Check each service
$services = @("api-gateway", "user-service", "product-service", "cart-service", "order-service", "payment-service")
foreach ($service in $services) {
    if (-not (Test-Path "$service/node_modules")) {
        Write-Host "Installing dependencies for $service..." -ForegroundColor Yellow
        Set-Location $service
        npm install
        Set-Location ..
    }
}

Write-Host ""
Write-Host "Starting all services..." -ForegroundColor Green
Write-Host "API Gateway will be available at: http://localhost:5000" -ForegroundColor Cyan
Write-Host ""

# Start all services
npm run dev

