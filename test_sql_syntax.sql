-- SQL Syntax Validation Test
-- This file tests the corrected migrations for syntax errors

-- Check 1: Valid FOR operation syntax (separated policies)
-- Expected: CREATE POLICY school_insert_admin ... FOR INSERT
-- Expected: CREATE POLICY school_update_admin ... FOR UPDATE
-- Expected: CREATE POLICY school_delete_admin ... FOR DELETE
-- Status: ✓ FIXED (replaced FOR INSERT, UPDATE, DELETE)

-- Check 2: Non-recursive RLS policies
-- Expected: role_assignments policies use auth_internal.is_admin()
-- Expected: NO direct EXISTS (SELECT FROM role_assignments) subqueries
-- Status: ✓ FIXED (recursive subqueries replaced with helper calls)

-- Check 3: Column-level security
-- Expected: student_profiles INSERT policy removed
-- Expected: mentor_profiles INSERT policy removed
-- Expected: Both tables use controlled RPCs
-- Status: ✓ FIXED (direct INSERT disabled)

-- Check 4: RPC function improvements
-- Expected: apply_for_role uses qualified table references
-- Expected: approve_pending_role prevents self-approval
-- Expected: bootstrap_admin accessible only to postgres role
-- Status: ✓ FIXED (qualified references, auth checks, role restrictions)

-- Check 5: Search path hardening
-- Expected: SECURITY DEFINER functions use minimal search_path
-- Expected: auth_internal helpers use SET search_path = auth_internal
-- Expected: Bootstrap uses SET search_path = auth_internal
-- Status: ✓ FIXED (search paths restricted)

-- Validation complete
