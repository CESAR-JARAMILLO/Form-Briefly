-- Store the raw share token for owner copy-URL, keep hash for RPC lookups.
-- Inspect helper distinguishes invalid vs disabled/unavailable links.

alter table public.share_links
  add column if not exists token text;

create unique index if not exists share_links_token_uidx
  on public.share_links (token)
  where token is not null;

-- Public inspect: anyone with the raw token can learn availability (no form data).
create or replace function public.inspect_share_link(raw_token text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  hashed text := public.hash_share_token(raw_token);
  link_active boolean;
  questionnaire_status public.questionnaire_status;
begin
  select s.is_active, q.status
    into link_active, questionnaire_status
  from public.share_links s
  join public.questionnaire_versions v on v.id = s.questionnaire_version_id
  join public.questionnaires q on q.id = v.questionnaire_id
  where s.token_hash = hashed
  limit 1;

  if link_active is null then
    return 'not_found';
  end if;

  if link_active and questionnaire_status = 'published' then
    return 'active';
  end if;

  return 'unavailable';
end;
$$;

revoke all on function public.inspect_share_link(text) from public;
grant execute on function public.inspect_share_link(text) to anon, authenticated;
