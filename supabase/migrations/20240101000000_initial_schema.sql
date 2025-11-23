-- Extensions required for UUIDs, crypto helpers and full-text search
create extension if not exists "uuid-ossp" with schema extensions;
create extension if not exists "pgcrypto" with schema extensions;
create extension if not exists "pg_trgm" with schema extensions;

-- Users profile table (extends auth.users)
create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  name text,
  phone text,
  role text not null default 'user' check (role in ('user', 'moderator', 'admin')),
  avatar_url text,
  locale text not null default 'pl',
  marketing_consents jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Categories taxonomy
create table if not exists public.categories (
  id uuid primary key default uuid_generate_v4(),
  slug text not null unique,
  parent_slug text references public.categories (slug) on delete set null,
  translations jsonb not null,
  description jsonb,
  gender text check (gender in ('men', 'women', 'kids', 'unisex')), 
  image_url text,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_categories_parent on public.categories(parent_slug);
create index if not exists idx_categories_featured on public.categories(is_featured) where is_featured = true;

-- Products catalog
create table if not exists public.products (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  slug text not null unique,
  description text,
  price_pln integer not null check (price_pln > 0),
  original_price_pln integer,
  currency char(3) not null default 'PLN',
  category_slug text not null references public.categories (slug),
  subcategory text,
  tags text[] not null default '{}',
  gender text not null check (gender in ('men', 'women', 'kids', 'unisex')),
  brand text,
  size text,
  condition text not null check (condition in ('new_with_tags', 'excellent', 'good', 'fair')),
  status text not null default 'draft' check (status in ('draft', 'available', 'reserved', 'sold', 'archived')),
  main_image text not null,
  images text[] not null default '{}',
  colors text[] not null default '{}',
  materials text[] not null default '{}',
  measurements jsonb,
  views_count integer not null default 0,
  favorites_count integer not null default 0,
  stock integer not null default 1 check (stock >= 0),
  metadata jsonb not null default '{}'::jsonb,
  search_vector tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(brand, '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(description, '')), 'C')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_status on public.products(status);
create index if not exists idx_products_category on public.products(category_slug);
create index if not exists idx_products_price on public.products(price_pln);
create index if not exists idx_products_created_desc on public.products(created_at desc);
create index if not exists idx_products_search_vector on public.products using gin(search_vector);

-- Orders
create table if not exists public.orders (
  id uuid primary key default uuid_generate_v4(),
  order_number text not null unique,
  user_id uuid references public.users (id) on delete set null,
  email text not null,
  phone text not null,
  subtotal_pln integer not null check (subtotal_pln >= 0),
  shipping_cost_pln integer not null default 0 check (shipping_cost_pln >= 0),
  total_pln integer not null check (total_pln > 0),
  currency char(3) not null default 'PLN',
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
  payment_method text not null check (payment_method in ('cash_on_delivery', 'online')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid', 'refunded')),
  shipping_method text not null,
  shipping_address jsonb not null,
  billing_address jsonb,
  notes text,
  tracking_number text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_user on public.orders(user_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_created_desc on public.orders(created_at desc);

-- Order items
create table if not exists public.order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_snapshot jsonb not null,
  quantity integer not null default 1 check (quantity > 0),
  price_pln integer not null check (price_pln > 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_order_items_order on public.order_items(order_id);
create index if not exists idx_order_items_product on public.order_items(product_id);

-- Favorites
create table if not exists public.favorites (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create index if not exists idx_favorites_user on public.favorites(user_id);
create index if not exists idx_favorites_product on public.favorites(product_id);

-- Condition dictionary for UI copy
create table if not exists public.condition_definitions (
  slug text primary key,
  translations jsonb not null,
  description_translations jsonb
);

insert into public.condition_definitions (slug, translations, description_translations) values
  ('new_with_tags', '{"pl":"Nowy z metką","uk":"Новий з біркою","ru":"Новый с биркой"}', '{"pl":"Nigdy nie noszony","uk":"Ніколи не носився","ru":"Никогда не носился"}'),
  ('excellent', '{"pl":"Bardzo dobry","uk":"Дуже добрий","ru":"Очень хороший"}', '{"pl":"Minimalne ślady użytkowania","uk":"Мінімальні сліди використання","ru":"Минимальные следы использования"}'),
  ('good', '{"pl":"Dobry","uk":"Добрий","ru":"Хороший"}', '{"pl":"Widoczne ślady użytkowania","uk":"Помітні сліди використання","ru":"Заметные следы использования"}'),
  ('fair', '{"pl":"Zadowalający","uk":"Задовільний","ru":"Удовлетворительный"}', '{"pl":"Wyraźne ślady użytkowania","uk":"Виразні сліди використання","ru":"Явные следы использования"}')
on conflict (slug) do nothing;
