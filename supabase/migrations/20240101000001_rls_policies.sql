-- Enable row level security
alter table if exists public.users enable row level security;
alter table if exists public.categories enable row level security;
alter table if exists public.products enable row level security;
alter table if exists public.orders enable row level security;
alter table if exists public.order_items enable row level security;
alter table if exists public.favorites enable row level security;
alter table if exists public.condition_definitions enable row level security;

-- Helper functions for role checks
create or replace function public.is_admin(uid uuid)
returns boolean language sql stable as $$
  select exists(select 1 from public.users where id = uid and role = 'admin');
$$;

create or replace function public.is_moderator(uid uuid)
returns boolean language sql stable as $$
  select exists(select 1 from public.users where id = uid and role in ('moderator','admin'));
$$;

-- Users policies
create policy "Users can view own profile" on public.users
for select using (auth.uid() = id);

create policy "Users can update own profile" on public.users
for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "Admins can view all profiles" on public.users
for select using (public.is_admin(auth.uid()));

create policy "Admins can manage profiles" on public.users
for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- Categories policies
create policy "Anyone can read categories" on public.categories
for select using (true);

create policy "Admins manage categories" on public.categories
for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- Condition definitions: read-only for everyone
create policy "Anyone can read condition definitions" on public.condition_definitions
for select using (true);

-- Product policies
create policy "Public can view published products" on public.products
for select using (status in ('available','reserved','sold'));

create policy "Staff can view all products" on public.products
for select using (public.is_moderator(auth.uid()));

create policy "Staff can create products" on public.products
for insert with check (public.is_moderator(auth.uid()));

create policy "Staff can update products" on public.products
for update using (public.is_moderator(auth.uid()));

create policy "Only admins can delete products" on public.products
for delete using (public.is_admin(auth.uid()));

-- Orders policies
create policy "Users can read own orders" on public.orders
for select using (auth.uid() = user_id);

create policy "Staff can read all orders" on public.orders
for select using (public.is_moderator(auth.uid()));

create policy "Authenticated users can create orders" on public.orders
for insert with check (
  auth.role() = 'authenticated' and (user_id is null or user_id = auth.uid())
);

create policy "Staff can update orders" on public.orders
for update using (public.is_moderator(auth.uid()));

-- Order items policies
create policy "Read order items if order accessible" on public.order_items
for select using (
  exists (
    select 1 from public.orders o
    where o.id = order_items.order_id
      and (
        o.user_id = auth.uid()
        or public.is_moderator(auth.uid())
      )
  )
);

create policy "Insert order items when owning order" on public.order_items
for insert with check (
  exists (
    select 1 from public.orders o
    where o.id = order_items.order_id
      and (
        o.user_id = auth.uid()
        or public.is_moderator(auth.uid())
        or auth.role() = 'service_role'
      )
  )
);

-- Favorites policies
create policy "Users manage own favorites" on public.favorites
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
