
CREATE TABLE public.workspaces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT 'My Workspace',
  industry text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX workspaces_owner_idx ON public.workspaces(owner_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.workspaces TO authenticated;
GRANT ALL ON public.workspaces TO service_role;
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own_workspaces" ON public.workspaces FOR ALL TO authenticated
  USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

CREATE OR REPLACE FUNCTION public.owns_workspace(_workspace_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.workspaces WHERE id = _workspace_id AND owner_id = auth.uid())
$$;

CREATE TABLE public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  name text NOT NULL,
  avatar text,
  channel text NOT NULL DEFAULT 'website',
  status text NOT NULL DEFAULT 'warm',
  score int NOT NULL DEFAULT 50,
  product text,
  last_message text,
  last_at text,
  unread int NOT NULL DEFAULT 0,
  email text,
  email_source text,
  synced_to_customer_list bool NOT NULL DEFAULT false,
  budget text,
  timeline text,
  drivers text[] NOT NULL DEFAULT '{}',
  roadblocks text[] NOT NULL DEFAULT '{}',
  ltv numeric NOT NULL DEFAULT 0,
  score_breakdown jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX leads_workspace_idx ON public.leads(workspace_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.leads TO authenticated;
GRANT ALL ON public.leads TO service_role;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "workspace_leads" ON public.leads FOR ALL TO authenticated
  USING (public.owns_workspace(workspace_id)) WITH CHECK (public.owns_workspace(workspace_id));

CREATE TABLE public.conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  lead_id uuid NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  channel text NOT NULL DEFAULT 'website',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX conversations_workspace_idx ON public.conversations(workspace_id);
CREATE INDEX conversations_lead_idx ON public.conversations(lead_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.conversations TO authenticated;
GRANT ALL ON public.conversations TO service_role;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "workspace_conversations" ON public.conversations FOR ALL TO authenticated
  USING (public.owns_workspace(workspace_id)) WITH CHECK (public.owns_workspace(workspace_id));

CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  lead_id uuid NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  conversation_id uuid REFERENCES public.conversations(id) ON DELETE CASCADE,
  from_role text NOT NULL,
  body text,
  card jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX messages_lead_idx ON public.messages(lead_id, created_at);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.messages TO authenticated;
GRANT ALL ON public.messages TO service_role;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "workspace_messages" ON public.messages FOR ALL TO authenticated
  USING (public.owns_workspace(workspace_id)) WITH CHECK (public.owns_workspace(workspace_id));

CREATE TABLE public.catalog_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  name text NOT NULL,
  price numeric NOT NULL DEFAULT 0,
  stock_status text NOT NULL DEFAULT 'in_stock',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX catalog_workspace_idx ON public.catalog_items(workspace_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.catalog_items TO authenticated;
GRANT ALL ON public.catalog_items TO service_role;
ALTER TABLE public.catalog_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "workspace_catalog" ON public.catalog_items FOR ALL TO authenticated
  USING (public.owns_workspace(workspace_id)) WITH CHECK (public.owns_workspace(workspace_id));

CREATE TABLE public.campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  name text NOT NULL,
  channel text NOT NULL DEFAULT 'email',
  segment text NOT NULL DEFAULT 'past_customers',
  status text NOT NULL DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX campaigns_workspace_idx ON public.campaigns(workspace_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.campaigns TO authenticated;
GRANT ALL ON public.campaigns TO service_role;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "workspace_campaigns" ON public.campaigns FOR ALL TO authenticated
  USING (public.owns_workspace(workspace_id)) WITH CHECK (public.owns_workspace(workspace_id));

CREATE TABLE public.follow_up_sequences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  name text NOT NULL,
  cadence jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX sequences_workspace_idx ON public.follow_up_sequences(workspace_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.follow_up_sequences TO authenticated;
GRANT ALL ON public.follow_up_sequences TO service_role;
ALTER TABLE public.follow_up_sequences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "workspace_sequences" ON public.follow_up_sequences FOR ALL TO authenticated
  USING (public.owns_workspace(workspace_id)) WITH CHECK (public.owns_workspace(workspace_id));

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  ws_id uuid;
  lead1 uuid; lead2 uuid; lead3 uuid;
BEGIN
  INSERT INTO public.workspaces (owner_id, name, industry)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'workspace_name', 'My Workspace'),
    COALESCE(NEW.raw_user_meta_data->>'industry', 'furniture')
  ) RETURNING id INTO ws_id;

  INSERT INTO public.leads (workspace_id, name, avatar, channel, status, score, product, last_message, last_at, unread, budget, timeline, drivers, roadblocks, ltv, score_breakdown)
  VALUES (ws_id, 'Amelia Chen', 'AC', 'whatsapp', 'hot', 88, 'Milano 3-Seater Sofa',
    'Can you ship by Friday?', '2m', 2, '$1,500 – $3,000', 'This week',
    ARRAY['Fast delivery','Premium fabric'], ARRAY['Comparing 2 competitors'], 3200,
    '[{"label":"Budget confirmed","delta":30,"tone":"won"},{"label":"Urgent timeline","delta":25,"tone":"hot"},{"label":"Comparing competitor","delta":-8,"tone":"cold"}]'::jsonb)
  RETURNING id INTO lead1;

  INSERT INTO public.leads (workspace_id, name, avatar, channel, status, score, product, last_message, last_at, unread, budget, timeline, drivers, roadblocks, ltv, score_breakdown)
  VALUES (ws_id, 'Priya Sharma', 'PS', 'instagram', 'warm', 64, 'Linden Modular Sectional',
    'Do you offer 6-month financing?', '18m', 1, '$500 – $1,500', 'This month',
    ARRAY['Kid-friendly fabric'], ARRAY['Needs financing'], 1890,
    '[{"label":"Engaged 4+ messages","delta":20,"tone":"warm"},{"label":"Budget unclear","delta":-6,"tone":"cold"}]'::jsonb)
  RETURNING id INTO lead2;

  INSERT INTO public.leads (workspace_id, name, avatar, channel, status, score, product, last_message, last_at, unread, budget, timeline, drivers, roadblocks, ltv, score_breakdown)
  VALUES (ws_id, 'Marcus Reid', 'MR', 'website', 'customer', 92, 'Harbor Loft Loveseat',
    'Just ordered — thanks!', '1h', 0, '$500 – $1,500', 'Purchased',
    ARRAY['Repeat buyer'], ARRAY[]::text[], 749,
    '[{"label":"Purchased","delta":40,"tone":"won"},{"label":"Repeat buyer","delta":20,"tone":"won"}]'::jsonb)
  RETURNING id INTO lead3;

  INSERT INTO public.messages (workspace_id, lead_id, from_role, body, created_at) VALUES
    (ws_id, lead1, 'lead', 'Hi, is the Milano sofa in stock?', now() - interval '10 min'),
    (ws_id, lead1, 'ai', 'Yes — Italian leather with a 10-year frame warranty. We can dispatch tomorrow.', now() - interval '9 min'),
    (ws_id, lead1, 'lead', 'Can you ship by Friday?', now() - interval '2 min'),
    (ws_id, lead2, 'lead', 'Looking for a family-friendly sectional', now() - interval '30 min'),
    (ws_id, lead2, 'ai', 'The Linden Modular is stain-resistant boucle and ships in 5 days.', now() - interval '25 min'),
    (ws_id, lead2, 'lead', 'Do you offer 6-month financing?', now() - interval '18 min'),
    (ws_id, lead3, 'ai', 'Payment received! Your Harbor Loft Loveseat ships tomorrow.', now() - interval '2 hour'),
    (ws_id, lead3, 'lead', 'Just ordered — thanks!', now() - interval '1 hour');

  INSERT INTO public.catalog_items (workspace_id, name, price, stock_status) VALUES
    (ws_id, 'Milano 3-Seater Sofa', 3200, 'in_stock'),
    (ws_id, 'Linden Modular Sectional', 1890, 'low_stock'),
    (ws_id, 'Harbor Loft Loveseat', 749, 'in_stock');

  RETURN NEW;
END; $$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
