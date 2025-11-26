# Start Backend Services Script
# This script starts all backend services - Frontend only needs ONE port (5000)!

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "🚀 Starting Backend Services" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "📌 IMPORTANT: Frontend only needs ONE port!" -ForegroundColor Yellow
Write-Host "   Frontend URL: http://localhost:5000" -ForegroundColor White
Write-Host "   (Other ports are internal - handled automatically)" -ForegroundColor Gray
Write-Host ""

# Check if we're in the backend directory
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Error: Please run this script from the backend directory" -ForegroundColor Red
    exit 1
}

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "⚠️  Dependencies not installed. Installing..." -ForegroundColor Yellow
    npm install
}

# Check if services have dependencies
$services = @("api-gateway", "user-service", "product-service", "cart-service", "order-service", "payment-service")
foreach ($service in $services) {
    if (-not (Test-Path "$service/node_modules")) {
        Write-Host "⚠️  Installing dependencies for $service..." -ForegroundColor Yellow
        Set-Location $service
        npm install
        Set-Location ..
    }
}

Write-Host ""
Write-Host "✅ Starting all services on single command..." -ForegroundColor Green
Write-Host ""
Write-Host "📡 Services will start:" -ForegroundColor Cyan
Write-Host "   • API Gateway: http://localhost:5000 ← Frontend connects here!" -ForegroundColor White
Write-Host "   • User Service: port 5001 (internal)" -ForegroundColor Gray
Write-Host "   • Product Service: port 5002 (internal)" -ForegroundColor Gray
Write-Host "   • Cart Service: port 5003 (internal)" -ForegroundColor Gray
Write-Host "   • Order Service: port 5004 (internal)" -ForegroundColor Gray
Write-Host "   • Payment Service: port 5005 (internal)" -ForegroundColor Gray
Write-Host ""
Write-Host "Press Ctrl+C to stop all services" -ForegroundColor Yellow
Write-Host ""

# Start services
npm run dev

