create or replace function public.grant_owner_admin()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    if new.email_confirmed_at is not null and lower(new.email) = 'imbugazange1@gmail.com' then
      insert into public.user_roles (user_id, role)
      values (new.id, 'admin')
      on conflict (user_id, role) do nothing;
    end if;
  exception when others then
    raise log 'grant_owner_admin failed: %', sqlerrm;
  end;
  return new;
end;
$$;

revoke execute on function public.grant_owner_admin() from public, anon, authenticated;

create trigger grant_owner_admin_on_user
after insert or update of email_confirmed_at on auth.users
for each row execute function public.grant_owner_admin();