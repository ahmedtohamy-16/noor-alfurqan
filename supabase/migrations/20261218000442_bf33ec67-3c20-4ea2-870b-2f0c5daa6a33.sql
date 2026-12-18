CREATE TABLE public.push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  endpoint text NOT NULL UNIQUE CHECK (endpoint ~ '^https://' AND length(endpoint) <= 2000),
  p256dh text NOT NULL CHECK (length(p256dh) BETWEEN 80 AND 100),
  auth text NOT NULL CHECK (length(auth) BETWEEN 16 AND 40),
  user_agent text CHECK (user_agent IS NULL OR length(user_agent) <= 400),
  failures integer NOT NULL DEFAULT 0,
  last_success_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX push_subscriptions_user_idx ON public.push_subscriptions (user_id);
GRANT ALL ON public.push_subscriptions TO service_role;
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY push_subscriptions_service_only ON public.push_subscriptions FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE TABLE public.push_deliveries (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  dedupe_key text NOT NULL CHECK (length(dedupe_key) <= 200),
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, dedupe_key)
);
CREATE INDEX push_deliveries_created_idx ON public.push_deliveries (created_at);
GRANT ALL ON public.push_deliveries TO service_role;
ALTER TABLE public.push_deliveries ENABLE ROW LEVEL SECURITY;
CREATE POLICY push_deliveries_service_only ON public.push_deliveries FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE TABLE public.push_prayer_cache (
  cache_key text PRIMARY KEY CHECK (length(cache_key) <= 600),
  payload jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX push_prayer_cache_created_idx ON public.push_prayer_cache (created_at);
GRANT ALL ON public.push_prayer_cache TO service_role;
ALTER TABLE public.push_prayer_cache ENABLE ROW LEVEL SECURITY;
CREATE POLICY push_prayer_cache_service_only ON public.push_prayer_cache FOR ALL TO service_role USING (true) WITH CHECK (true);

-- The scheduler token never leaves the database: the scheduled job sends it and the app server only asks whether it matches.
CREATE TABLE public.push_cron_token (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  token text NOT NULL DEFAULT replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
);
REVOKE ALL ON public.push_cron_token FROM PUBLIC, anon, authenticated;
ALTER TABLE public.push_cron_token ENABLE ROW LEVEL SECURITY;
INSERT INTO public.push_cron_token DEFAULT VALUES;

CREATE OR REPLACE FUNCTION public.verify_push_cron(candidate text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.push_cron_token WHERE token = candidate);
$$;
REVOKE ALL ON FUNCTION public.verify_push_cron(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.verify_push_cron(text) TO service_role;

-- Users who can receive scheduled notifications, one page at a time.
CREATE OR REPLACE FUNCTION public.push_targets(after_user uuid, page_size integer)
RETURNS TABLE (user_id uuid, settings jsonb) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT s.user_id, s.payload -> 'value'
  FROM public.user_state s
  WHERE s.namespace = 'user_settings' AND NOT s.deleted
    AND (after_user IS NULL OR s.user_id > after_user)
    AND s.payload -> 'value' -> 'notifications_enabled' = 'true'::jsonb
    AND EXISTS (SELECT 1 FROM public.push_subscriptions p WHERE p.user_id = s.user_id)
    AND NOT public.account_blocked(s.user_id)
  ORDER BY s.user_id
  LIMIT least(greatest(page_size, 1), 500);
$$;
REVOKE ALL ON FUNCTION public.push_targets(uuid, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.push_targets(uuid, integer) TO service_role;

-- Existing recipients count as already notified so old messages are never pushed again.
ALTER TABLE public.broadcast_recipients ADD COLUMN pushed_at timestamptz DEFAULT now();
ALTER TABLE public.broadcast_recipients ALTER COLUMN pushed_at DROP DEFAULT;
CREATE INDEX broadcast_recipients_unpushed_idx ON public.broadcast_recipients (created_at) WHERE pushed_at IS NULL;