-- ============================================================
-- Village Corkboard
-- Listing details, private messaging, safety tools and the
-- Good Neighbour Record.
--
-- The app never handles money. Payment methods only describe
-- what a seller accepts; people pay each other directly.
-- ============================================================


-- ============================================================
-- Enums
-- ============================================================

create type public.payment_method as enum (
  'cash',
  'e_transfer',
  'other'
);

create type public.exchange_status as enum (
  'pending',
  'confirmed',
  'declined'
);

create type public.thank_you_tag as enum (
  'as_described',
  'on_time',
  'friendly'
);

create type public.report_reason as enum (
  'scam',
  'harassment',
  'prohibited_item',
  'not_local',
  'safety',
  'other'
);

create type public.report_status as enum (
  'open',
  'reviewing',
  'resolved'
);


-- ============================================================
-- Private helpers
-- This schema is not exposed through the API.
-- ============================================================

create schema if not exists private;

revoke all on schema private from public;
grant usage on schema private to authenticated;


-- ============================================================
-- Listings: price, payment methods and trades
-- ============================================================

alter table public.listings
  add column price_cents integer,
  add column payment_methods public.payment_method[] not null default '{}',
  add column will_trade_for text,

  add constraint listings_price_cents_check
    check (price_cents between 0 and 10000000),

  add constraint listings_price_matches_exchange_check
    check (price_cents is null or exchange_type in ('sale', 'open')),

  add constraint listings_title_length_check
    check (char_length(btrim(title)) between 1 and 120),

  add constraint listings_description_length_check
    check (char_length(description) <= 4000),

  add constraint listings_will_trade_for_length_check
    check (char_length(will_trade_for) <= 300);


-- ============================================================
-- Categories: more than food
-- Plants are already covered by "Plants & Seeds".
-- ============================================================

insert into public.categories (name, slug)
values ('Handmade Goods', 'handmade-goods')
on conflict do nothing;


-- ============================================================
-- Blocks
-- Only the person who blocked can see the block.
-- ============================================================

create table public.blocks (
  blocker_id uuid not null references public.profiles(id)
    on delete cascade,

  blocked_id uuid not null references public.profiles(id)
    on delete cascade,

  created_at timestamptz not null default now(),

  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create index blocks_blocked_id_idx
  on public.blocks(blocked_id);


-- ============================================================
-- Conversations and messages
-- One conversation per listing and interested person.
-- ============================================================

create table public.conversations (
  id uuid primary key default gen_random_uuid(),

  listing_id uuid references public.listings(id)
    on delete set null,

  -- The person who posted the listing.
  owner_id uuid not null references public.profiles(id)
    on delete cascade,

  -- The person who got in touch.
  starter_id uuid not null references public.profiles(id)
    on delete cascade,

  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now(),

  unique (listing_id, starter_id),
  check (owner_id <> starter_id)
);

create index conversations_owner_id_idx
  on public.conversations(owner_id, last_message_at desc);

create index conversations_starter_id_idx
  on public.conversations(starter_id, last_message_at desc);


create table public.messages (
  id uuid primary key default gen_random_uuid(),

  conversation_id uuid not null references public.conversations(id)
    on delete cascade,

  sender_id uuid not null references public.profiles(id)
    on delete cascade,

  body text not null
    check (char_length(btrim(body)) between 1 and 2000),

  created_at timestamptz not null default now()
);

create index messages_conversation_id_idx
  on public.messages(conversation_id, created_at);

create index messages_sender_id_idx
  on public.messages(sender_id, created_at);


-- ============================================================
-- Reports
-- Reviewed privately. Never shown on a profile.
-- ============================================================

create table public.reports (
  id uuid primary key default gen_random_uuid(),

  reporter_id uuid references public.profiles(id)
    on delete set null,

  reported_user_id uuid references public.profiles(id)
    on delete set null,

  listing_id uuid references public.listings(id)
    on delete set null,

  conversation_id uuid references public.conversations(id)
    on delete set null,

  reason public.report_reason not null,

  details text
    check (char_length(details) <= 2000),

  status public.report_status not null default 'open',

  created_at timestamptz not null default now()
);

create index reports_status_idx
  on public.reports(status, created_at);


-- ============================================================
-- Exchanges
-- Only count once both people have confirmed.
-- ============================================================

create table public.exchanges (
  id uuid primary key default gen_random_uuid(),

  conversation_id uuid not null references public.conversations(id)
    on delete cascade,

  owner_id uuid not null references public.profiles(id)
    on delete cascade,

  starter_id uuid not null references public.profiles(id)
    on delete cascade,

  requested_by uuid not null references public.profiles(id)
    on delete cascade,

  status public.exchange_status not null default 'pending',

  created_at timestamptz not null default now(),
  responded_at timestamptz,

  check (owner_id <> starter_id),
  check (requested_by in (owner_id, starter_id))
);

create unique index exchanges_one_pending_idx
  on public.exchanges(conversation_id)
  where status = 'pending';

create index exchanges_owner_id_idx
  on public.exchanges(owner_id);

create index exchanges_starter_id_idx
  on public.exchanges(starter_id);


-- ============================================================
-- Vouches
-- One per pair of neighbours, with optional thank-you tags.
-- ============================================================

create table public.vouches (
  voucher_id uuid not null references public.profiles(id)
    on delete cascade,

  vouchee_id uuid not null references public.profiles(id)
    on delete cascade,

  thank_yous public.thank_you_tag[] not null default '{}'
    check (cardinality(thank_yous) <= 3),

  created_at timestamptz not null default now(),

  primary key (voucher_id, vouchee_id),
  check (voucher_id <> vouchee_id)
);

create index vouches_vouchee_id_idx
  on public.vouches(vouchee_id);


-- ============================================================
-- Helper functions
-- Each one only answers for the signed-in person.
-- ============================================================

create or replace function private.is_blocked_with(other_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.blocks
    where (blocker_id = auth.uid() and blocked_id = other_id)
       or (blocker_id = other_id and blocked_id = auth.uid())
  );
$$;


create or replace function private.is_participant(p_conversation_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.conversations
    where id = p_conversation_id
      and auth.uid() in (owner_id, starter_id)
  );
$$;


create or replace function private.has_exchanged_with(other_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.exchanges
    where status = 'confirmed'
      and (
        (owner_id = auth.uid() and starter_id = other_id)
        or (owner_id = other_id and starter_id = auth.uid())
      )
  );
$$;

revoke all on all functions in schema private from public;
grant execute on all functions in schema private to authenticated;


-- ============================================================
-- Messaging functions
-- ============================================================

create or replace function public.send_message(
  p_conversation_id uuid,
  p_body text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_other_id uuid;
  v_message_id uuid;
begin
  if v_user_id is null then
    raise exception 'Sign in to send a message.';
  end if;

  select case when owner_id = v_user_id then starter_id else owner_id end
  into v_other_id
  from public.conversations
  where id = p_conversation_id
    and v_user_id in (owner_id, starter_id);

  if v_other_id is null then
    raise exception 'Conversation not found.';
  end if;

  if private.is_blocked_with(v_other_id) then
    raise exception 'You can''t message this person.';
  end if;

  if (
    select count(*)
    from public.messages
    where sender_id = v_user_id
      and created_at > now() - interval '1 minute'
  ) >= 20 then
    raise exception 'You''re sending messages too quickly. Try again soon.';
  end if;

  insert into public.messages (conversation_id, sender_id, body)
  values (p_conversation_id, v_user_id, p_body)
  returning id into v_message_id;

  update public.conversations
  set last_message_at = now()
  where id = p_conversation_id;

  return v_message_id;
end;
$$;


-- Starts a conversation about an active listing, or continues the
-- existing one. New accounts can contact fewer people per day.
create or replace function public.start_conversation(
  p_listing_id uuid,
  p_body text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_owner_id uuid;
  v_conversation_id uuid;
  v_daily_limit integer;
begin
  if v_user_id is null then
    raise exception 'Sign in to send a message.';
  end if;

  select id into v_conversation_id
  from public.conversations
  where listing_id = p_listing_id
    and starter_id = v_user_id;

  if v_conversation_id is null then
    select user_id into v_owner_id
    from public.listings
    where id = p_listing_id
      and status = 'active';

    if v_owner_id is null then
      raise exception 'This listing is no longer available.';
    end if;

    if v_owner_id = v_user_id then
      raise exception 'This is your own listing.';
    end if;

    if private.is_blocked_with(v_owner_id) then
      raise exception 'You can''t message this person.';
    end if;

    select case
      when created_at > now() - interval '7 days' then 10
      else 40
    end
    into v_daily_limit
    from auth.users
    where id = v_user_id;

    if (
      select count(*)
      from public.conversations
      where starter_id = v_user_id
        and created_at > now() - interval '1 day'
    ) >= v_daily_limit then
      raise exception 'You''ve contacted a lot of people today. Try again tomorrow.';
    end if;

    insert into public.conversations (listing_id, owner_id, starter_id)
    values (p_listing_id, v_owner_id, v_user_id)
    returning id into v_conversation_id;
  end if;

  perform public.send_message(v_conversation_id, p_body);

  return v_conversation_id;
end;
$$;


-- ============================================================
-- Exchange functions
-- ============================================================

-- One person says the exchange happened.
create or replace function public.request_exchange_confirmation(
  p_conversation_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_conversation public.conversations;
  v_exchange_id uuid;
begin
  select * into v_conversation
  from public.conversations
  where id = p_conversation_id
    and v_user_id in (owner_id, starter_id);

  if v_conversation.id is null then
    raise exception 'Conversation not found.';
  end if;

  if private.is_blocked_with(v_conversation.owner_id)
    or private.is_blocked_with(v_conversation.starter_id) then
    raise exception 'You can''t confirm an exchange with this person.';
  end if;

  if (
    select count(distinct sender_id)
    from public.messages
    where conversation_id = p_conversation_id
  ) < 2 then
    raise exception 'You both need to have replied first.';
  end if;

  insert into public.exchanges (
    conversation_id,
    owner_id,
    starter_id,
    requested_by
  )
  values (
    p_conversation_id,
    v_conversation.owner_id,
    v_conversation.starter_id,
    v_user_id
  )
  returning id into v_exchange_id;

  return v_exchange_id;
end;
$$;


-- The other person agrees or declines.
create or replace function public.respond_to_exchange(
  p_exchange_id uuid,
  p_confirm boolean
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_exchange public.exchanges;
begin
  select * into v_exchange
  from public.exchanges
  where id = p_exchange_id
    and status = 'pending'
    and v_user_id in (owner_id, starter_id)
    and requested_by <> v_user_id
  for update;

  if v_exchange.id is null then
    raise exception 'There is nothing for you to confirm.';
  end if;

  if p_confirm is null then
    raise exception 'Choose whether to confirm or decline.';
  end if;

  if p_confirm and private.is_blocked_with(v_exchange.requested_by) then
    raise exception 'You can''t confirm an exchange with this person.';
  end if;

  update public.exchanges
  set
    status = case
      when p_confirm then 'confirmed'::public.exchange_status
      else 'declined'::public.exchange_status
    end,
    responded_at = now()
  where id = p_exchange_id;
end;
$$;


-- ============================================================
-- Good Neighbour Record
-- Calculated from confirmed activity, never stored or edited.
-- Returns totals only, never who vouched or traded with whom.
-- ============================================================

create or replace function public.good_neighbour_records(
  p_profile_ids uuid[]
)
returns table (
  profile_id uuid,
  exchange_count bigint,
  neighbour_count bigint,
  vouch_count bigint,
  as_described_count bigint,
  on_time_count bigint,
  friendly_count bigint,
  is_contact_verified boolean,
  is_new boolean,
  member_since timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    p.id,
    e.exchange_count,
    e.neighbour_count,
    v.vouch_count,
    v.as_described_count,
    v.on_time_count,
    v.friendly_count,
    u.email_confirmed_at is not null or u.phone_confirmed_at is not null,
    e.exchange_count = 0,
    u.created_at
  from public.profiles p
  join auth.users u on u.id = p.id
  cross join lateral (
    select
      count(*) as exchange_count,
      count(distinct case
        when x.owner_id = p.id then x.starter_id
        else x.owner_id
      end) as neighbour_count
    from public.exchanges x
    where x.status = 'confirmed'
      and p.id in (x.owner_id, x.starter_id)
  ) e
  cross join lateral (
    select
      count(*) as vouch_count,
      count(*) filter (where 'as_described' = any (y.thank_yous))
        as as_described_count,
      count(*) filter (where 'on_time' = any (y.thank_yous))
        as on_time_count,
      count(*) filter (where 'friendly' = any (y.thank_yous))
        as friendly_count
    from public.vouches y
    where y.vouchee_id = p.id
  ) v
  where p.id = any (p_profile_ids[1:100]);
$$;


-- Signed-in people only.
revoke all on function public.send_message(uuid, text)
  from public, anon;
revoke all on function public.start_conversation(uuid, text)
  from public, anon;
revoke all on function public.request_exchange_confirmation(uuid)
  from public, anon;
revoke all on function public.respond_to_exchange(uuid, boolean)
  from public, anon;
revoke all on function public.good_neighbour_records(uuid[])
  from public, anon;

grant execute on function public.send_message(uuid, text)
  to authenticated;
grant execute on function public.start_conversation(uuid, text)
  to authenticated;
grant execute on function public.request_exchange_confirmation(uuid)
  to authenticated;
grant execute on function public.respond_to_exchange(uuid, boolean)
  to authenticated;
grant execute on function public.good_neighbour_records(uuid[])
  to authenticated;


-- ============================================================
-- Table privileges
-- Start from nothing, then allow only what the app needs.
-- Conversations, messages and exchanges change only through
-- the functions above.
-- ============================================================

revoke all on
  public.blocks,
  public.conversations,
  public.messages,
  public.reports,
  public.exchanges,
  public.vouches
from anon, authenticated;

grant all on
  public.blocks,
  public.conversations,
  public.messages,
  public.reports,
  public.exchanges,
  public.vouches
to service_role;

grant select, delete on public.blocks to authenticated;
grant insert (blocker_id, blocked_id) on public.blocks to authenticated;

grant select on public.conversations to authenticated;
grant select on public.messages to authenticated;
grant select on public.exchanges to authenticated;

grant select on public.reports to authenticated;
grant insert (
  reporter_id,
  reported_user_id,
  listing_id,
  conversation_id,
  reason,
  details
) on public.reports to authenticated;

grant select, delete on public.vouches to authenticated;
grant insert (voucher_id, vouchee_id, thank_yous)
  on public.vouches to authenticated;
grant update (thank_yous) on public.vouches to authenticated;


-- ============================================================
-- Row Level Security for new tables
-- ============================================================

alter table public.blocks enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.reports enable row level security;
alter table public.exchanges enable row level security;
alter table public.vouches enable row level security;


create policy "Users can see who they blocked"
on public.blocks
for select
to authenticated
using ((select auth.uid()) = blocker_id);


create policy "Users can block others"
on public.blocks
for insert
to authenticated
with check ((select auth.uid()) = blocker_id);


create policy "Users can unblock others"
on public.blocks
for delete
to authenticated
using ((select auth.uid()) = blocker_id);


create policy "Participants can read their conversations"
on public.conversations
for select
to authenticated
using ((select auth.uid()) in (owner_id, starter_id));


create policy "Participants can read messages"
on public.messages
for select
to authenticated
using (private.is_participant(conversation_id));


create policy "Participants can read their exchanges"
on public.exchanges
for select
to authenticated
using ((select auth.uid()) in (owner_id, starter_id));


create policy "Users can see reports they made"
on public.reports
for select
to authenticated
using ((select auth.uid()) = reporter_id);


create policy "Users can report others"
on public.reports
for insert
to authenticated
with check (
  (select auth.uid()) = reporter_id
  and reported_user_id is not null
  and reported_user_id <> reporter_id
  and (
    conversation_id is null
    or private.is_participant(conversation_id)
  )
);


create policy "Users can see vouches they gave or received"
on public.vouches
for select
to authenticated
using ((select auth.uid()) in (voucher_id, vouchee_id));


create policy "Users can vouch after a confirmed exchange"
on public.vouches
for insert
to authenticated
with check (
  (select auth.uid()) = voucher_id
  and private.has_exchanged_with(vouchee_id)
  and not private.is_blocked_with(vouchee_id)
);


create policy "Users can change their own vouches"
on public.vouches
for update
to authenticated
using ((select auth.uid()) = voucher_id)
with check ((select auth.uid()) = voucher_id);


create policy "Users can withdraw their own vouches"
on public.vouches
for delete
to authenticated
using ((select auth.uid()) = voucher_id);


-- ============================================================
-- Listings: fix reserved and completed listings
-- Without this, owners lose sight of a listing as soon as it is
-- no longer active, and the status change itself is rejected.
-- ============================================================

create policy "Owners can read all their own listings"
on public.listings
for select
to authenticated
using ((select auth.uid()) = user_id);


create policy "Participants can read listings they discussed"
on public.listings
for select
to authenticated
using (
  exists (
    select 1
    from public.conversations
    where conversations.listing_id = listings.id
      and (select auth.uid()) in (
        conversations.owner_id,
        conversations.starter_id
      )
  )
);


create policy "Owners can read all their own listing images"
on public.listing_images
for select
to authenticated
using (
  exists (
    select 1
    from public.listings
    where listings.id = listing_images.listing_id
      and listings.user_id = (select auth.uid())
  )
);


-- ============================================================
-- Profiles: signed-in people only
-- Also stops people from editing their id or join date.
-- ============================================================

drop policy "Profiles are publicly readable" on public.profiles;

create policy "Signed-in users can read profiles"
on public.profiles
for select
to authenticated
using (true);

revoke all on public.profiles from anon;
revoke insert, update, delete, truncate on public.profiles
  from authenticated;

grant select on public.profiles to authenticated;
grant update (display_name, avatar_url, bio, home_village_id)
  on public.profiles to authenticated;
