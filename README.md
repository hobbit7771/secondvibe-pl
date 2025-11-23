## SecondVibe.pl

SecondVibe — мульти-язычный маркетплейс секонд-хенд одежды для Польши и Украины. Проект построен на **Next.js 15 (App Router)**, использует **Supabase** как единую платформу БД/аутентификации/хранилища, и ориентирован на деплой на **Vercel**.

### Стек
- Next.js 15 (App Router, серверные компоненты, metadata API)
- React 18, TypeScript 5 (strict)
- Tailwind CSS 3.4 + shadcn/ui
- Supabase (PostgreSQL + Auth + Storage, регион eu-central-1)
- next-intl для i18n (`pl`, `uk`, `ru`)
- Zustand (корзина), React Hook Form + Zod
- date-fns, Lucide, Sentry SDK

### Требования
- Node.js ≥ 18.18 + pnpm ≥ 8
- Аккаунт Supabase с проектом в регионе Frankfurt
- Аккаунт Vercel (Hobby)

## Быстрый старт
```bash
pnpm install
cp .env.local.example .env.local
# заполните переменные окружения
pnpm dev
```
Приложение откроется на `http://localhost:3000`. Редирект по умолчанию ведёт на `/pl`.

## Переменные окружения
Список доступен в `.env.local.example`.

| Переменная | Назначение |
|------------|-----------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL проекта Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public anon key (frontend) |
| `SUPABASE_SERVICE_ROLE_KEY` | service role key **только на сервере** |
| `NEXT_PUBLIC_SITE_URL` | base URL (используется в метаданных/OG) |
| `SENTRY_DSN` | (опционально) DSN проекта Sentry |
| `RESEND_API_KEY` | (опционально) Email-провайдер |

## Настройка Supabase
Полный русскоязычный гайд с готовыми SQL для схемы, RLS, функций и сидов лежит в `README_SUPABASA.md`. Кратко:

1. Войти и привязать проект в Supabase CLI:
	 ```bash
	 npx supabase login
	 npx supabase link --project-ref <project-ref>
	 ```
2. Запустить `pnpm supabase db reset` (локально) или `pnpm supabase db push --linked` (удалённый проект) — применятся миграции `2024010100000{0,1,2}_*.sql` и `supabase/seed.sql` с демо-данными (админ, 8 категорий, 20 товаров).
3. По необходимости выполнить SQL блоки из раздела 9 в `README_SUPABASA.md` через Supabase SQL Editor.
4. Создать хранилище `product-images` (public) и убедиться, что сервисный ключ имеет доступ (см. `lib/supabase/storage.ts`).
5. Синхронизировать переменные окружения с Vercel (`vercel env pull/push`).

## Скрипты
```bash
pnpm dev          # режим разработки
pnpm build        # production сборка (Next.js + typecheck)
pnpm start        # запуск собранного приложения
pnpm lint         # ESLint (React Compiler warnings включены)
pnpm typecheck    # tsc --noEmit
pnpm supabase:ping # проверка соединения с Supabase (использует .env.local)
pnpm test         # Vitest (unit тесты в папке tests/)
pnpm test:e2e     # (Playwright, будет добавлен)
```

## Архитектура (основное)
- `app/[lang]/*` — публичные страницы (`sklep`, `produkt/[slug]`, и т.д.)
- `app/[lang]/admin/*` — админские представления (dashboard, заказы, продукты, пользователи)
- `app/api/*` — API-роуты (products, orders, etc.)
- `components/*` — UI, layout, cart, checkout, admin
- `lib/*` — константы, утилиты, supabase клиенты, store
- `messages/*.json` — переводы для next-intl
- `types/*` — TS-типы, синхронизированные с Supabase

Полная целевая структура описана в ТЗ и будет дополняться постадийно.

## Работа с i18n
- Файл `i18n.ts` определяет доступные локали и язык по умолчанию (`pl`).
- Middleware гарантирует корректные префиксы URL (`/pl`, `/uk`, `/ru`).
- Тексты находятся в `messages/<lang>.json`, обращение через `useTranslations()`.

## Supabase + безопасность
- RLS включается для всех таблиц (`products`, `orders`, `order_items`, `favorites`, `users`).
- API маршруты используют:
	- `createServerClientInstance()` для пользовательских запросов
	- `createServiceRoleClient()` (service role key) только на сервере для привилегированных операций (например, создание заказов).
- Хранилище изображений — Supabase Storage, загрузка через helper `lib/supabase/storage.ts`.

## Тестирование
- **Unit (Vitest)**: подключён базовый раннер (`pnpm test`) с примером в `tests/utils.test.ts`. Покрывать утилиты, валидации, Zustand store и API-клиенты по мере разработки.
- **E2E (Playwright)**: основные пользовательские потоки (каталог, корзина, checkout, админка) — TODO.
- Цель покрытия: ≥70% общего, 100% для критических сценариев.

## Деплой на Vercel
1. Подключить репозиторий GitHub к Vercel.
2. Настроить переменные окружения через Project Settings → Environment Variables.
3. Убедиться, что Supabase service role добавлена только в Server-side ENV (`Preview` + `Production`).
4. `pnpm build` — команда сборки, `pnpm install` — установка зависимостей.
5. После деплоя проверить карты сайта (`/sitemap.xml`), robots (`/robots.txt`), мониторинг Sentry.

## CI/CD
- Планируемый workflow GitHub Actions (`.github/workflows/ci.yml`):
	1. Установка pnpm + зависимостей
	2. `pnpm lint`
	3. `pnpm typecheck`
	4. `pnpm test`, `pnpm test:e2e`
	5. Artifact сборки (`pnpm build`)
	6. Автодеплой на Vercel при пуше в `main`

## Текущее состояние
- Базовый стек, глобальная архитектура, i18n и ключевые UI-компоненты (layout, products, cart) подключены и локализованы.
- Готовы витринные страницы: главная (`/[lang]`), каталог со снятием фильтров (`/[lang]/sklep`), карточка товара (`/[lang]/produkt/[slug]`), корзина (`/[lang]/koszyk`) и checkout (`/[lang]/kasa`).
- Реализованы API `/api/products`, `/api/orders`, `/api/favorites` (GET/POST/DELETE) и админский `/api/admin/orders` (список заказов с фильтрами) с валидацией и интеграцией с Supabase.
- Supabase миграции 202401*, seed из 20 товаров и отдельный `README_SUPABASA.md` готовы; `pnpm test` (Vitest) выполняется успешно.
- Следующий этап: реализовать пользовательский кабинет/профиль, закончить админку и загрузку (upload/API), добавить CI, E2E тесты и документацию по бизнес-процессам.

## Отчёт об устранении проблем (2025-11-23)
- Исправлено 129 редакторских ошибок TypeScript (модули `next`, `react`, `next-intl`, implicit any и пр.), вызванных тем, что проект устанавливался как часть корневого pnpm-workspace и не имел локального `node_modules`.
- Удалён корневой `pnpm-workspace.yaml`, очищены обоих уровней `node_modules`, выполнен свежий `pnpm install` внутри `secondvibe-pl`, что вернуло корректные зависимости и декларации.
- Обновлён `tsconfig.json`: включён `baseUrl` и добавлены явные path-alias для `next-intl` entrypoints, чтобы редактор корректно резолвил их типы даже без moduleResolution "bundler".
- Проверки: `pnpm typecheck` и `pnpm test` (Vitest) проходят без ошибок; результаты см. в логах команд.


secondvibe-pl/
├── app/
│   ├── [lang]/                      # Internationalized routes
│   │   ├── layout.tsx              # Root layout with providers
│   │   ├── page.tsx                # Homepage with featured products
│   │   ├── sklep/                  # Shop (catalog)
│   │   │   ├── page.tsx            # Products grid with filters
│   │   │   └── loading.tsx
│   │   ├── produkt/
│   │   │   └── [slug]/
│   │   │       ├── page.tsx        # Product detail page
│   │   │       └── opengraph-image.tsx # OG image generation
│   │   ├── koszyk/                 # Cart
│   │   │   └── page.tsx
│   │   ├── kasa/                   # Checkout
│   │   │   └── page.tsx
│   │   ├── sukces/                 # Order success
│   │   │   └── page.tsx
│   │   ├── profil/                 # User profile
│   │   │   ├── page.tsx
│   │   │   ├── zamowienia/         # Orders history
│   │   │   └── ulubione/           # Favorites
│   │   └── o-nas/                  # About, contact, etc.
│   ├── admin/
│   │   ├── layout.tsx              # Admin layout with sidebar
│   │   ├── page.tsx                # Dashboard
│   │   ├── produkty/               # Products CRUD
│   │   │   ├── page.tsx            # List
│   │   │   ├── nowy/               # Create
│   │   │   └── [id]/               # Edit
│   │   ├── zamowienia/             # Orders management
│   │   ├── uzytkownicy/            # Users management (admin only)
│   │   └── ustawienia/             # Settings
│   ├── api/
│   │   ├── products/
│   │   │   └── route.ts            # Products API
│   │   ├── orders/
│   │   │   └── route.ts            # Orders API
│   │   ├── upload/
│   │   │   └── route.ts            # Image upload to Supabase
│   │   └── webhooks/
│   │       └── supabase/
│   │           └── route.ts        # Supabase webhooks
│   ├── sitemap.ts                  # Dynamic sitemap
│   ├── robots.ts                   # Robots.txt
│   └── manifest.ts                 # PWA manifest
├── components/
│   ├── ui/                         # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── drawer.tsx
│   │   ├── select.tsx
│   │   ├── badge.tsx
│   │   └── ... (все shadcn компоненты)
│   ├── layout/
│   │   ├── header.tsx              # Main header with cart
│   │   ├── footer.tsx
│   │   ├── mobile-nav.tsx
│   │   └── category-drawer.tsx     # Category navigation
│   ├── products/
│   │   ├── product-card.tsx        # Product card for grid
│   │   ├── product-filters.tsx     # Sidebar filters
│   │   ├── product-gallery.tsx     # Image gallery with zoom
│   │   ├── product-details.tsx
│   │   └── add-to-cart-button.tsx
│   ├── cart/
│   │   ├── cart-drawer.tsx         # Sliding cart
│   │   ├── cart-item.tsx
│   │   └── cart-summary.tsx
│   ├── checkout/
│   │   ├── checkout-form.tsx
│   │   ├── shipping-method.tsx
│   │   └── payment-method.tsx
│   ├── admin/
│   │   ├── admin-sidebar.tsx
│   │   ├── product-form.tsx        # Complex form with image upload
│   │   ├── image-uploader.tsx      # Drag & drop + Supabase Storage
│   │   ├── order-status-badge.tsx
│   │   └── data-table.tsx          # Reusable table component
│   └── providers/
│       ├── cart-provider.tsx       # Zustand cart provider
│       ├── auth-provider.tsx       # Supabase auth provider
│       └── theme-provider.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts               # Client-side Supabase
│   │   ├── server.ts               # Server-side Supabase
│   │   ├── middleware.ts           # Middleware helper
│   │   └── storage.ts              # Storage upload helpers
│   ├── store/
│   │   └── cart-store.ts           # Zustand cart store
│   ├── utils.ts                    # cn() and other utils
│   ├── validations.ts              # Zod schemas
│   ├── constants.ts                # Categories, sizes, etc.
│   └── api.ts                      # API client functions
├── types/
│   ├── database.types.ts           # Supabase generated types
│   ├── product.types.ts
│   ├── order.types.ts
│   └── user.types.ts
├── messages/                       # i18n translations
│   ├── pl.json
│   ├── uk.json
│   └── ru.json
├── middleware.ts                   # Auth + i18n middleware
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── package.json
├── .env.local.example
└── README.md