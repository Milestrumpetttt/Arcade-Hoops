create table public.arcade_staff_roles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 role text not null check (role in ('owner','admin','tester')),
 assigned_at timestamptz not null default now()
);
create table public.arcade_feedback (
 id uuid primary key default gen_random_uuid(),
 submitted_by uuid references auth.users(id) on delete set null,
 guest_hash text check (guest_hash is null or guest_hash ~ '^[0-9a-f]{64}$'),
 author_name text not null,
 subject text not null check (char_length(subject) between 3 and 100),
 body text not null check (char_length(body) between 5 and 4000),
 status text not null default 'open' check (status in ('open','resolved')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index arcade_feedback_user_idx on public.arcade_feedback(submitted_by,updated_at desc);
create index arcade_feedback_guest_idx on public.arcade_feedback(guest_hash,updated_at desc) where guest_hash is not null;
create index arcade_feedback_updated_idx on public.arcade_feedback(updated_at desc);
create table public.arcade_feedback_replies (
 id uuid primary key default gen_random_uuid(),
 feedback_id uuid not null references public.arcade_feedback(id) on delete cascade,
 author_name text not null,
 author_role text not null check (author_role in ('owner','admin','player','guest')),
 body text not null check (char_length(body) between 1 and 4000),
 created_at timestamptz not null default now()
);
create index arcade_feedback_replies_thread_idx on public.arcade_feedback_replies(feedback_id,created_at);
create table public.arcade_staff_chat (
 id uuid primary key default gen_random_uuid(),
 author_id uuid references auth.users(id) on delete set null,
 author_name text not null,
 author_role text not null check (author_role in ('owner','admin','tester')),
 body text not null check (char_length(body) between 1 and 2000),
 created_at timestamptz not null default now(),
 removed_at timestamptz
);
create index arcade_staff_chat_created_idx on public.arcade_staff_chat(created_at desc);
create table public.arcade_role_audit (
 id bigint generated always as identity primary key,
 actor_id uuid references auth.users(id) on delete set null,
 target_id uuid references auth.users(id) on delete set null,
 role text not null check (role in ('admin','tester','player')),
 created_at timestamptz not null default now()
);
alter table public.arcade_staff_roles enable row level security;
alter table public.arcade_feedback enable row level security;
alter table public.arcade_feedback_replies enable row level security;
alter table public.arcade_staff_chat enable row level security;
alter table public.arcade_role_audit enable row level security;
revoke all on public.arcade_staff_roles,public.arcade_feedback,public.arcade_feedback_replies,public.arcade_staff_chat,public.arcade_role_audit from public,anon,authenticated;
grant select,insert,update,delete on public.arcade_staff_roles,public.arcade_feedback,public.arcade_feedback_replies,public.arcade_staff_chat,public.arcade_role_audit to service_role;
grant usage,select on sequence public.arcade_role_audit_id_seq to service_role;
