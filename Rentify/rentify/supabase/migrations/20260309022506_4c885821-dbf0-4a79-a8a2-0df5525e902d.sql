-- 1. Add admin UPDATE policy for profiles (fixes verify button)
CREATE POLICY "Admins can update all profiles"
ON public.profiles
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- 2. Update handle_new_user to handle vendor signup with approval
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  signup_role text;
BEGIN
  INSERT INTO public.profiles (user_id, full_name, business_name)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'business_name'
  );
  
  signup_role := COALESCE(NEW.raw_user_meta_data->>'signup_role', 'customer');
  
  IF signup_role = 'vendor' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'vendor');
  ELSE
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'customer');
  END IF;
  
  RETURN NEW;
END;
$$;