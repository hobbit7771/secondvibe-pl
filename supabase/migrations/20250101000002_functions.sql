-- Update updated_at helper
create or replace function public.update_updated_at_column()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger update_products_updated_at
before update on public.products
for each row execute function public.update_updated_at_column();

create trigger update_users_updated_at
before update on public.users
for each row execute function public.update_updated_at_column();

create trigger update_orders_updated_at
before update on public.orders
for each row execute function public.update_updated_at_column();

-- Order number generator
create or replace function public.generate_order_number()
returns trigger language plpgsql as $$
declare
  year_suffix text := to_char(now(), 'YYYY');
  next_number integer;
begin
  select coalesce(max(cast(substring(order_number from '\\d+$') as integer)), 0) + 1
  into next_number
  from public.orders
  where order_number like 'SV-' || year_suffix || '-%';

  new.order_number := 'SV-' || year_suffix || '-' || lpad(next_number::text, 4, '0');
  return new;
end;
$$;

create trigger generate_order_number_trigger
before insert on public.orders
for each row
when (new.order_number is null)
execute function public.generate_order_number();

-- Product views increment helper
create or replace function public.increment_product_views(product_uuid uuid)
returns void language plpgsql security definer as $$
begin
  update public.products
     set views_count = views_count + 1
   where id = product_uuid;
end;
$$;

-- Favorites counter trigger
create or replace function public.update_favorites_count()
returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    update public.products set favorites_count = favorites_count + 1 where id = new.product_id;
  elsif tg_op = 'DELETE' then
    update public.products set favorites_count = favorites_count - 1 where id = old.product_id;
  end if;
  return null;
end;
$$;

create trigger update_favorites_count_trigger
after insert or delete on public.favorites
for each row execute function public.update_favorites_count();
