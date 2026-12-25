CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE base_username text; final_username text; i int := 0;
BEGIN
  IF TG_OP = 'UPDATE' AND (OLD.email_confirmed_at IS NOT NULL OR NEW.email_confirmed_at IS NULL) THEN RETURN NEW; END IF;
  base_username := lower(regexp_replace(coalesce(NEW.raw_user_meta_data->>'username', ''), '[^a-z0-9_]', '', 'g'));
  IF NEW.email_confirmed_at IS NULL OR length(base_username) < 3 OR public.is_reserved_username(base_username) THEN
    base_username := 'user_' || substr(replace(NEW.id::text, '-', ''), 1, 15);
  END IF;
  base_username := left(base_username, 20); final_username := base_username;
  LOOP
    WHILE EXISTS (SELECT 1 FROM public.profiles WHERE lower(username) = lower(final_username) AND id <> NEW.id) LOOP
      i := i + 1; final_username := left(base_username, 20 - length(i::text)) || i::text;
    END LOOP;
    BEGIN
      IF TG_OP = 'INSERT' THEN
        INSERT INTO public.profiles (id,email,username,display_name) VALUES (NEW.id,NEW.email,final_username,coalesce(nullif(NEW.raw_user_meta_data->>'display_name',''),final_username));
      ELSE
        UPDATE public.profiles SET username = final_username WHERE id = NEW.id;
      END IF;
      EXIT;
    EXCEPTION WHEN unique_violation THEN
      i := i + 1; final_username := left(base_username,20-length(i::text)) || i::text;
    END;
  END LOOP;
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_confirmed AFTER UPDATE OF email_confirmed_at ON auth.users FOR EACH ROW WHEN (OLD.email_confirmed_at IS NULL AND NEW.email_confirmed_at IS NOT NULL) EXECUTE FUNCTION public.handle_new_user();
UPDATE public.profiles p SET username = 'user_' || substr(replace(p.id::text,'-',''),1,15) FROM auth.users u WHERE p.id=u.id AND u.email_confirmed_at IS NULL AND NOT EXISTS (SELECT 1 FROM public.profiles other WHERE other.id<>p.id AND lower(other.username) = 'user_' || substr(replace(p.id::text,'-',''),1,15));