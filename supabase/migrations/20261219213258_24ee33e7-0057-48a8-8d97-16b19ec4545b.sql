CREATE TABLE public.push_jobs (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 kind text NOT NULL CHECK(kind IN ('plan','send')), job_key text NOT NULL UNIQUE,
 payload jsonb NOT NULL DEFAULT '{}'::jsonb, due_at timestamptz NOT NULL DEFAULT now(),
 locked_until timestamptz, attempts integer NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.push_jobs TO service_role;
ALTER TABLE public.push_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY push_jobs_service_only ON public.push_jobs FOR ALL TO service_role USING(true) WITH CHECK(true);
CREATE INDEX push_jobs_due_idx ON public.push_jobs(due_at);
CREATE INDEX push_jobs_user_idx ON public.push_jobs(user_id);
CREATE TABLE public.push_runtime (
 id boolean PRIMARY KEY DEFAULT true CHECK(id), public_key text NOT NULL, heartbeat_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.push_runtime TO service_role;
ALTER TABLE public.push_runtime ENABLE ROW LEVEL SECURITY;
CREATE POLICY push_runtime_service_only ON public.push_runtime FOR ALL TO service_role USING(true) WITH CHECK(true);

CREATE FUNCTION public.web_push_config() RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT coalesce((SELECT jsonb_build_object('publicKey',public_key,'ready',heartbeat_at>now()-interval '2 hours') FROM public.push_runtime WHERE id),'{"ready":false}'::jsonb);
$$;
REVOKE ALL ON FUNCTION public.web_push_config() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.web_push_config() TO authenticated, service_role;

CREATE FUNCTION public.wake_push_jobs() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN PERFORM pg_notify('push_jobs','wake'); RETURN NEW; END $$;
CREATE TRIGGER wake_push_jobs AFTER INSERT OR UPDATE ON public.push_jobs FOR EACH STATEMENT EXECUTE FUNCTION public.wake_push_jobs();

CREATE FUNCTION public.replan_web_push() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.namespace='user_settings' AND (TG_OP='INSERT' OR NEW.payload IS DISTINCT FROM OLD.payload OR NEW.deleted IS DISTINCT FROM OLD.deleted) THEN
  DELETE FROM public.push_jobs WHERE user_id=NEW.user_id AND job_key LIKE 'schedule:%' AND locked_until IS NULL;
  INSERT INTO public.push_jobs(user_id,kind,job_key) VALUES(NEW.user_id,'plan','plan:'||NEW.user_id)
  ON CONFLICT(job_key) DO UPDATE SET due_at=now();
 END IF; RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.replan_web_push() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER replan_web_push AFTER INSERT OR UPDATE ON public.user_state FOR EACH ROW EXECUTE FUNCTION public.replan_web_push();

CREATE FUNCTION public.register_web_push(ep text, public_key text, auth_key text, agent text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid:=auth.uid();
BEGIN
 IF uid IS NULL OR public.account_blocked(uid) THEN RAISE EXCEPTION 'غير مسموح'; END IF;
 IF ep !~ '^https://(fcm[.]googleapis[.]com|updates[.]push[.]services[.]mozilla[.]com|web[.]push[.]apple[.]com|[a-z0-9-]+[.]notify[.]windows[.]com)/' OR length(ep)>2000 THEN RAISE EXCEPTION 'عنوان جهاز غير صالح'; END IF;
 IF public_key !~ '^[A-Za-z0-9_-]{87}=?$' OR auth_key !~ '^[A-Za-z0-9_-]{22}={0,2}$' THEN RAISE EXCEPTION 'مفتاح غير صالح'; END IF;
 IF EXISTS(SELECT 1 FROM public.push_subscriptions WHERE endpoint=ep AND user_id<>uid) THEN RAISE EXCEPTION 'ألغ اشتراك الجهاز السابق أولًا'; END IF;
 INSERT INTO public.push_subscriptions(user_id,endpoint,p256dh,auth,user_agent) VALUES(uid,ep,public_key,auth_key,left(agent,400))
 ON CONFLICT(endpoint) DO UPDATE SET p256dh=excluded.p256dh,auth=excluded.auth,user_agent=excluded.user_agent,updated_at=now(),failures=0;
 INSERT INTO public.push_jobs(user_id,kind,job_key) VALUES(uid,'plan','plan:'||uid) ON CONFLICT(job_key) DO UPDATE SET due_at=now();
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.register_web_push(text,text,text,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.register_web_push(text,text,text,text) TO authenticated;
CREATE FUNCTION public.remove_web_push(ep text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN DELETE FROM public.push_subscriptions WHERE user_id=auth.uid() AND endpoint=ep; RETURN true; END $$;
REVOKE ALL ON FUNCTION public.remove_web_push(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.remove_web_push(text) TO authenticated;
CREATE FUNCTION public.test_web_push(ep text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid:=auth.uid();
BEGIN
 IF uid IS NULL OR public.account_blocked(uid) OR NOT EXISTS(SELECT 1 FROM public.push_subscriptions WHERE user_id=uid AND endpoint=ep) THEN RAISE EXCEPTION 'الجهاز غير مسجل'; END IF;
 INSERT INTO public.push_jobs(user_id,kind,job_key,payload) VALUES(uid,'send','test:'||uid||':'||date_trunc('minute',now()),jsonb_build_object('endpoint',ep,'title','نور الفرقان','body','وصل إشعار الاختبار من خدمة التطبيق','url','/notifications','tag','push-test')) ON CONFLICT(job_key) DO NOTHING;
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.test_web_push(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.test_web_push(text) TO authenticated;

CREATE FUNCTION public.queue_broadcast_push() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 INSERT INTO public.push_jobs(user_id,kind,job_key,payload)
 SELECT NEW.user_id,'send','broadcast:'||NEW.broadcast_id||':'||NEW.user_id,
 jsonb_build_object('title',b.title,'body',b.body,'url',coalesce(b.link,'/notifications'),'tag','broadcast-'||b.id,'broadcastId',b.id)
 FROM public.admin_broadcasts b WHERE b.id=NEW.broadcast_id;
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.queue_broadcast_push() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER queue_broadcast_push AFTER INSERT ON public.broadcast_recipients FOR EACH ROW EXECUTE FUNCTION public.queue_broadcast_push();
CREATE FUNCTION public.queue_support_push() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE owner_id uuid;
BEGIN
 SELECT user_id INTO owner_id FROM public.support_tickets WHERE id=NEW.ticket_id;
 IF NEW.sender_id<>owner_id THEN
 INSERT INTO public.push_jobs(user_id,kind,job_key,payload) VALUES(owner_id,'send','support:'||NEW.id,jsonb_build_object('title','رد الدعم الفني','body','لديك رد جديد على طلب الدعم','url','/support','tag','support-'||NEW.ticket_id));
 END IF; RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.queue_support_push() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER queue_support_push AFTER INSERT ON public.ticket_messages FOR EACH ROW EXECUTE FUNCTION public.queue_support_push();