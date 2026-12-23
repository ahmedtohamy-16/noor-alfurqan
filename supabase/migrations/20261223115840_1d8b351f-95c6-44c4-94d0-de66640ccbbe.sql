CREATE OR REPLACE FUNCTION public.console_action(action text, payload jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ DECLARE uid uuid:=auth.uid(); target uuid; until_time timestamptz; role_value public.app_role; bid uuid; total integer; link_value text:=nullif(payload->>'link',''); audit_details jsonb:='{}'::jsonb; banner_active boolean; BEGIN
IF NOT public.console_admin() THEN RAISE EXCEPTION 'هذه العملية للإدارة فقط'; END IF;
IF link_value IS NOT NULL AND (link_value !~ '^/[a-z0-9/_?=&%-]*$' OR link_value LIKE '//%' OR link_value ~ '^/(admin|auth|user-management)') THEN RAISE EXCEPTION 'الرابط غير صالح'; END IF;
IF action IN ('ban','unban','role') THEN target:=(payload->>'user_id')::uuid; PERFORM pg_advisory_xact_lock(918424); IF target=uid THEN RAISE EXCEPTION 'لا يمكنك تعديل صلاحيات أو حظر حسابك'; END IF; IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=target) THEN RAISE EXCEPTION 'الحساب غير موجود'; END IF;
IF public.has_role(target,'admin') AND (SELECT count(DISTINCT user_id) FROM public.user_roles WHERE role='admin')<=1 THEN RAISE EXCEPTION 'لا يمكن تعطيل آخر مسؤول'; END IF;
IF action='ban' THEN until_time:=nullif(payload->>'until','')::timestamptz; IF until_time IS NOT NULL AND until_time<=now() THEN RAISE EXCEPTION 'اختر تاريخًا في المستقبل'; END IF; IF length(trim(coalesce(payload->>'reason','')))=0 OR length(payload->>'reason')>500 THEN RAISE EXCEPTION 'اكتب سبب الحظر'; END IF; UPDATE public.profiles SET is_blocked=true,blocked_until=until_time,block_reason=trim(payload->>'reason') WHERE id=target;
audit_details:=jsonb_build_object('reason',trim(payload->>'reason'),'until',until_time);
ELSIF action='unban' THEN UPDATE public.profiles SET is_blocked=false,blocked_until=NULL,block_reason=NULL WHERE id=target;
ELSE role_value:=(payload->>'role')::public.app_role; DELETE FROM public.user_roles WHERE user_id=target; INSERT INTO public.user_roles(user_id,role) VALUES(target,role_value); audit_details:=jsonb_build_object('role',role_value::text); END IF;
INSERT INTO public.audit_logs(actor_id,action,target_id,details) VALUES(uid,action,target::text,audit_details);
ELSIF action='broadcast' THEN
IF payload->>'audience'='country' AND coalesce(payload->>'country','') !~ '^[A-Z]{2}$' THEN RAISE EXCEPTION 'اختر الدولة'; END IF;
IF payload->>'audience'='user' AND NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=(payload->>'user_id')::uuid) THEN RAISE EXCEPTION 'اختر حسابًا صحيحًا'; END IF;
INSERT INTO public.admin_broadcasts(sender_id,title,body,audience,country_code,target_user,link) VALUES(uid,trim(payload->>'title'),trim(payload->>'body'),payload->>'audience',nullif(payload->>'country',''),nullif(payload->>'user_id','')::uuid,link_value) RETURNING id INTO bid;
INSERT INTO public.broadcast_recipients(broadcast_id,user_id) SELECT bid,id FROM public.profiles WHERE NOT public.account_blocked(id) AND (payload->>'audience'='all' OR (payload->>'audience'='country' AND country_code=payload->>'country') OR (payload->>'audience'='user' AND id=(payload->>'user_id')::uuid)); GET DIAGNOSTICS total=ROW_COUNT;
UPDATE public.admin_broadcasts SET recipient_count=total WHERE id=bid; INSERT INTO public.audit_logs(actor_id,action,target_id,details) VALUES(uid,action,bid::text,jsonb_build_object('audience',payload->>'audience','recipients',total)); RETURN jsonb_build_object('id',bid,'recipients',total);
ELSIF action='banner' THEN
banner_active:=coalesce((payload->>'active')::boolean,false);
IF nullif(payload->>'id','') IS NOT NULL THEN UPDATE public.admin_announcements SET active=banner_active,updated_at=now() WHERE id=(payload->>'id')::uuid RETURNING id INTO bid;
audit_details:=jsonb_build_object('active',banner_active);
ELSE INSERT INTO public.admin_announcements(body,link,active) VALUES(trim(payload->>'body'),link_value,banner_active) RETURNING id INTO bid;
audit_details:=jsonb_build_object('body',trim(payload->>'body'),'link',link_value,'active',banner_active); END IF;
INSERT INTO public.audit_logs(actor_id,action,target_id,details) VALUES(uid,action,bid::text,audit_details);
ELSE RAISE EXCEPTION 'طلب غير صحيح'; END IF; RETURN jsonb_build_object('ok',true); END $function$;

DROP POLICY IF EXISTS support_file_delete ON storage.objects;
CREATE POLICY support_file_delete ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'support-attachments'
  AND (storage.foldername(name))[1] = auth.uid()::text
  AND NOT EXISTS (SELECT 1 FROM public.ticket_messages m WHERE m.attachment_path = objects.name)
);