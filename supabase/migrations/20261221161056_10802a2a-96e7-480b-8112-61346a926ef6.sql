CREATE OR REPLACE FUNCTION public.replan_web_push() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.namespace='user_settings' AND (TG_OP='INSERT' OR NEW.payload IS DISTINCT FROM OLD.payload OR NEW.deleted IS DISTINCT FROM OLD.deleted) THEN
  DELETE FROM public.push_jobs WHERE user_id=NEW.user_id AND job_key LIKE 'schedule:%' AND locked_until IS NULL;
  IF EXISTS(SELECT 1 FROM public.push_subscriptions WHERE user_id=NEW.user_id) THEN
   INSERT INTO public.push_jobs(user_id,kind,job_key) VALUES(NEW.user_id,'plan','plan:'||NEW.user_id) ON CONFLICT(job_key) DO UPDATE SET due_at=now();
  END IF;
 END IF; RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.queue_broadcast_push() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF EXISTS(SELECT 1 FROM public.push_subscriptions WHERE user_id=NEW.user_id) THEN
  INSERT INTO public.push_jobs(user_id,kind,job_key,payload)
  SELECT NEW.user_id,'send','broadcast:'||NEW.broadcast_id||':'||NEW.user_id,
  jsonb_build_object('title',b.title,'body',b.body,'url',coalesce(b.link,'/notifications'),'tag','broadcast-'||b.id,'broadcastId',b.id)
  FROM public.admin_broadcasts b WHERE b.id=NEW.broadcast_id;
 END IF; RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.queue_support_push() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE owner_id uuid;
BEGIN
 SELECT user_id INTO owner_id FROM public.support_tickets WHERE id=NEW.ticket_id;
 IF NEW.sender_id<>owner_id AND EXISTS(SELECT 1 FROM public.push_subscriptions WHERE user_id=owner_id) THEN
  INSERT INTO public.push_jobs(user_id,kind,job_key,payload) VALUES(owner_id,'send','support:'||NEW.id,jsonb_build_object('title','رد الدعم الفني','body','لديك رد جديد على طلب الدعم','url','/support','tag','support-'||NEW.ticket_id));
 END IF; RETURN NEW;
END $$;