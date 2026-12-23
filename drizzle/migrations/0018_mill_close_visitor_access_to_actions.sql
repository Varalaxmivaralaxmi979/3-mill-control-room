REVOKE EXECUTE ON FUNCTION public.batch_history_stages(uuid, integer) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.mill_process_usage() FROM PUBLIC, anon;
DO $$
DECLARE f record;
BEGIN
  FOR f IN SELECT p.oid::regprocedure AS sig FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
           WHERE n.nspname = 'public' AND p.proname = 'dryer_holding_metadata'
  LOOP
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC, anon', f.sig);
    EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated, service_role', f.sig);
  END LOOP;
END $$;
GRANT EXECUTE ON FUNCTION public.batch_history_stages(uuid, integer) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.mill_process_usage() TO authenticated, service_role;