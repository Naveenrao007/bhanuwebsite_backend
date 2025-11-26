# Test Registration Endpoint
Write-Host "Testing Registration API..." -ForegroundColor Cyan
Write-Host ""

$body = @{
    email = "test@gmail.com"
    password = "test@123"
    firstName = "test"
    lastName = "test last name"
} | ConvertTo-Json

Write-Host "Request URL: http://localhost:5000/api/auth/register" -ForegroundColor Yellow
Write-Host "Request Body:" -ForegroundColor Yellow
Write-Host $body -ForegroundColor Gray
Write-Host ""

try {
    $response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/register" `
        -Method POST `
        -Body $body `
        -ContentType "application/json" `
        -ErrorAction Stop
    
    Write-Host "✅ Success!" -ForegroundColor Green
    Write-Host "Status Code: $($response.StatusCode)" -ForegroundColor Green
    Write-Host "Response:" -ForegroundColor Green
    Write-Host $response.Content -ForegroundColor White
    
    # Extract token if present
    $jsonResponse = $response.Content | ConvertFrom-Json
    if ($jsonResponse.token) {
        Write-Host ""
        Write-Host "Token: $($jsonResponse.token)" -ForegroundColor Cyan
    }
} catch {
    Write-Host "❌ Error occurred!" -ForegroundColor Red
    Write-Host "Status Code: $($_.Exception.Response.StatusCode.value__)" -ForegroundColor Red
    
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $responseBody = $reader.ReadToEnd()
        Write-Host "Error Response:" -ForegroundColor Red
        Write-Host $responseBody -ForegroundColor Yellow
    } else {
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}

