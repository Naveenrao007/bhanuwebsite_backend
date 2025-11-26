# Simple script to add dummy products
# This script uses the Node.js populate script

Write-Host "Adding dummy products to database..." -ForegroundColor Cyan
Write-Host ""

# Check if we're in the right directory
if (-not (Test-Path "product-service")) {
    Write-Host "Please run this script from the backend directory" -ForegroundColor Red
    exit 1
}

# Navigate to product-service to use Prisma
Set-Location product-service

# Check if Prisma client is generated
if (-not (Test-Path "node_modules\@prisma\client")) {
    Write-Host "Generating Prisma client..." -ForegroundColor Yellow
    npx prisma generate
}

# Run the populate script
Write-Host "Running populate script..." -ForegroundColor Yellow
Set-Location ..
node populate-products.js

Set-Location product-service

Write-Host ""
Write-Host "Done! Check your database or API to see the products." -ForegroundColor Green

