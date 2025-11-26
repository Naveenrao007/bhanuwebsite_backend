# Setup Local Environment Files
# This script creates .env files for all services

Write-Host "Setting up local environment files..." -ForegroundColor Cyan

$envFiles = @{
    "user-service/.env" = @"
PORT=5001
DATABASE_URL=postgresql://postgres:Naveen@1234@localhost:5432/bhanuwebsite
JWT_SECRET=your-secret-key-change-in-production
"@
    "product-service/.env" = @"
PORT=5002
DATABASE_URL=postgresql://postgres:Naveen@1234@localhost:5432/bhanuwebsite
"@
    "order-service/.env" = @"
PORT=5004
DATABASE_URL=postgresql://postgres:Naveen@1234@localhost:5432/bhanuwebsite
CART_SERVICE_URL=http://localhost:5003
PRODUCT_SERVICE_URL=http://localhost:5002
PAYMENT_SERVICE_URL=http://localhost:5005
USER_SERVICE_URL=http://localhost:5001
"@
    "payment-service/.env" = @"
PORT=5005
DATABASE_URL=postgresql://postgres:Naveen@1234@localhost:5432/bhanuwebsite
STRIPE_SECRET_KEY=your-stripe-secret-key
"@
    "cart-service/.env" = @"
PORT=5003
REDIS_HOST=localhost
REDIS_PORT=6379
USER_SERVICE_URL=http://localhost:5001
PRODUCT_SERVICE_URL=http://localhost:5002
"@
    "api-gateway/.env" = @"
PORT=5000
USER_SERVICE_URL=http://localhost:5001
PRODUCT_SERVICE_URL=http://localhost:5002
CART_SERVICE_URL=http://localhost:5003
ORDER_SERVICE_URL=http://localhost:5004
PAYMENT_SERVICE_URL=http://localhost:5005
JWT_SECRET=your-secret-key-change-in-production
"@
}

foreach ($file in $envFiles.Keys) {
    $filePath = Join-Path "backend" $file
    $content = $envFiles[$file]
    
    # Create directory if it doesn't exist
    $dir = Split-Path $filePath -Parent
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force | Out-Null
    }
    
    # Write file
    Set-Content -Path $filePath -Value $content -Force
    Write-Host "Created: $filePath" -ForegroundColor Green
}

# Create frontend .env
$frontendEnv = @"
VITE_API_URL=http://localhost:5000
"@
Set-Content -Path "frontend/.env" -Value $frontendEnv -Force
Write-Host "Created: frontend/.env" -ForegroundColor Green

Write-Host "`nEnvironment files created successfully!" -ForegroundColor Green

