REVOKE ALL ON TABLE public.neolab_migrations FROM PUBLIC, neolab_app;
REVOKE ALL ON TABLE public."user", public.account, public.session, public.verification FROM PUBLIC, neolab_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."user", public.account, public.session, public.verification TO neolab_app;
