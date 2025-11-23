-- Helper trigger to maintain updated_at
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger touch_users_updated_at
before update on public.users
for each row execute function public.touch_updated_at();

create trigger touch_categories_updated_at
before update on public.categories
for each row execute function public.touch_updated_at();

create trigger touch_products_updated_at
before update on public.products
for each row execute function public.touch_updated_at();

create trigger touch_orders_updated_at
before update on public.orders
for each row execute function public.touch_updated_at();

-- Sequential order numbers per year (e.g. SV-2025-0001)
create or replace function public.generate_order_number()
returns text
language plpgsql
stable
as $$
declare
  year_suffix text := to_char(now(), 'YYYY');
  next_number integer;
begin
  select coalesce(max(cast(right(order_number, 4) as integer)), 0) + 1
    into next_number
    from public.orders
   where order_number like 'SV-' || year_suffix || '-%';

  return 'SV-' || year_suffix || '-' || lpad(next_number::text, 4, '0');
end;
$$;

alter table public.orders
  alter column order_number set default public.generate_order_number();

create or replace function public.increment_product_views(product_uuid uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.products
     set views_count = views_count + 1
   where id = product_uuid;
end;
$$;

-- expose rpc to standard roles
revoke all on function public.increment_product_views(uuid) from public;
grant execute on function public.increment_product_views(uuid) to anon, authenticated, service_role;

-- Favorites counter trigger
create or replace function public.update_favorites_count()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' then
    update public.products set favorites_count = favorites_count + 1 where id = new.product_id;
  elsif tg_op = 'DELETE' then
    update public.products set favorites_count = greatest(favorites_count - 1, 0) where id = old.product_id;
  end if;
  return null;
end;
$$;

create trigger favorites_count_after_change
after insert or delete on public.favorites
for each row execute function public.update_favorites_count();
