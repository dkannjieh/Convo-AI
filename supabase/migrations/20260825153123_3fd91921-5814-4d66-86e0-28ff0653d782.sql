CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  ws_id uuid;
  lead1 uuid; lead2 uuid; lead3 uuid;
  conv1 uuid; conv2 uuid; conv3 uuid;
BEGIN
  INSERT INTO public.workspaces (owner_id, name, industry)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'workspace_name', 'My Workspace'),
    COALESCE(NEW.raw_user_meta_data->>'industry', 'furniture')
  ) RETURNING id INTO ws_id;

  INSERT INTO public.leads (workspace_id, name, avatar, channel, status, score, product, last_message, last_at, unread, budget, timeline, drivers, roadblocks, ltv, score_breakdown, follow_up_step, follow_up_last_sent_at, last_activity_at)
  VALUES (ws_id, 'Amelia Chen', 'AC', 'whatsapp', 'hot', 88, 'Milano 3-Seater Sofa',
    'Can you ship by Friday?', '2m', 2, '$1,500 – $3,000', 'This week',
    ARRAY['Fast delivery','Premium fabric'], ARRAY['Comparing 2 competitors'], 3200,
    '[{"label":"Budget confirmed","delta":30,"tone":"won"},{"label":"Urgent timeline","delta":25,"tone":"hot"},{"label":"Comparing competitor","delta":-8,"tone":"cold"}]'::jsonb,
    1, now() - interval '18 hours', now() - interval '20 hours')
  RETURNING id INTO lead1;

  INSERT INTO public.leads (workspace_id, name, avatar, channel, status, score, product, last_message, last_at, unread, budget, timeline, drivers, roadblocks, ltv, score_breakdown, follow_up_step, follow_up_last_sent_at, last_activity_at)
  VALUES (ws_id, 'Priya Sharma', 'PS', 'instagram', 'warm', 64, 'Linden Modular Sectional',
    'Do you offer 6-month financing?', '18m', 1, '$500 – $1,500', 'This month',
    ARRAY['Kid-friendly fabric'], ARRAY['Needs financing'], 1890,
    '[{"label":"Engaged 4+ messages","delta":20,"tone":"warm"},{"label":"Budget unclear","delta":-6,"tone":"cold"}]'::jsonb,
    2, now() - interval '3 days', now() - interval '3 days')
  RETURNING id INTO lead2;

  INSERT INTO public.leads (workspace_id, name, avatar, channel, status, score, product, last_message, last_at, unread, budget, timeline, drivers, roadblocks, ltv, score_breakdown, follow_up_step, follow_up_last_sent_at, last_activity_at)
  VALUES (ws_id, 'Marcus Reid', 'MR', 'website', 'customer', 92, 'Harbor Loft Loveseat',
    'Just ordered — thanks!', '1h', 0, '$500 – $1,500', 'Purchased',
    ARRAY['Repeat buyer'], ARRAY[]::text[], 749,
    '[{"label":"Purchased","delta":40,"tone":"won"},{"label":"Repeat buyer","delta":20,"tone":"won"}]'::jsonb,
    0, NULL, now() - interval '1 hour')
  RETURNING id INTO lead3;

  INSERT INTO public.conversations (workspace_id, lead_id, channel) VALUES (ws_id, lead1, 'whatsapp') RETURNING id INTO conv1;
  INSERT INTO public.conversations (workspace_id, lead_id, channel) VALUES (ws_id, lead2, 'instagram') RETURNING id INTO conv2;
  INSERT INTO public.conversations (workspace_id, lead_id, channel) VALUES (ws_id, lead3, 'website') RETURNING id INTO conv3;

  INSERT INTO public.messages (workspace_id, lead_id, conversation_id, from_role, body, created_at) VALUES
    (ws_id, lead1, conv1, 'lead', 'Hi, is the Milano sofa in stock?', now() - interval '10 min'),
    (ws_id, lead1, conv1, 'ai', 'Yes — Italian leather with a 10-year frame warranty. We can dispatch tomorrow.', now() - interval '9 min'),
    (ws_id, lead1, conv1, 'lead', 'Can you ship by Friday?', now() - interval '2 min'),
    (ws_id, lead2, conv2, 'lead', 'Looking for a family-friendly sectional', now() - interval '30 min'),
    (ws_id, lead2, conv2, 'ai', 'The Linden Modular is stain-resistant boucle and ships in 5 days.', now() - interval '25 min'),
    (ws_id, lead2, conv2, 'lead', 'Do you offer 6-month financing?', now() - interval '18 min'),
    (ws_id, lead3, conv3, 'ai', 'Payment received! Your Harbor Loft Loveseat ships tomorrow.', now() - interval '2 hour'),
    (ws_id, lead3, conv3, 'lead', 'Just ordered — thanks!', now() - interval '1 hour');

  INSERT INTO public.catalog_items (workspace_id, name, price, stock_status, stock) VALUES
    (ws_id, 'Milano 3-Seater Sofa', 3200, 'in_stock', 12),
    (ws_id, 'Linden Modular Sectional', 1890, 'low_stock', 3),
    (ws_id, 'Harbor Loft Loveseat', 749, 'in_stock', 8);

  INSERT INTO public.follow_up_sequences (workspace_id, name, cadence) VALUES
    (ws_id, 'Default sequence',
'[{"id":1,"label":"Gentle nudge","delay":"24 hours","template":"Hey {{first_name}} — just checking you saw my last note on the {{product}}. Any questions I can answer?"},
  {"id":2,"label":"Add value","delay":"3 days","template":"Hi {{first_name}}, thought this might help — the {{product}} qualifies for free white-glove delivery this week. Want me to reserve one?"},
  {"id":3,"label":"Last call","delay":"7 days","template":"{{first_name}}, closing your file unless I hear back. If timing''s off, no worries — reply PAUSE and I''ll circle back next month."}]'::jsonb);

  INSERT INTO public.campaigns (workspace_id, name, channel, segment, status, subject, body, sent, open_rate, click_rate, revenue, sent_at) VALUES
    (ws_id, 'Spring refresh — 10% off', 'email', 'past_customers', 'sent', 'We miss you — 10% off your next order', 'Hi {{first_name}}, here is 10% off anything in our new arrivals.', 1420, 63, 26, 12400, now() - interval '12 days'),
    (ws_id, 'Warm lead nudge', 'whatsapp', 'warm_leads', 'sent', NULL, 'Still thinking about the {{last_product}}? Happy to hold one for you.', 198, 71, 33, 6180, now() - interval '5 days'),
    (ws_id, 'Weekend flash sale', 'sms', 'past_customers', 'active', NULL, 'Flash sale ends Sunday — 15% off everything in store.', 980, 54, 19, 7350, now() - interval '2 days');

  RETURN NEW;
END; $function$;

-- Backfill: one conversation per existing lead, then link orphan messages
INSERT INTO public.conversations (workspace_id, lead_id, channel)
SELECT l.workspace_id, l.id, l.channel
FROM public.leads l
WHERE NOT EXISTS (SELECT 1 FROM public.conversations c WHERE c.lead_id = l.id);

UPDATE public.messages m
SET conversation_id = c.id
FROM public.conversations c
WHERE c.lead_id = m.lead_id AND m.conversation_id IS NULL;

ALTER TABLE public.messages ALTER COLUMN conversation_id SET NOT NULL;
