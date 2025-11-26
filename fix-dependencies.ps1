# Fix Dependencies Script
# This ensures all devDependencies are installed properly

Write-Host "Installing dependencies for all services..." -ForegroundColor Cyan

$services = @(
    "api-gateway",
    "user-service",
    "product-service",
    "cart-service",
    "order-service",
    "payment-service"
)

foreach ($service in $services) {
    Write-Host "`nInstalling dependencies for $service..." -ForegroundColor Yellow
    Set-Location "backend\$service"
    
    # Install all dependencies including devDependencies
    npm install
    
    Set-Location ..\..
    Write-Host "✓ $service dependencies installed" -ForegroundColor Green
}

Write-Host "`nAll dependencies installed successfully!" -ForegroundColor Green
Write-Host "You can now run: npm run dev" -ForegroundColor Cyan

