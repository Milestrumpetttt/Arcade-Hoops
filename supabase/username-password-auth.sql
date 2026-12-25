create table public.arcade_auth_limits (bucket text primary key, hits integer not null, window_start timestamptz not null);
alter table public.arcade_auth_limits enable row level security;
revoke all on public.arcade_auth_limits from anon, authenticated;
grant select,insert,update,delete on public.arcade_auth_limits to service_role;
create function public.arcade_auth_limit(p_bucket text, p_max integer) returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer; w timestamptz; begin
insert into public.arcade_auth_limits as l(bucket,hits,window_start) values(p_bucket,1,now())
on conflict(bucket) do update set hits=case when l.window_start < now()-interval '10 minutes' then 1 else l.hits+1 end,
window_start=case when l.window_start < now()-interval '10 minutes' then now() else l.window_start end
returning hits into n;
return n <= p_max;
end $$;
revoke all on function public.arcade_auth_limit(text,integer) from public,anon,authenticated;
grant execute on function public.arcade_auth_limit(text,integer) to service_role;
create function public.arcade_login_email(p_username text) returns text language sql security definer set search_path='' as $$
select u.email::text from public.player_profiles p join auth.users u on u.id=p.id where lower(p.username)=lower(p_username) limit 1
$$;
revoke all on function public.arcade_login_email(text) from public,anon,authenticated;
grant execute on function public.arcade_login_email(text) to service_role;