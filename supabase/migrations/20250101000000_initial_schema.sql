-- Enable UUID extension
create extension if not exists "uuid-ossp" with schema extensions;

-- Users table (extends auth.users)
create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text unique not null,
  name text,
  phone text,
  role text default 'user' check (role in ('user', 'moderator', 'admin')),
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Products table
create table if not exists public.products (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  slug text unique not null,
  description text,
  price_pln integer not null check (price_pln > 0),
  original_price_pln integer,
  category text not null,
  subcategory text,
  gender text not null check (gender in ('men', 'women', 'kids', 'unisex')),
  brand text,
  size text,
  condition text not null check (condition in ('new_with_tags', 'excellent', 'good', 'fair')),
  status text default 'available' check (status in ('available', 'sold', 'reserved', 'draft')),
  main_image text not null,
  images text[] default '{}',
  colors text[] default '{}',
  materials text[] default '{}',
  measurements jsonb,
  views_count integer default 0,
  favorites_count integer default 0,
  search_vector tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(brand, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(description, '')), 'C')
  ) stored,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_products_status on public.products(status) where status = 'available';
create index if not exists idx_products_category on public.products(category);
create index if not exists idx_products_gender on public.products(gender);
create index if not exists idx_products_price on public.products(price_pln);
create index if not exists idx_products_search on public.products using gin(search_vector);
create index if not exists idx_products_created on public.products(created_at desc);

-- Orders table
create table if not exists public.orders (
  id uuid primary key default uuid_generate_v4(),
  order_number text unique not null,
  user_id uuid references public.users(id),
  email text not null,
  phone text not null,
  total_pln integer not null check (total_pln > 0),
  shipping_cost_pln integer default 0,
  status text default 'pending' check (status in ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
  payment_method text not null check (payment_method in ('cash_on_delivery', 'online')),
  payment_status text default 'unpaid' check (payment_status in ('unpaid', 'paid', 'refunded')),
  shipping_method text not null,
  shipping_address jsonb not null,
  notes text,
  tracking_number text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_orders_user on public.orders(user_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_created on public.orders(created_at desc);

-- Order items
create table if not exists public.order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_snapshot jsonb not null,
  quantity integer default 1 check (quantity > 0),
  price_pln integer not null check (price_pln > 0),
  created_at timestamptz default now()
);

create index if not exists idx_order_items_order on public.order_items(order_id);

-- Favorites table
create table if not exists public.favorites (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.users(id) on delete cascade,
  product_id uuid references public.products(id) on delete cascade,
  created_at timestamptz default now(),
  unique (user_id, product_id)
);

create index if not exists idx_favorites_user on public.favorites(user_id);

-- Categories table
create table if not exists public.categories (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  parent_slug text,
  translations jsonb not null,
  gender text check (gender in ('men', 'women', 'kids', 'unisex')),
  image_url text,
  sort_order integer default 0,
  is_active boolean default true
);

-- Condition definitions
create table if not exists public.condition_definitions (
  slug text primary key,
  translations jsonb not null,
  description_translations jsonb
);

insert into public.condition_definitions (slug, translations, description_translations)
values
  ('new_with_tags', '{"pl":"Nowy z metką","uk":"Новий з біркою","ru":"Новый с биркой"}', '{"pl":"Nigdy nie noszony","uk":"Ніколи не носився","ru":"Никогда не носился"}'),
  ('excellent', '{"pl":"Bardzo dobry","uk":"Дуже добрий","ru":"Очень хороший"}', '{"pl":"Minimalne ślady użytkowania","uk":"Мінімальні сліди використання","ru":"Минимальные следы использования"}'),
  ('good', '{"pl":"Dobry","uk":"Добрий","ru":"Хороший"}', '{"pl":"Widoczne ślady użytkowania","uk":"Помітні сліди використання","ru":"Заметные следы использования"}'),
  ('fair', '{"pl":"Zadowalający","uk":"Задовільний","ru":"Удовлетворительный"}', '{"pl":"Wyraźne ślady użytkowania","uk":"Виразні сліди використання","ru":"Явные следы использования"}')
  on conflict (slug) do nothing;
