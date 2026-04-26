-- Loopp schema: contacts, triggers, actions

create table if not exists contacts (
  id uuid primary key default gen_random_uuid(),
  name text,
  role text,
  company text,
  raw_profile_text text,
  structured_json jsonb,
  user_goal text,
  goal_alignment_score int,
  added_at timestamptz default now(),
  display_name text
);

create table if not exists triggers (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid references contacts(id) on delete cascade,
  trigger_type text,
  trigger_text text,
  severity int,
  detected_at timestamptz default now(),
  surfaced boolean default false
);

create table if not exists actions (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid references contacts(id) on delete cascade,
  trigger_id uuid references triggers(id),
  priority text,
  why_matters text,
  best_angle text,
  suggested_message text,
  model_used text,
  status text default 'pending',
  created_at timestamptz default now()
);

create index if not exists idx_contacts_user_goal on contacts(user_goal);
create index if not exists idx_triggers_contact_id on triggers(contact_id);
create index if not exists idx_triggers_surfaced on triggers(surfaced);
create index if not exists idx_actions_contact_id on actions(contact_id);
