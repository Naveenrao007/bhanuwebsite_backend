# Test Registration with Logging
Write-Host "`n=== Testing Registration with Request Body Logging ===" -ForegroundColor Cyan
Write-Host ""

$testData = @{
    email = "test@gmail.com"
    password = "test@123"
    firstName = "test "
    lastName = "test naveen"
} | ConvertTo-Json

Write-Host "Test Data:" -ForegroundColor Yellow
Write-Host $testData -ForegroundColor Gray
Write-Host ""

Write-Host "Sending request to: http://localhost:5000/api/auth/register" -ForegroundColor Yellow
Write-Host ""

try {
    $response = Invoke-RestMethod `
        -Uri "http://localhost:5000/api/auth/register" `
        -Method POST `
        -Body $testData `
        -ContentType "application/json" `
        -ErrorAction Stop
    
    Write-Host "✅ SUCCESS!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Response:" -ForegroundColor Cyan
    Write-Host ($response | ConvertTo-Json -Depth 3) -ForegroundColor White
    Write-Host ""
    Write-Host "Check backend console for request body logs:" -ForegroundColor Yellow
    Write-Host "  - [API Gateway] Request Body" -ForegroundColor Gray
    Write-Host "  - [User Service] Request Body" -ForegroundColor Gray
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
    Write-Host "Check backend console for request body logs:" -ForegroundColor Yellow
    Write-Host "  - [API Gateway] Request Body" -ForegroundColor Gray
    Write-Host "  - [User Service] Request Body" -ForegroundColor Gray
}

Write-Host ""

