CREATE TABLE public.offering_settings (
 id boolean PRIMARY KEY DEFAULT true,
 pro_visible boolean NOT NULL DEFAULT false,
 monthly_price numeric(10,2) NOT NULL DEFAULT 150,
 yearly_price numeric(10,2) NOT NULL DEFAULT 1500,
 discount_percent integer NOT NULL DEFAULT 0,
 home_sections text[] NOT NULL DEFAULT ARRAY['/quran','/prayer-times','/azkar','/tasbih','/hadith','/prophet-stories','/asma-ul-husna','/downloads','/daily-wird','/favorites','/ruqyah','/khatmah','/memorization','/lessons','/reading-stats','/notification-settings'],
 pro_features text[] NOT NULL DEFAULT ARRAY[]::text[],
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.offering_settings TO anon, authenticated;
GRANT ALL ON public.offering_settings TO service_role;
ALTER TABLE public.offering_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY offering_public_read ON public.offering_settings FOR SELECT TO anon,authenticated USING (true);
INSERT INTO public.offering_settings(id) VALUES(true);
CREATE FUNCTION public.save_offering_settings(settings jsonb) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE monthly numeric; yearly numeric; discount integer; sections text[]; features text[];
BEGIN
 IF NOT public.console_admin() THEN RAISE EXCEPTION 'هذه العملية للإدارة فقط'; END IF;
 monthly:=(settings->>'monthly_price')::numeric; yearly:=(settings->>'yearly_price')::numeric; discount:=(settings->>'discount_percent')::integer;
 IF monthly IS NULL OR yearly IS NULL OR discount IS NULL OR monthly<0 OR yearly<0 OR monthly>100000 OR yearly>100000 OR discount<0 OR discount>100 OR settings->>'pro_visible' IS NULL THEN RAISE EXCEPTION 'إعدادات غير صالحة'; END IF;
 SELECT array_agg(value) INTO sections FROM jsonb_array_elements_text(settings->'home_sections');
 SELECT array_agg(value) INTO features FROM jsonb_array_elements_text(settings->'pro_features');
 sections:=coalesce(sections,ARRAY[]::text[]); features:=coalesce(features,ARRAY[]::text[]);
 IF NOT sections <@ ARRAY['/quran','/prayer-times','/azkar','/tasbih','/hadith','/prophet-stories','/asma-ul-husna','/downloads','/daily-wird','/favorites','/ruqyah','/khatmah','/memorization','/lessons','/reading-stats','/notification-settings'] OR NOT features <@ ARRAY['quran_ai','memorization','smart_plans','weak_points','smart_reminders','flashcards','tap_meaning','adaptive_review','recitation','backup','sync','history','export_pdf','download_audio','playlists','repeat_ayah','playback_speed','sleep_timer','advanced_stats','achievements','supporter_badge','private_groups','group_wird','group_khatmah','export_images','prayer_image','notes','journal','spiritual_journey'] THEN RAISE EXCEPTION 'ميزة غير صالحة'; END IF;
 UPDATE public.offering_settings SET pro_visible=(settings->>'pro_visible')::boolean,monthly_price=monthly,yearly_price=yearly,discount_percent=discount,home_sections=sections,pro_features=features,updated_at=now() WHERE id=true;
 INSERT INTO public.audit_logs(actor_id,action,target_id,details) VALUES(auth.uid(),'offering_settings','offering_settings',jsonb_build_object('pro_visible',(settings->>'pro_visible')::boolean,'monthly_price',monthly,'yearly_price',yearly,'discount_percent',discount,'home_sections',sections,'pro_features',features));
END $$;
REVOKE ALL ON FUNCTION public.save_offering_settings(jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_offering_settings(jsonb) TO authenticated,service_role;