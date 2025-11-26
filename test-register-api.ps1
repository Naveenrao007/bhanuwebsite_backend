# Test Register API
Write-Host "Testing Register API..." -ForegroundColor Cyan
Write-Host ""

# Test 1: Direct User Service
Write-Host "Test 1: Direct User Service (port 5001)" -ForegroundColor Yellow
$body1 = '{"email":"directtest@gmail.com","password":"test@123","firstName":"test","lastName":"test"}'
try {
    $r1 = Invoke-WebRequest -Uri "http://localhost:5001/api/auth/register" -Method POST -Body $body1 -ContentType "application/json" -UseBasicParsing
    Write-Host "✅ Direct User Service: SUCCESS (Status $($r1.StatusCode))" -ForegroundColor Green
} catch {
    Write-Host "❌ Direct User Service: FAILED - $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Test 2: Via API Gateway
Write-Host "Test 2: Via API Gateway (port 5000)" -ForegroundColor Yellow
$body2 = '{"email":"gatewaytest@gmail.com","password":"test@123","firstName":"test","lastName":"test"}'
try {
    $r2 = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/register" -Method POST -Body $body2 -ContentType "application/json" -UseBasicParsing
    Write-Host "✅ API Gateway: SUCCESS (Status $($r2.StatusCode))" -ForegroundColor Green
    Write-Host "Response: $($r2.Content)" -ForegroundColor Gray
} catch {
    Write-Host "❌ API Gateway: FAILED" -ForegroundColor Red
    Write-Host "Status: $($_.Exception.Response.StatusCode.value__)" -ForegroundColor Yellow
    $stream = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($stream)
    $errorBody = $reader.ReadToEnd()
    Write-Host "Error: $errorBody" -ForegroundColor Red
}

Write-Host ""
Write-Host "Test complete!" -ForegroundColor Cyan

