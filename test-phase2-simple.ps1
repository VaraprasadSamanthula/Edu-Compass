$BASE_URL = "http://localhost:3001/api"
$PASSED = 0
$FAILED = 0

Write-Output "`nPhase 2 Verification - Live Tests`n"

# Test 1: Health
Write-Output "TEST 1: Health Check..."
$uri = "$BASE_URL/health"
$response = $null
try { $response = Invoke-WebRequest -Uri $uri -Method GET -UseBasicParsing -TimeoutSec 5 } catch { }
if ($response -and $response.StatusCode -eq 200) { Write-Output "✓ PASSED"; $PASSED++ } else { Write-Output "✗ FAILED"; $FAILED++ }
Start-Sleep -Seconds 2

# Test 2: Register Student
Write-Output "`nTEST 2: Register Student..."
$email = "stu$(Get-Random -Max 99999)@supabase.test"
$body = @{email=$email; password="Phase2Test@1234"; full_name="Test"; role="student"} | ConvertTo-Json
try { $response = Invoke-WebRequest -Uri "$BASE_URL/auth/register" -Method POST -Body $body -ContentType "application/json" -UseBasicParsing -TimeoutSec 5 } catch { }
if ($response -and $response.StatusCode -eq 201) { Write-Output "✓ PASSED"; $PASSED++; $json = $response.Content | ConvertFrom-Json; $token = $null } else { Write-Output "✗ FAILED"; $FAILED++ }
Start-Sleep -Seconds 2

# Test 3: Login
Write-Output "`nTEST 3: Login..."
$body = @{email=$email; password="Phase2Test@1234"} | ConvertTo-Json
try { $response = Invoke-WebRequest -Uri "$BASE_URL/auth/login" -Method POST -Body $body -ContentType "application/json" -UseBasicParsing -TimeoutSec 5 } catch { }
if ($response -and $response.StatusCode -eq 200) { Write-Output "✓ PASSED"; $PASSED++; $json = $response.Content | ConvertFrom-Json; $token = $json.session.access_token } else { Write-Output "✗ FAILED"; $FAILED++ }

# Test 4: Get Current User
Write-Output "`nTEST 4: Get Current User (Protected)..."
if ($token) {
  try { $response = Invoke-WebRequest -Uri "$BASE_URL/auth/me" -Method GET -Headers @{"Authorization"="Bearer $token"} -UseBasicParsing -TimeoutSec 5 } catch { }
  if ($response -and $response.StatusCode -eq 200) { Write-Output "✓ PASSED"; $PASSED++ } else { Write-Output "✗ FAILED"; $FAILED++ }
} else { Write-Output "⏭ SKIPPED"; }

# Test 5: Protected Without Token
Write-Output "`nTEST 5: Protected Route (No Token)..."
try { $response = Invoke-WebRequest -Uri "$BASE_URL/auth/me" -Method GET -UseBasicParsing -TimeoutSec 5 } catch { $response = $_ }
if ($response.Exception.Response.StatusCode -eq 401 -or ($response -and $response.StatusCode -eq 401)) { Write-Output "✓ PASSED (401)"; $PASSED++ } else { Write-Output "✗ FAILED"; $FAILED++ }

# Test 6: Logout
Write-Output "`nTEST 6: Logout..."
if ($token) {
  try { $response = Invoke-WebRequest -Uri "$BASE_URL/auth/logout" -Method POST -Headers @{"Authorization"="Bearer $token"} -UseBasicParsing -TimeoutSec 5 } catch { }
  if ($response -and $response.StatusCode -eq 200) { Write-Output "✓ PASSED"; $PASSED++ } else { Write-Output "✗ FAILED"; $FAILED++ }
} else { Write-Output "⏭ SKIPPED"; }

Write-Output "`n────────────────────────`n"
Write-Output "RESULTS: $PASSED passed, $FAILED failed`n"
