REVOKE ALL ON FUNCTION public.web_push_config(),public.register_web_push(text,text,text,text),public.remove_web_push(text),public.test_web_push(text) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.web_push_config() TO service_role;
CREATE FUNCTION public.register_web_push_for(uid uuid, ep text, public_key text, auth_key text, agent text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF uid IS NULL OR public.account_blocked(uid) THEN RAISE EXCEPTION 'غير مسموح'; END IF;
 IF ep !~ '^https://(fcm[.]googleapis[.]com|updates[.]push[.]services[.]mozilla[.]com|web[.]push[.]apple[.]com|[a-z0-9-]+[.]notify[.]windows[.]com)/' OR length(ep)>2000 THEN RAISE EXCEPTION 'عنوان جهاز غير صالح'; END IF;
 IF public_key !~ '^[A-Za-z0-9_-]{87}=?$' OR auth_key !~ '^[A-Za-z0-9_-]{22}={0,2}$' THEN RAISE EXCEPTION 'مفتاح غير صالح'; END IF;
 IF EXISTS(SELECT 1 FROM public.push_subscriptions WHERE endpoint=ep AND user_id<>uid) THEN RAISE EXCEPTION 'ألغ اشتراك الجهاز السابق أولًا'; END IF;
 INSERT INTO public.push_subscriptions(user_id,endpoint,p256dh,auth,user_agent) VALUES(uid,ep,public_key,auth_key,left(agent,400)) ON CONFLICT(endpoint) DO UPDATE SET p256dh=excluded.p256dh,auth=excluded.auth,user_agent=excluded.user_agent,updated_at=now(),failures=0;
 INSERT INTO public.push_jobs(user_id,kind,job_key) VALUES(uid,'plan','plan:'||uid) ON CONFLICT(job_key) DO UPDATE SET due_at=now(); RETURN true;
END $$;
CREATE FUNCTION public.remove_web_push_for(uid uuid, ep text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN DELETE FROM public.push_subscriptions WHERE user_id=uid AND endpoint=ep; RETURN true; END $$;
CREATE FUNCTION public.test_web_push_for(uid uuid, ep text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF uid IS NULL OR public.account_blocked(uid) OR NOT EXISTS(SELECT 1 FROM public.push_subscriptions WHERE user_id=uid AND endpoint=ep) THEN RAISE EXCEPTION 'الجهاز غير مسجل'; END IF;
 INSERT INTO public.push_jobs(user_id,kind,job_key,payload) VALUES(uid,'send','test:'||uid||':'||date_trunc('minute',now()),jsonb_build_object('endpoint',ep,'title','نور الفرقان','body','وصل إشعار الاختبار من خدمة التطبيق','url','/notifications','tag','push-test')) ON CONFLICT(job_key) DO NOTHING; RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.register_web_push_for(uuid,text,text,text,text),public.remove_web_push_for(uuid,text),public.test_web_push_for(uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.register_web_push_for(uuid,text,text,text,text),public.remove_web_push_for(uuid,text),public.test_web_push_for(uuid,text) TO service_role;