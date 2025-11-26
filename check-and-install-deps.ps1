# Check and Install Dependencies Script
# This script checks if all dependencies are installed and installs them if missing

Write-Host "Checking dependencies for all services..." -ForegroundColor Cyan
Write-Host ""

$services = @(
    "api-gateway",
    "user-service",
    "product-service",
    "cart-service",
    "order-service",
    "payment-service"
)

$missingDeps = @()

foreach ($service in $services) {
    $servicePath = Join-Path "backend" $service
    
    if (-not (Test-Path $servicePath)) {
        Write-Host "⚠️  $service - Directory not found" -ForegroundColor Yellow
        continue
    }
    
    $nodeModulesPath = Join-Path $servicePath "node_modules"
    $packageJsonPath = Join-Path $servicePath "package.json"
    
    if (-not (Test-Path $packageJsonPath)) {
        Write-Host "⚠️  $service - package.json not found" -ForegroundColor Yellow
        continue
    }
    
    if (-not (Test-Path $nodeModulesPath)) {
        Write-Host "❌ $service - node_modules missing" -ForegroundColor Red
        $missingDeps += $service
    } else {
        # Check for @types/node in api-gateway
        if ($service -eq "api-gateway") {
            $typesNodePath = Join-Path $nodeModulesPath "@types\node"
            if (-not (Test-Path $typesNodePath)) {
                Write-Host "⚠️  $service - @types/node missing" -ForegroundColor Yellow
                $missingDeps += $service
            } else {
                Write-Host "✅ $service - All dependencies installed" -ForegroundColor Green
            }
        } else {
            Write-Host "✅ $service - Dependencies installed" -ForegroundColor Green
        }
    }
}

Write-Host ""

if ($missingDeps.Count -gt 0) {
    Write-Host "Installing missing dependencies..." -ForegroundColor Yellow
    Write-Host ""
    
    # Install root dependencies first
    if (-not (Test-Path "backend\node_modules")) {
        Write-Host "Installing root dependencies..." -ForegroundColor Yellow
        Set-Location backend
        npm install
        Set-Location ..
    }
    
    # Install service dependencies
    foreach ($service in $missingDeps) {
        Write-Host "Installing dependencies for $service..." -ForegroundColor Yellow
        Set-Location "backend\$service"
        npm install
        Set-Location ..\..
    }
    
    Write-Host ""
    Write-Host "✅ All dependencies installed!" -ForegroundColor Green
} else {
    Write-Host "✅ All dependencies are already installed!" -ForegroundColor Green
}

Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Generate Prisma clients (if needed):" -ForegroundColor White
Write-Host "   cd backend/user-service && npx prisma generate && cd ../.." -ForegroundColor Gray
Write-Host "   cd backend/product-service && npx prisma generate && cd ../.." -ForegroundColor Gray
Write-Host "   cd backend/order-service && npx prisma generate && cd ../.." -ForegroundColor Gray
Write-Host "   cd backend/payment-service && npx prisma generate && cd ../.." -ForegroundColor Gray
Write-Host ""
Write-Host "2. Start services:" -ForegroundColor White
Write-Host "   cd backend && npm run dev" -ForegroundColor Gray

