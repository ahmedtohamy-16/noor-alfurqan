GRANT UPDATE(pro_visible,monthly_price,yearly_price,discount_percent,home_sections,pro_features,updated_at) ON public.offering_settings TO authenticated;
CREATE POLICY offering_admin_update ON public.offering_settings FOR UPDATE TO authenticated USING(public.console_admin()) WITH CHECK(public.console_admin());
ALTER FUNCTION public.save_offering_settings(jsonb) SECURITY INVOKER;
CREATE OR REPLACE FUNCTION public.save_offering_settings(settings jsonb) RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$
DECLARE monthly numeric; yearly numeric; discount integer; sections text[]; features text[];
BEGIN
 IF NOT public.console_admin() THEN RAISE EXCEPTION 'هذه العملية للإدارة فقط'; END IF;
 monthly:=(settings->>'monthly_price')::numeric; yearly:=(settings->>'yearly_price')::numeric; discount:=(settings->>'discount_percent')::integer;
 SELECT array_agg(value) INTO sections FROM jsonb_array_elements_text(settings->'home_sections');
 SELECT array_agg(value) INTO features FROM jsonb_array_elements_text(settings->'pro_features');
 UPDATE public.offering_settings SET pro_visible=(settings->>'pro_visible')::boolean,monthly_price=monthly,yearly_price=yearly,discount_percent=discount,home_sections=coalesce(sections,ARRAY[]::text[]),pro_features=coalesce(features,ARRAY[]::text[]),updated_at=now() WHERE id=true;
END $$;
CREATE FUNCTION public.guard_offering_settings() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NEW.id IS DISTINCT FROM true OR NEW.monthly_price<0 OR NEW.yearly_price<0 OR NEW.monthly_price>100000 OR NEW.yearly_price>100000 OR NEW.discount_percent<0 OR NEW.discount_percent>100 THEN RAISE EXCEPTION 'إعدادات غير صالحة'; END IF;
 IF NOT NEW.home_sections <@ ARRAY['/quran','/prayer-times','/azkar','/tasbih','/hadith','/prophet-stories','/asma-ul-husna','/downloads','/daily-wird','/favorites','/ruqyah','/khatmah','/memorization','/lessons','/reading-stats','/notification-settings'] OR NOT NEW.pro_features <@ ARRAY['quran_ai','memorization','smart_plans','weak_points','smart_reminders','flashcards','tap_meaning','adaptive_review','recitation','backup','sync','history','export_pdf','download_audio','playlists','repeat_ayah','playback_speed','sleep_timer','advanced_stats','achievements','supporter_badge','private_groups','group_wird','group_khatmah','export_images','prayer_image','notes','journal','spiritual_journey'] THEN RAISE EXCEPTION 'ميزة غير صالحة'; END IF;
 NEW.updated_at:=now();
 INSERT INTO public.audit_logs(actor_id,action,target_id,details) VALUES(auth.uid(),'offering_settings','offering_settings',jsonb_build_object('pro_visible',NEW.pro_visible,'monthly_price',NEW.monthly_price,'yearly_price',NEW.yearly_price,'discount_percent',NEW.discount_percent,'home_sections',NEW.home_sections,'pro_features',NEW.pro_features));
 RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.guard_offering_settings() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER validate_audit_offering BEFORE UPDATE ON public.offering_settings FOR EACH ROW EXECUTE FUNCTION public.guard_offering_settings();