CREATE OR REPLACE FUNCTION public.owns_workspace(_workspace_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (SELECT 1 FROM public.workspaces WHERE id = _workspace_id AND owner_id = auth.uid())
$$;

REVOKE ALL ON FUNCTION public.owns_workspace(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owns_workspace(uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;