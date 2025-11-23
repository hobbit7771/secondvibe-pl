# Гайд по настройке Supabase

Проект использует Supabase для аутентификации, хранения файлов и PostgreSQL с политиками RLS. Следуйте шагам ниже, чтобы развернуть полноценную среду с нуля.

## 1. Требования

- Аккаунт и проект в Supabase (https://supabase.com/dashboard).
- Supabase CLI (`npm install -g supabase` или `pnpm dlx supabase`). Проверьте установку через `supabase --version`.
- Docker Desktop — нужен только если запускаете Supabase локально через CLI.
- Node.js 18+ и pnpm 8+.

## 2. Переменные окружения

Скопируйте `.env.example` в `.env.local` (фронтенд) и `.env` (скрипты Supabase), затем заполните:

```
NEXT_PUBLIC_SUPABASE_URL=<project-ref-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
SUPABASE_DB_PASSWORD=<database-password>
```

Все ключи доступны в Supabase Dashboard → Project Settings → API. Пароль БД указан в Project Settings → Database.

## 3. Локальный Supabase (опционально)

1. Выполните `supabase init` в корне `secondvibe-pl/` один раз.
2. Запустите сервисы: `supabase start` (CLI поднимет Postgres, GoTrue, Realtime, Storage и др.).
3. Получите локальные креды из `.supabase/supabase/config.toml` или через `supabase status --json`.
4. По завершении остановите всё командой `supabase stop`.

## 4. Применение миграций

Все SQL-файлы лежат в `supabase/migrations/` и используют таймстемп Supabase.

### Локальная база

```
pnpm supabase db reset
```

CLI пересоздаст БД, применит все миграции и автоматически выполнит `supabase/seed.sql`.

### Удалённый проект

Деплойте SQL через CLI, чтобы окружения оставались синхронными:

```
pnpm supabase db push --linked
```

> **Важно:** один раз выполните `supabase link --project-ref <ref>`, чтобы CLI знал целевой проект.

Если CLI недоступен, выполните SQL вручную через Supabase SQL Editor в порядке: схема → RLS → функции → сид (см. раздел 9).

## 5. Демоданные

`supabase/seed.sql` добавляет:
- пользователя-админа (`admin@secondvibe.pl` / `SecondVibe#2024` — смените пароль после первого входа);
- запись в `public.users` с ролью `admin`;
- 8 отобранных категорий;
- 20 демонстрационных товаров (women/men/kids/premium/vintage).

Скрипт запускается автоматически при `supabase db reset`. Для удалённой БД выполните:

```
supabase db seed --file supabase/seed.sql --db-url <postgres-url>
```

## 6. Полезные команды

| Назначение | Команда |
| --- | --- |
| Авторизация в CLI | `supabase login` |
| Привязка проекта | `supabase link --project-ref <ref>` |
| Сброс локальной БД | `pnpm supabase db reset` |
| Генерация миграции из diff | `pnpm supabase db diff --file supabase/migrations/<timestamp>_description.sql` |
| Деплой миграций на удалённый проект | `pnpm supabase db push --linked` |
| Сид удалённой БД | `supabase db seed --file supabase/seed.sql --db-url <postgres-url>` |

## 7. Отладка

- **Нет ролей/политик.** Убедитесь, что выполнилась `supabase/migrations/20240101000001_rls_policies.sql`. Повторите `supabase db reset` и проверьте логи.
- **Неверные anon/service ключи.** Сверьте Project Ref и при необходимости переиздайте ключи в Dashboard → API.
- **Ошибки `crypt` при сидировании.** Требуется экстеншен `pgcrypto`; он создаётся в первой миграции схемы.

## 8. Рекомендации для продакшена

- Сразу смените пароль аккаунта `admin@secondvibe.pl`.
- Проверяйте RLS-политики перед публикацией новых таблиц.
- Настройте резервные копии в Supabase Dashboard.
- Используйте connection pooling (pgBouncer) в бою.

После применения миграций и сидов новый разработчик может восстановить стек командой `pnpm supabase db reset` локально и `pnpm supabase db push` на удалённом проекте.

## 9. Полные SQL для мгновенной установки

Скопируйте код из нужного блока в Supabase SQL Editor или выполните через `psql`. Строго соблюдайте порядок: схема → RLS → функции → сид.

### 9.1 `20240101000000_initial_schema.sql`

```sql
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
```

### 9.2 `20240101000001_rls_policies.sql`

```sql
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
```

### 9.3 `20240101000002_functions.sql`

```sql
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
```

### 9.4 `supabase/seed.sql`

```sql
-- Admin user (email: admin@secondvibe.pl / password: SecondVibe#2024)
insert into auth.users (
  id,
  email,
  encrypted_password,
  email_confirmed_at,
  last_sign_in_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at
) values (
  '00000000-0000-0000-0000-000000000001',
  'admin@secondvibe.pl',
  crypt('SecondVibe#2024', gen_salt('bf')),
  now(),
  now(),
  '{"provider":"email","providers":["email"]}',
  '{"role":"admin"}',
  now(),
  now()
) on conflict (id) do nothing;

insert into public.users (id, email, name, role, locale)
values (
  '00000000-0000-0000-0000-000000000001',
  'admin@secondvibe.pl',
  'SecondVibe Admin',
  'admin',
  'pl'
) on conflict (id) do update set role = excluded.role;

-- Categories
insert into public.categories (slug, translations, description, gender, image_url, is_featured, sort_order)
values
  ('women-outerwear', '{"pl":"Kurtki damskie","uk":"Жіночі куртки","ru":"Женские куртки"}', '{"pl":"Premium okrycia wierzchnie"}', 'women', '/categories/women-outerwear.jpg', true, 1),
  ('men-outerwear', '{"pl":"Kurtki męskie","uk":"Чоловічі куртки","ru":"Мужские куртки"}', '{"pl":"Klasyczne i streetwear"}', 'men', '/categories/men-outerwear.jpg', true, 2),
  ('premium-footwear', '{"pl":"Buty luksusowe","uk":"Преміальне взуття","ru":"Премиальная обувь"}', '{"pl":"Skóra, ręczne wykończenie"}', 'unisex', '/categories/premium-footwear.jpg', true, 3),
  ('bags-accessories', '{"pl":"Torebki i dodatki","uk":"Сумки та аксесуари","ru":"Сумки и аксессуары"}', '{"pl":"Select second-hand"}', 'women', '/categories/bags.jpg', false, 4),
  ('denim-collection', '{"pl":"Denim","uk":"Денім","ru":"Деним"}', '{"pl":"Vintage i premium jeans"}', 'unisex', '/categories/denim.jpg', false, 5),
  ('athleisure', '{"pl":"Athleisure","uk":"Атлежур","ru":"Атлежур"}', '{"pl":"Sportowe stylizacje"}', 'unisex', '/categories/athleisure.jpg', false, 6),
  ('kids-essentials', '{"pl":"Dzieci","uk":"Діти","ru":"Дети"}', '{"pl":"Wygodna odzież dla dzieci"}', 'kids', '/categories/kids.jpg', false, 7),
  ('vintage-luxe', '{"pl":"Vintage luxe","uk":"Вінтаж люкс","ru":"Винтаж люкс"}', '{"pl":"Wyjątkowe perełki"}', 'unisex', '/categories/vintage.jpg', true, 8)
on conflict (slug) do update set translations = excluded.translations;

-- Demo catalog (20 curated products)
insert into public.products (
  title,
  slug,
  description,
  price_pln,
  original_price_pln,
  category_slug,
  subcategory,
  tags,
  gender,
  brand,
  size,
  condition,
  status,
  main_image,
  images,
  colors,
  materials,
  measurements,
  stock,
  metadata
) values
  ('Aurora Wool Coat', 'aurora-wool-coat', 'Dwurzędowy płaszcz z mieszanki wełny i kaszmiru, podszyty satyną.', 34900, 69900, 'women-outerwear', 'coats', ARRAY['coat','premium'], 'women', 'Max Mara', 'S', 'excellent', 'available', 'https://images.unsplash.com/photo-1521572168131-88d60d90d1fb', ARRAY['https://images.unsplash.com/photo-1487412720507-e7ab37603c6f','https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?2'], ARRAY['camel'], ARRAY['wool','cashmere'], '{"shoulders":38,"length":112}'::jsonb, 1, '{"season":"fw24"}'::jsonb),
  ('Nordic Puffer', 'nordic-puffer', 'Oversize puchowa kurtka z recyklingu z odpinanym kapturem.', 25900, 45900, 'women-outerwear', 'jackets', ARRAY['puffer','winter'], 'women', 'Arket', 'M', 'excellent', 'available', 'https://images.unsplash.com/photo-1521572163581-126c1f3efe5d', ARRAY['https://images.unsplash.com/photo-1521572163581-126c1f3efe5d?1'], ARRAY['ice','white'], ARRAY['polyamide','down'], '{"chest":104,"length":78}'::jsonb, 2, '{"waterproof":true}'::jsonb),
  ('Varsity Heritage Jacket', 'varsity-heritage-jacket', 'Vintage męska bluza varsity z wełny z lat 90.', 18900, 32900, 'men-outerwear', 'jackets', ARRAY['varsity','vintage'], 'men', 'Ralph Lauren', 'L', 'good', 'available', 'https://images.unsplash.com/photo-1521572161787-8fdeaa3ca2ee', ARRAY['https://images.unsplash.com/photo-1521572161787-8fdeaa3ca2ee?1'], ARRAY['navy','cream'], ARRAY['wool','leather'], '{"chest":118,"length":66}'::jsonb, 1, '{"era":"90s"}'::jsonb),
  ('Urban Explorer Parka', 'urban-explorer-parka', 'Techniczna parka z membraną 10k/10k, idealna na jesień.', 31900, 54900, 'men-outerwear', 'parkas', ARRAY['parka','utility'], 'men', 'RAINS', 'M', 'excellent', 'available', 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518', ARRAY['https://images.unsplash.com/photo-1521572267360-ee0c2909d518?1'], ARRAY['olive'], ARRAY['polyester','membrane'], '{"chest":112,"length":84}'::jsonb, 1, '{"membrane":"10k"}'::jsonb),
  ('Soho Leather Boots', 'soho-leather-boots', 'Skórzane botki na stabilnym obcasie z antypoślizgową podeszwą.', 27900, 52000, 'premium-footwear', 'boots', ARRAY['boots','leather'], 'women', 'AllSaints', '38', 'excellent', 'available', 'https://images.unsplash.com/photo-1483985988355-763728e1935b', ARRAY['https://images.unsplash.com/photo-1483985988355-763728e1935b?1'], ARRAY['black'], ARRAY['leather'], '{"heel":7}'::jsonb, 1, '{"fit":"true-to-size"}'::jsonb),
  ('Kyoto Low Sneakers', 'kyoto-low-sneakers', 'Minimalistyczne sneakersy z nubuku, podeszwa Vibram.', 19900, 39900, 'premium-footwear', 'sneakers', ARRAY['sneakers','minimal'], 'unisex', 'ETQ', '43', 'excellent', 'available', 'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb', ARRAY['https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?1'], ARRAY['sand'], ARRAY['nubuck','rubber'], '{"sole":3}'::jsonb, 1, '{"season":"ss25"}'::jsonb),
  ('Luna Saddle Bag', 'luna-saddle-bag', 'Siodłowa torebka z włoskiej skóry, kolor toffi.', 38900, 89000, 'bags-accessories', 'bags', ARRAY['bag','leather'], 'women', 'Celine', 'one-size', 'excellent', 'available', 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f', ARRAY['https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?bag'], ARRAY['toffee'], ARRAY['leather'], NULL, 1, '{"hardware":"gold"}'::jsonb),
  ('Silk Heritage Scarf', 'silk-heritage-scarf', 'Kwadratowa jedwabna apaszka z archiwum marki.', 5900, 19900, 'bags-accessories', 'scarves', ARRAY['scarf','silk'], 'women', 'Hermès', '90x90', 'excellent', 'available', 'https://images.unsplash.com/photo-1503342250623-70fc4a6ab8aa', ARRAY['https://images.unsplash.com/photo-1503342250623-70fc4a6ab8aa?1'], ARRAY['multicolor'], ARRAY['silk'], NULL, 2, '{"collection":"Les Voitures"}'::jsonb),
  ('Raw Hem Straight Jeans', 'raw-hem-straight-jeans', 'Jeans straight fit z surowym wykończeniem nogawek.', 14900, 29900, 'denim-collection', 'jeans', ARRAY['jeans','straight'], 'women', 'Acne Studios', '28', 'good', 'available', 'https://images.unsplash.com/photo-1484519332611-516457305ff6', ARRAY['https://images.unsplash.com/photo-1484519332611-516457305ff6?1'], ARRAY['indigo'], ARRAY['cotton','elastane'], '{"inseam":76}'::jsonb, 3, '{"stretch":"mid"}'::jsonb),
  ('Selvedge Indigo Jeans', 'selvedge-indigo-jeans', '13 oz selvedge denim, ręcznie przecierany.', 18900, 34900, 'denim-collection', 'jeans', ARRAY['selvedge'], 'men', 'Nudie Jeans', '32/32', 'excellent', 'available', 'https://images.unsplash.com/photo-1475180098004-ca77a66827be', ARRAY['https://images.unsplash.com/photo-1475180098004-ca77a66827be?1'], ARRAY['indigo'], ARRAY['cotton'], '{"inseam":81}'::jsonb, 2, '{"loom":"Toyoda"}'::jsonb),
  ('Cloud Knit Set', 'cloud-knit-set', 'Dzianinowy zestaw dresowy z przędzy modalnej.', 22900, 38900, 'athleisure', 'sets', ARRAY['set','knit'], 'women', 'Lululemon', 'M', 'excellent', 'available', 'https://images.unsplash.com/photo-1495121605193-b116b5b09cfe', ARRAY['https://images.unsplash.com/photo-1495121605193-b116b5b09cfe?1'], ARRAY['stone'], ARRAY['modal','polyester'], NULL, 2, '{"pieces":2}'::jsonb),
  ('Studio Tech Hoodie', 'studio-tech-hoodie', 'Bluza z mieszanki bawełny z ukrytymi kieszeniami.', 9900, 19900, 'athleisure', 'hoodies', ARRAY['hoodie','tech'], 'men', 'Nike ACG', 'L', 'excellent', 'available', 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f', ARRAY['https://images.unsplash.com/photo-1512436991641-6745cdb1723f?1'], ARRAY['charcoal'], ARRAY['cotton','polyester'], NULL, 1, '{"line":"ACG"}'::jsonb),
  ('Mini Explorer Set', 'mini-explorer-set', 'Kurtka + spodnie softshell dla dzieci 4-5 lat.', 12900, 25900, 'kids-essentials', 'sets', ARRAY['kids','set'], 'kids', 'Polarn O. Pyret', '110', 'excellent', 'available', 'https://images.unsplash.com/photo-1466978913421-dad2ebd01d17', ARRAY['https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?1'], ARRAY['sage'], ARRAY['polyamide'], NULL, 1, '{"age":"4-5"}'::jsonb),
  ('Organic Cotton Romper', 'organic-cotton-romper', 'Miękki rampers z certyfikowanej bawełny GOTS.', 4900, 10900, 'kids-essentials', 'rompers', ARRAY['baby'], 'kids', 'Petit Bateau', '86', 'excellent', 'available', 'https://images.unsplash.com/photo-1527631746610-bca00a040d60', ARRAY['https://images.unsplash.com/photo-1527631746610-bca00a040d60?1'], ARRAY['ecru'], ARRAY['cotton'], NULL, 5, '{"gots":true}'::jsonb),
  ('Velvet Opera Dress', 'velvet-opera-dress', 'Długa aksamitna suknia z dekoltem w kształcie serca.', 31900, 78000, 'vintage-luxe', 'dresses', ARRAY['dress','evening'], 'women', 'Valentino', 'M', 'excellent', 'available', 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?dress', ARRAY['https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?dress2'], ARRAY['wine'], ARRAY['velvet'], NULL, 1, '{"era":"80s"}'::jsonb),
  ('Art Deco Beaded Gown', 'art-deco-beaded-gown', 'Ręcznie zdobiona suknia inspirowana art déco, limitowana.', 45900, 129000, 'vintage-luxe', 'dresses', ARRAY['dress','beaded'], 'women', 'Jenny Packham', 'S', 'excellent', 'available', 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?gown', ARRAY['https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?gown2'], ARRAY['champagne'], ARRAY['silk','glass'], NULL, 1, '{"occasion":"gala"}'::jsonb),
  ('Tactile Weekender Bag', 'tactile-weekender-bag', 'Weekender z mieszanki filcu i skóry, format kabinowy.', 24900, 44900, 'bags-accessories', 'bags', ARRAY['bag','travel'], 'unisex', 'Sandqvist', 'one-size', 'excellent', 'available', 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c', ARRAY['https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?1'], ARRAY['graphite'], ARRAY['felt','leather'], NULL, 2, '{"volume_l":35}'::jsonb),
  ('Merino Base Layer', 'merino-base-layer', 'Merino 200 gsm, bezszwowe wykończenia.', 8900, 17900, 'athleisure', 'base-layer', ARRAY['base-layer','merino'], 'men', 'Icebreaker', 'M', 'excellent', 'available', 'https://images.unsplash.com/photo-1506792006437-256b665541e5', ARRAY['https://images.unsplash.com/photo-1506792006437-256b665541e5?1'], ARRAY['charcoal'], ARRAY['merino'], NULL, 3, '{"gsm":200}'::jsonb),
  ('Reclaimed Denim Skirt', 'reclaimed-denim-skirt', 'Asymetryczna spódnica patchwork z recyklingu denimu.', 13900, 28900, 'denim-collection', 'skirts', ARRAY['denim','upcycled'], 'women', 'Re/Done', 'M', 'good', 'available', 'https://images.unsplash.com/photo-1495121605193-b116b5b09cfe?skirt', ARRAY['https://images.unsplash.com/photo-1495121605193-b116b5b09cfe?skirt2'], ARRAY['light-blue'], ARRAY['cotton'], NULL, 1, '{"upcycled":true}'::jsonb),
  ('Harbor Suede Loafers', 'harbor-suede-loafers', 'Loafery z włoskiego zamszu, wkładka memory foam.', 21900, 39900, 'premium-footwear', 'loafers', ARRAY['loafers'], 'men', 'Tod''s', '44', 'excellent', 'available', 'https://images.unsplash.com/photo-1503342250623-70fc4a6ab8aa?loafers', ARRAY['https://images.unsplash.com/photo-1503342250623-70fc4a6ab8aa?loafers2'], ARRAY['taupe'], ARRAY['suede'], NULL, 1, '{"sole":"rubber"}'::jsonb),
  ('Midnight Satin Blazer', 'midnight-satin-blazer', 'Smokingowy żakiet z satynowymi klapami.', 27900, 65000, 'vintage-luxe', 'blazers', ARRAY['blazer','evening'], 'women', 'Yves Saint Laurent', 'M', 'excellent', 'available', 'https://images.unsplash.com/photo-1475180098004-ca77a66827be?blazer', ARRAY['https://images.unsplash.com/photo-1475180098004-ca77a66827be?blazer2'], ARRAY['black'], ARRAY['wool','silk'], NULL, 1, '{"buttons":"silk-covered"}'::jsonb),
  ('Linear Quilted Gilet', 'linear-quilted-gilet', 'Lekka kamizelka wypełniona PrimaLoftem.', 11900, 22900, 'men-outerwear', 'gilets', ARRAY['gilet','layering'], 'men', 'Arc''teryx', 'L', 'excellent', 'available', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d', ARRAY['https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?1'], ARRAY['charcoal'], ARRAY['nylon','primaloft'], NULL, 2, '{"packable":true}'::jsonb)
on conflict (slug) do nothing;
```

Теперь полный текст миграций и сидов доступен прямо здесь — вставьте блоки в Supabase SQL Editor, чтобы мгновенно развернуть всю схему.