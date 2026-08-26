ALTER TABLE public.conversations
  ADD COLUMN IF NOT EXISTS human_takeover boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS visitor_token text;

CREATE UNIQUE INDEX IF NOT EXISTS conversations_visitor_token_key ON public.conversations (visitor_token) WHERE visitor_token IS NOT NULL;

ALTER TABLE public.workspaces
  ADD COLUMN IF NOT EXISTS widget_key uuid NOT NULL DEFAULT gen_random_uuid();

CREATE UNIQUE INDEX IF NOT EXISTS workspaces_widget_key_key ON public.workspaces (widget_key);