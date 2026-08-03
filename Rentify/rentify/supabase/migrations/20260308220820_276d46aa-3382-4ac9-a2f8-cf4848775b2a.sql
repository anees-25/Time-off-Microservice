
ALTER TABLE public.contact_messages ADD COLUMN email text;
ALTER TABLE public.contact_messages ADD COLUMN admin_reply text;
ALTER TABLE public.contact_messages ADD COLUMN replied_at timestamp with time zone;
