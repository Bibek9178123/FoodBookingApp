# PowerShell script to test booking flow and verify pending payments
$baseUrl = "http://localhost:5000"

Write-Host "=== Testing Booking Flow and Pending Payments ===" -ForegroundColor Green

# Step 1: Register test user (if needed)
Write-Host "`n1. Registering test user..." -ForegroundColor Yellow
$registerResponse = Invoke-RestMethod -Uri "$baseUrl/api/users/register" -Method Post -ContentType "application/json" -Body (Get-Content "test-user-login.json" -Raw) -ErrorAction SilentlyContinue
if ($registerResponse) {
    Write-Host "User registered successfully" -ForegroundColor Green
} else {
    Write-Host "User might already exist or registration failed" -ForegroundColor Yellow
}

# Step 2: Login to get JWT token
Write-Host "`n2. Logging in to get JWT token..." -ForegroundColor Yellow
try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/api/users/login" -Method Post -ContentType "application/json" -Body (Get-Content "test-user-login.json" -Raw)
    $userToken = $loginResponse.token
    Write-Host "Login successful. Token obtained." -ForegroundColor Green
    Write-Host "User ID: $($loginResponse.userId)" -ForegroundColor Cyan
} catch {
    Write-Host "Login failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Step 3: Create booking with payment
Write-Host "`n3. Creating booking with payment..." -ForegroundColor Yellow
try {
    $headers = @{
        "Authorization" = "Bearer $userToken"
        "Content-Type" = "application/json"
    }
    
    $bookingResponse = Invoke-RestMethod -Uri "$baseUrl/api/bookings" -Method Post -Headers $headers -Body (Get-Content "test-booking.json" -Raw)
    Write-Host "Booking created successfully!" -ForegroundColor Green
    Write-Host "Booking ID: $($bookingResponse.bookingId)" -ForegroundColor Cyan
    Write-Host "Payment ID: $($bookingResponse.paymentId)" -ForegroundColor Cyan
} catch {
    Write-Host "Booking creation failed: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Response: $($_.Exception.Response)" -ForegroundColor Red
    exit 1
}

# Step 4: Login as admin to check pending payments
Write-Host "`n4. Logging in as admin..." -ForegroundColor Yellow
$adminCredentials = @{
    "email" = "admin@foodbooking.com"
    "password" = "adminpassword"
} | ConvertTo-Json

try {
    $adminLoginResponse = Invoke-RestMethod -Uri "$baseUrl/api/admin/login" -Method Post -ContentType "application/json" -Body $adminCredentials
    $adminToken = $adminLoginResponse.token
    Write-Host "Admin login successful!" -ForegroundColor Green
} catch {
    Write-Host "Admin login failed: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Step 5: Check admin payments for pending status
Write-Host "`n5. Checking admin payments for pending entries..." -ForegroundColor Yellow
try {
    $adminHeaders = @{
        "Authorization" = "Bearer $adminToken"
    }
    
    $paymentsResponse = Invoke-RestMethod -Uri "$baseUrl/api/admin/payments" -Method Get -Headers $adminHeaders
    
    Write-Host "Total payments in system: $($paymentsResponse.payments.Count)" -ForegroundColor Cyan
    
    # Filter for pending payments
    $pendingPayments = $paymentsResponse.payments | Where-Object { $_.status -eq "pending" }
    
    if ($pendingPayments.Count -gt 0) {
        Write-Host "Found $($pendingPayments.Count) pending payment(s):" -ForegroundColor Green
        $pendingPayments | ForEach-Object {
            Write-Host "  - Payment ID: $($_.paymentId)" -ForegroundColor White
            Write-Host "    User: $($_.userId)" -ForegroundColor White
            Write-Host "    Amount: $($_.amount)" -ForegroundColor White
            Write-Host "    Method: $($_.paymentMethod)" -ForegroundColor White
            Write-Host "    Status: $($_.status)" -ForegroundColor White
            Write-Host "    Created: $($_.createdAt)" -ForegroundColor White
            Write-Host ""
        }
    } else {
        Write-Host "No pending payments found." -ForegroundColor Yellow
    }
    
    # Show all payments for debugging
    Write-Host "`nAll payments in system:" -ForegroundColor Cyan
    $paymentsResponse.payments | ForEach-Object {
        Write-Host "  - ID: $($_.paymentId), Status: $($_.status), Amount: $($_.amount), Method: $($_.paymentMethod)" -ForegroundColor White
    }
    
} catch {
    Write-Host "Failed to fetch admin payments: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== Test Complete ===" -ForegroundColor Green
