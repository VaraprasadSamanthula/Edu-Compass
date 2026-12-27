-- Edu Compass: reviewed Phase 2 role and school RPCs.
-- Execute after the fresh schema and reviewed authorization migration.

-- Explicitly owner-only, first approved admin bootstrap.
CREATE OR REPLACE FUNCTION auth_internal.bootstrap_admin(admin_user_id uuid)
RETURNS TABLE(success boolean, message text)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  IF admin_user_id IS NULL THEN
    RETURN QUERY SELECT false, 'User ID cannot be null'::text;
    RETURN;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles AS p JOIN auth.users AS au ON au.id = p.id
    WHERE p.id = admin_user_id AND au.email_confirmed_at IS NOT NULL
  ) THEN
    RETURN QUERY SELECT false, 'A confirmed Auth user and matching profile are required'::text;
    RETURN;
  END IF;

  LOCK TABLE public.role_assignments IN SHARE ROW EXCLUSIVE MODE;
  IF EXISTS (
    SELECT 1 FROM public.role_assignments AS ra
    WHERE ra.role = 'admin'::public.user_role AND ra.status = 'approved'
  ) THEN
    RETURN QUERY SELECT false, 'An approved administrator already exists'::text;
    RETURN;
  END IF;

  INSERT INTO public.role_assignments (user_id, role, status)
  VALUES (admin_user_id, 'admin'::public.user_role, 'approved')
  ON CONFLICT (user_id, role) DO NOTHING;

  IF NOT FOUND THEN
    RETURN QUERY SELECT false, 'Existing admin assignment requires owner review'::text;
    RETURN;
  END IF;
  RETURN QUERY SELECT true, 'First administrator created'::text;
END;
$$;

REVOKE ALL ON FUNCTION auth_internal.bootstrap_admin(uuid) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION auth_internal.bootstrap_admin(uuid) TO postgres;

CREATE OR REPLACE FUNCTION public.create_verified_school(
  p_name varchar, p_district varchar DEFAULT NULL, p_state varchar DEFAULT NULL
)
RETURNS TABLE(id uuid, name varchar, verified boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_school_id uuid;
  v_actor uuid := auth.uid();
BEGIN
  IF v_actor IS NULL OR NOT auth_internal.is_admin(v_actor) THEN
    RAISE EXCEPTION 'Only an authenticated approved administrator can create schools';
  END IF;
  IF p_name IS NULL OR btrim(p_name) = '' THEN
    RAISE EXCEPTION 'School name cannot be empty';
  END IF;
  INSERT INTO public.schools AS s (name, district, state, verified)
  VALUES (btrim(p_name), p_district, p_state, true)
  RETURNING s.id INTO v_school_id;

  RETURN QUERY SELECT s.id, s.name, s.verified
  FROM public.schools AS s WHERE s.id = v_school_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_verified_school(varchar, varchar, varchar) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.create_verified_school(varchar, varchar, varchar) TO authenticated;

CREATE OR REPLACE FUNCTION public.apply_for_role(p_role public.user_role)
RETURNS TABLE(role_assignment_id uuid, role public.user_role, status varchar)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_assignment_id uuid;
  v_actor uuid := auth.uid();
BEGIN
  IF v_actor IS NULL THEN
    RAISE EXCEPTION 'Must be authenticated';
  END IF;
  IF p_role IS NULL OR p_role NOT IN ('student'::public.user_role, 'mentor'::public.user_role, 'guardian'::public.user_role) THEN
    RAISE EXCEPTION 'Invalid role for self-application';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profiles AS p WHERE p.id = v_actor) THEN
    RAISE EXCEPTION 'Complete your account profile first';
  END IF;

  INSERT INTO public.role_assignments AS ra (user_id, role, status)
  VALUES (v_actor, p_role, 'pending')
  ON CONFLICT ON CONSTRAINT role_assignments_one_active_per_user_role DO NOTHING
  RETURNING ra.id INTO v_assignment_id;

  IF v_assignment_id IS NULL THEN
    RAISE EXCEPTION 'A role assignment already exists';
  END IF;
  RETURN QUERY SELECT ra.id, ra.role, ra.status
  FROM public.role_assignments AS ra WHERE ra.id = v_assignment_id;
END;
$$;

REVOKE ALL ON FUNCTION public.apply_for_role(public.user_role) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.apply_for_role(public.user_role) TO authenticated;

CREATE OR REPLACE FUNCTION public.approve_pending_role(p_user_id uuid, p_role public.user_role)
RETURNS TABLE(role_assignment_id uuid, user_id uuid, role public.user_role, status varchar)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_assignment_id uuid;
  v_actor uuid := auth.uid();
BEGIN
  IF v_actor IS NULL OR NOT auth_internal.is_admin(v_actor) THEN
    RAISE EXCEPTION 'Only an authenticated approved administrator can approve roles';
  END IF;
  IF p_user_id IS NULL OR p_role IS NULL THEN
    RAISE EXCEPTION 'User ID and role cannot be null';
  END IF;
  IF p_user_id = v_actor THEN
    RAISE EXCEPTION 'Cannot approve your own role application';
  END IF;
  IF p_role = 'admin'::public.user_role THEN
    RAISE EXCEPTION 'Administrator roles cannot be granted through this RPC';
  END IF;

  UPDATE public.role_assignments AS ra
  SET status = 'approved', assigned_by = v_actor, updated_at = now()
  WHERE ra.user_id = p_user_id AND ra.role = p_role AND ra.status = 'pending'
  RETURNING ra.id INTO v_assignment_id;

  IF v_assignment_id IS NULL THEN
    RAISE EXCEPTION 'No pending assignment found';
  END IF;
  RETURN QUERY SELECT ra.id, ra.user_id, ra.role, ra.status
  FROM public.role_assignments AS ra WHERE ra.id = v_assignment_id;
END;
$$;

REVOKE ALL ON FUNCTION public.approve_pending_role(uuid, public.user_role) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.approve_pending_role(uuid, public.user_role) TO authenticated;
