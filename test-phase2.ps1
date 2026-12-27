#!/usr/bin/env pwsh

# Phase 2 Verification Tests - Controlled synthetic testing

$BASE_URL = "http://localhost:3001/api"
$PASSED = 0
$FAILED = 0

Write-Output "`n╔════════════════════════════════════════╗"
Write-Output "║  PHASE 2 VERIFICATION - LIVE TESTS     ║"
Write-Output "╚════════════════════════════════════════╝`n"

# TEST 1: Health Check
Write-Output "TEST 1: Health Check"
$uri = "$BASE_URL/health"
try {
    $response = Invoke-WebRequest -Uri $uri -Method GET -UseBasicParsing -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Output "✓ PASSED - Status: 200"
        $PASSED++
    }
} catch {
    Write-Output "✗ FAILED: $($_.Exception.Message)"
    $FAILED++
}

Write-Output "`nWaiting 3 seconds (rate limiter)...`n"
Start-Sleep -Seconds 3

# TEST 2: Register Student
$studentEmail = "phase2student$(Get-Random -Minimum 10000 -Maximum 99999)@supabase.test"
$registerBody = @{
    email = $studentEmail
    password = "Phase2Test@1234"
    full_name = "Phase 2 Student Test"
    role = "student"
} | ConvertTo-Json

Write-Output "TEST 2: Register Student"
Write-Output "Email: $studentEmail"
$uri = "$BASE_URL/auth/register"
$studentToken = $null
try {
    $response = Invoke-WebRequest -Uri $uri -Method POST -Body $registerBody -ContentType "application/json" -UseBasicParsing -TimeoutSec 5
    if ($response.StatusCode -eq 201) {
        Write-Output "✓ PASSED - Status: 201"
        $PASSED++
        $json = $response.Content | ConvertFrom-Json
        Write-Output "User ID: $($json.user.id)"
    }
} catch {
    $status = $_.Exception.Response.StatusCode
    Write-Output "✗ FAILED - Status: $status"
    Write-Output "Message: $($_.Exception.Message)"
    $FAILED++
}

Start-Sleep -Seconds 3

# TEST 3: Register Mentor
$mentorEmail = "phase2mentor$(Get-Random -Minimum 10000 -Maximum 99999)@supabase.test"
$registerBody = @{
    email = $mentorEmail
    password = "Phase2Test@1234"
    full_name = "Phase 2 Mentor Test"
    role = "mentor"
} | ConvertTo-Json

Write-Output "`nTEST 3: Register Mentor"
Write-Output "Email: $mentorEmail"
try {
    $response = Invoke-WebRequest -Uri $uri -Method POST -Body $registerBody -ContentType "application/json" -UseBasicParsing -TimeoutSec 5
    if ($response.StatusCode -eq 201) {
        Write-Output "✓ PASSED - Status: 201"
        $PASSED++
    }
} catch {
    $status = $_.Exception.Response.StatusCode
    Write-Output "✗ FAILED - Status: $status"
    $FAILED++
}

Start-Sleep -Seconds 3

# TEST 4: Login Student
$loginBody = @{
    email = $studentEmail
    password = "Phase2Test@1234"
} | ConvertTo-Json

Write-Output "`nTEST 4: Login Student"
$uri = "$BASE_URL/auth/login"
try {
    $response = Invoke-WebRequest -Uri $uri -Method POST -Body $loginBody -ContentType "application/json" -UseBasicParsing -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Output "✓ PASSED - Status: 200"
        $PASSED++
        $json = $response.Content | ConvertFrom-Json
        $studentToken = $json.session.access_token
        Write-Output "Access Token obtained: $($studentToken.Substring(0, 20))... (truncated)"
    }
} catch {
    $status = $_.Exception.Response.StatusCode
    Write-Output "✗ FAILED - Status: $status"
    $FAILED++
}

# TEST 5: Get Current User (Protected Route)
Write-Output "`nTEST 5: Get Current User (Protected)"
if ($studentToken) {
    $uri = "$BASE_URL/auth/me"
    try {
        $response = Invoke-WebRequest -Uri $uri -Method GET -Headers @{"Authorization" = "Bearer $studentToken"} -UseBasicParsing -TimeoutSec 5
        if ($response.StatusCode -eq 200) {
            Write-Output "✓ PASSED - Status: 200"
            $PASSED++
            $json = $response.Content | ConvertFrom-Json
            Write-Output "Email: $($json.email)`nRole: $($json.role)`nRole Status: $($json.role_status)"
        }
    } catch {
        $status = $_.Exception.Response.StatusCode
        Write-Output "✗ FAILED - Status: $status"
        $FAILED++
    }
} else {
    Write-Output "⏭ SKIPPED - No token available"
}

# TEST 6: Protected Route Without Token (Unauthorized)
Write-Output "`nTEST 6: Protected Route Without Token"
$uri = "$BASE_URL/auth/me"
try {
    $response = Invoke-WebRequest -Uri $uri -Method GET -UseBasicParsing -TimeoutSec 5
    Write-Output "✗ FAILED - Should have returned 401"
    $FAILED++
} catch {
    $status = $_.Exception.Response.StatusCode
    if ($status -eq 401) {
        Write-Output "✓ PASSED - Status: 401 (Unauthorized as expected)"
        $PASSED++
    } else {
        Write-Output "✗ FAILED - Expected 401, got $status"
        $FAILED++
    }
}

# TEST 7: Invalid Token (Unauthorized)
Write-Output "`nTEST 7: Protected Route With Invalid Token"
$uri = "$BASE_URL/auth/me"
try {
    $response = Invoke-WebRequest -Uri $uri -Method GET -Headers @{"Authorization" = "Bearer invalid_token_xyz"} -UseBasicParsing -TimeoutSec 5
    Write-Output "✗ FAILED - Should have returned 401"
    $FAILED++
} catch {
    $status = $_.Exception.Response.StatusCode
    if ($status -eq 401) {
        Write-Output "✓ PASSED - Status: 401 (Unauthorized as expected)"
        $PASSED++
    } else {
        Write-Output "✗ FAILED - Expected 401, got $status"
        $FAILED++
    }
}

# TEST 8: Logout
Write-Output "`nTEST 8: Logout"
if ($studentToken) {
    $uri = "$BASE_URL/auth/logout"
    try {
        $response = Invoke-WebRequest -Uri $uri -Method POST -Headers @{"Authorization" = "Bearer $studentToken"} -UseBasicParsing -TimeoutSec 5
        if ($response.StatusCode -eq 200) {
            Write-Output "✓ PASSED - Status: 200"
            $PASSED++
        }
    } catch {
        $status = $_.Exception.Response.StatusCode
        Write-Output "✗ FAILED - Status: $status"
        $FAILED++
    }
} else {
    Write-Output "⏭ SKIPPED - No token available"
}

Write-Output "`n╔════════════════════════════════════════╗"
Write-Output "║  TEST SUMMARY                          ║"
Write-Output "╚════════════════════════════════════════╝`n"
Write-Output "✓ PASSED: $PASSED"
Write-Output "✗ FAILED: $FAILED`n"

if ($FAILED -eq 0) {
    Write-Output "✓ All critical tests PASSED!"
} else {
    Write-Output "✗ $FAILED test(s) failed"
}
