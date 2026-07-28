
REVOKE EXECUTE ON FUNCTION public.owns_workspace(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
