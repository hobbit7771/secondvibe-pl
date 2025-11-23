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
