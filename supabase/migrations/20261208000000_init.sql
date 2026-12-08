-- FormBriefly MVP schema (PRD Data + Rules)
-- Users are managed by Supabase Auth (auth.users). public.profiles holds app-facing fields.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

create type public.questionnaire_status as enum ('draft', 'published', 'disabled');
create type public.generation_status as enum ('pending', 'succeeded', 'failed');
create type public.notification_delivery_status as enum ('pending', 'sent', 'failed');

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text,
  email text not null,
  created_at timestamptz not null default now()
);

create table public.questionnaires (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text,
  original_prompt text,
  draft_structure jsonb not null default '{"title":"","questions":[]}'::jsonb,
  status public.questionnaire_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index questionnaires_owner_id_idx on public.questionnaires (owner_id);
create index questionnaires_owner_updated_idx on public.questionnaires (owner_id, updated_at desc);

create table public.questionnaire_versions (
  id uuid primary key default gen_random_uuid(),
  questionnaire_id uuid not null references public.questionnaires (id) on delete cascade,
  questions jsonb not null,
  published_at timestamptz not null default now()
);

create index questionnaire_versions_questionnaire_id_idx
  on public.questionnaire_versions (questionnaire_id);

create table public.share_links (
  id uuid primary key default gen_random_uuid(),
  questionnaire_version_id uuid not null
    references public.questionnaire_versions (id) on delete cascade,
  token_hash text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index share_links_version_id_idx on public.share_links (questionnaire_version_id);
create index share_links_active_token_idx on public.share_links (token_hash)
  where is_active = true;

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  questionnaire_version_id uuid not null
    references public.questionnaire_versions (id) on delete cascade,
  share_link_id uuid not null references public.share_links (id) on delete restrict,
  answers jsonb not null,
  retry_key text not null,
  submitted_at timestamptz not null default now(),
  unique (share_link_id, retry_key)
);

create index submissions_version_id_idx on public.submissions (questionnaire_version_id);
create index submissions_share_link_id_idx on public.submissions (share_link_id);

create table public.ai_generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  questionnaire_id uuid references public.questionnaires (id) on delete set null,
  status public.generation_status not null default 'pending',
  created_at timestamptz not null default now()
);

create index ai_generations_user_id_idx on public.ai_generations (user_id);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions (id) on delete cascade,
  recipient text not null,
  delivery_status public.notification_delivery_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index notifications_submission_id_idx on public.notifications (submission_id);

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger questionnaires_set_updated_at
  before update on public.questionnaires
  for each row execute function public.set_updated_at();

create trigger notifications_set_updated_at
  before update on public.notifications
  for each row execute function public.set_updated_at();

-- Create a profile row when a user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    new.email
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Ownership helpers used by RLS.
create or replace function public.is_questionnaire_owner(qid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.questionnaires q
    where q.id = qid
      and q.owner_id = auth.uid()
  );
$$;

create or replace function public.owns_version(vid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.questionnaire_versions v
    join public.questionnaires q on q.id = v.questionnaire_id
    where v.id = vid
      and q.owner_id = auth.uid()
  );
$$;

create or replace function public.owns_share_link(lid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.share_links s
    join public.questionnaire_versions v on v.id = s.questionnaire_version_id
    join public.questionnaires q on q.id = v.questionnaire_id
    where s.id = lid
      and q.owner_id = auth.uid()
  );
$$;

create or replace function public.owns_submission(sid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.submissions sub
    join public.questionnaire_versions v on v.id = sub.questionnaire_version_id
    join public.questionnaires q on q.id = v.questionnaire_id
    where sub.id = sid
      and q.owner_id = auth.uid()
  );
$$;

-- Hash a raw share token the same way the app will (sha256 hex).
create or replace function public.hash_share_token(raw_token text)
returns text
language sql
immutable
as $$
  select encode(digest(raw_token, 'sha256'), 'hex');
$$;

-- Public resolve: anyone with the raw token can load an active published form.
create or replace function public.resolve_active_share_link(raw_token text)
returns table (
  share_link_id uuid,
  questionnaire_version_id uuid,
  questions jsonb,
  questionnaire_id uuid,
  title text,
  description text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  hashed text := public.hash_share_token(raw_token);
begin
  return query
  select
    s.id,
    v.id,
    v.questions,
    q.id,
    q.title,
    q.description
  from public.share_links s
  join public.questionnaire_versions v on v.id = s.questionnaire_version_id
  join public.questionnaires q on q.id = v.questionnaire_id
  where s.token_hash = hashed
    and s.is_active = true
    and q.status = 'published';
  limit 1;
end;
$$;

revoke all on function public.resolve_active_share_link(text) from public;
grant execute on function public.resolve_active_share_link(text) to anon, authenticated;

-- Public submit via active share token (idempotent on retry_key).
create or replace function public.submit_via_share_token(
  raw_token text,
  answers jsonb,
  retry_key text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  hashed text := public.hash_share_token(raw_token);
  link_id uuid;
  version_id uuid;
  existing_id uuid;
  new_id uuid;
begin
  select s.id, s.questionnaire_version_id
    into link_id, version_id
  from public.share_links s
  join public.questionnaires q
    on q.id = (
      select v.questionnaire_id
      from public.questionnaire_versions v
      where v.id = s.questionnaire_version_id
    )
  where s.token_hash = hashed
    and s.is_active = true
    and q.status = 'published';

  if link_id is null then
    raise exception 'Share link unavailable' using errcode = 'P0002';
  end if;

  select sub.id into existing_id
  from public.submissions sub
  where sub.share_link_id = link_id
    and sub.retry_key = retry_key;

  if existing_id is not null then
    return existing_id;
  end if;

  insert into public.submissions (
    questionnaire_version_id,
    share_link_id,
    answers,
    retry_key
  )
  values (version_id, link_id, answers, retry_key)
  returning id into new_id;

  return new_id;
end;
$$;

revoke all on function public.submit_via_share_token(text, jsonb, text) from public;
grant execute on function public.submit_via_share_token(text, jsonb, text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.questionnaires enable row level security;
alter table public.questionnaire_versions enable row level security;
alter table public.share_links enable row level security;
alter table public.submissions enable row level security;
alter table public.ai_generations enable row level security;
alter table public.notifications enable row level security;

-- Profiles: users manage their own row.
create policy "Users can read own profile"
  on public.profiles for select
  to authenticated
  using (id = auth.uid());

create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Questionnaires: owners only (unpublished stay private by default).
create policy "Owners manage questionnaires"
  on public.questionnaires for all
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

-- Versions: owners only via questionnaire ownership.
create policy "Owners manage questionnaire versions"
  on public.questionnaire_versions for all
  to authenticated
  using (public.is_questionnaire_owner(questionnaire_id))
  with check (public.is_questionnaire_owner(questionnaire_id));

-- Share links: owners manage; public access only through resolve/submit RPCs.
create policy "Owners manage share links"
  on public.share_links for all
  to authenticated
  using (public.owns_version(questionnaire_version_id))
  with check (public.owns_version(questionnaire_version_id));

-- Submissions: owners can read (and delete); inserts go through submit RPC.
create policy "Owners read submissions"
  on public.submissions for select
  to authenticated
  using (public.owns_version(questionnaire_version_id));

create policy "Owners delete submissions"
  on public.submissions for delete
  to authenticated
  using (public.owns_version(questionnaire_version_id));

-- AI generations: own rows only.
create policy "Users manage own AI generations"
  on public.ai_generations for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Notifications: owners of the related submission.
create policy "Owners read notifications"
  on public.notifications for select
  to authenticated
  using (public.owns_submission(submission_id));

create policy "Owners update notifications"
  on public.notifications for update
  to authenticated
  using (public.owns_submission(submission_id))
  with check (public.owns_submission(submission_id));
