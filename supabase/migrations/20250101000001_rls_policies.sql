-- Enable Row Level Security
alter table if exists public.products enable row level security;
alter table if exists public.orders enable row level security;
alter table if exists public.order_items enable row level security;
alter table if exists public.favorites enable row level security;
alter table if exists public.users enable row level security;

-- Helper role checks
create or replace function public.is_admin(uid uuid)
returns boolean language sql stable as $$
  select exists(select 1 from public.users where id = uid and role = 'admin');
$$;

create or replace function public.is_moderator(uid uuid)
returns boolean language sql stable as $$
  select exists(select 1 from public.users where id = uid and role in ('moderator','admin'));
$$;

-- Products policies
create policy "Anyone can view available products" on public.products
for select using (status in ('available','sold'));

create policy "Admins and moderators can view all products" on public.products
for select using (public.is_moderator(auth.uid()));

create policy "Admins and moderators can create products" on public.products
for insert with check (public.is_moderator(auth.uid()));

create policy "Admins and moderators can update products" on public.products
for update using (public.is_moderator(auth.uid()));

create policy "Only admins can delete products" on public.products
for delete using (public.is_admin(auth.uid()));

-- Orders policies
create policy "Users can view own orders" on public.orders
for select using (auth.uid() = user_id);

create policy "Admins and moderators can view all orders" on public.orders
for select using (public.is_moderator(auth.uid()));

create policy "Anyone can create orders" on public.orders
for insert with check (true);

create policy "Admins and moderators can update orders" on public.orders
for update using (public.is_moderator(auth.uid()));

-- Order items inherit orders
create policy "Order items inherit order access" on public.order_items
for select using (
  exists (
    select 1
    from public.orders o
    where o.id = order_items.order_id
      and (o.user_id = auth.uid() or public.is_moderator(auth.uid()))
  )
);

-- Favorites policies
create policy "Users can manage own favorites" on public.favorites
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Users policies
create policy "Users can view own profile" on public.users
for select using (auth.uid() = id);

create policy "Users can update own profile" on public.users
for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "Admins can view all users" on public.users
for select using (public.is_admin(auth.uid()));

create policy "Admins can update user roles" on public.users
for update using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
