# Test Frontend Registration Flow
Write-Host "Testing Frontend Registration API..." -ForegroundColor Cyan
Write-Host ""

# Test via API Gateway
Write-Host "Test: POST http://localhost:5000/api/auth/register" -ForegroundColor Yellow
$body = @{
    email = "frontendtest@example.com"
    password = "test@123"
    firstName = "Test"
    lastName = "User"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" `
        -Method POST `
        -Body $body `
        -ContentType "application/json"
    
    Write-Host "✅ SUCCESS!" -ForegroundColor Green
    Write-Host "Status: 201 Created" -ForegroundColor Green
    Write-Host ""
    Write-Host "Response:" -ForegroundColor Cyan
    Write-Host ($response | ConvertTo-Json -Depth 3) -ForegroundColor White
    Write-Host ""
    Write-Host "User registered:" -ForegroundColor Green
    Write-Host "  Email: $($response.user.email)" -ForegroundColor Cyan
    Write-Host "  Name: $($response.user.firstName) $($response.user.lastName)" -ForegroundColor Cyan
    Write-Host "  Token: $($response.token.Substring(0, 30))..." -ForegroundColor Gray
} catch {
    Write-Host "❌ ERROR!" -ForegroundColor Red
    Write-Host "Message: $($_.Exception.Message)" -ForegroundColor Red
    
    if ($_.Exception.Response) {
        $statusCode = $_.Exception.Response.StatusCode.value__
        Write-Host "Status Code: $statusCode" -ForegroundColor Yellow
        
        $stream = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($stream)
        $errorBody = $reader.ReadToEnd()
        Write-Host "Error Response: $errorBody" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "Test complete!" -ForegroundColor Cyan

