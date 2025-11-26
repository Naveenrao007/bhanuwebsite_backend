# Quick Test for Registration
Write-Host "`n=== Testing Registration API ===" -ForegroundColor Cyan
Write-Host ""

# Test data
$testData = @{
    email = "quicktest@example.com"
    password = "test@123"
    firstName = "Quick"
    lastName = "Test"
} | ConvertTo-Json

Write-Host "Testing: POST http://localhost:5000/api/auth/register" -ForegroundColor Yellow
Write-Host "Payload: $testData" -ForegroundColor Gray
Write-Host ""

try {
    $response = Invoke-RestMethod `
        -Uri "http://localhost:5000/api/auth/register" `
        -Method POST `
        -Body $testData `
        -ContentType "application/json" `
        -ErrorAction Stop
    
    Write-Host "✅ SUCCESS!" -ForegroundColor Green
    Write-Host "Status: 201 Created" -ForegroundColor Green
    Write-Host ""
    Write-Host "User Created:" -ForegroundColor Cyan
    Write-Host "  ID: $($response.user.id)" -ForegroundColor White
    Write-Host "  Email: $($response.user.email)" -ForegroundColor White
    Write-Host "  Name: $($response.user.firstName) $($response.user.lastName)" -ForegroundColor White
    Write-Host ""
    Write-Host "Token: $($response.token.Substring(0, 30))..." -ForegroundColor Gray
    Write-Host ""
    Write-Host "✅ Registration API is working correctly!" -ForegroundColor Green
} catch {
    Write-Host "❌ ERROR!" -ForegroundColor Red
    Write-Host ""
    
    if ($_.Exception.Response) {
        $statusCode = $_.Exception.Response.StatusCode.value__
        Write-Host "Status Code: $statusCode" -ForegroundColor Yellow
        
        $stream = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($stream)
        $errorBody = $reader.ReadToEnd()
        Write-Host "Error Response: $errorBody" -ForegroundColor Yellow
    } else {
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    }
    
    Write-Host ""
    Write-Host "Troubleshooting:" -ForegroundColor Cyan
    Write-Host "1. Ensure API Gateway is running on port 5000" -ForegroundColor White
    Write-Host "2. Ensure User Service is running on port 5001" -ForegroundColor White
    Write-Host "3. Check backend console for error messages" -ForegroundColor White
}

Write-Host ""

