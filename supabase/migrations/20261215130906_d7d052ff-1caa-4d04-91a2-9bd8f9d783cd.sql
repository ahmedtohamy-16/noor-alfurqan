REVOKE EXECUTE ON FUNCTION public.record_public_view(uuid,text,text) FROM anon,authenticated;
GRANT EXECUTE ON FUNCTION public.record_public_view(uuid,text,text) TO service_role;