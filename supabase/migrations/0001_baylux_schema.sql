-- =====================================================================
-- BAYLUX WATCHES — database schema, security (RLS) and business logic
-- Run once in Supabase: SQL Editor → paste → Run
-- =====================================================================


-- ---------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------
do $$ begin
  create type public.order_status as enum ('new','confirmed','preparing','shipped','delivered','cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.review_status as enum ('pending','approved','rejected');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------
-- Profiles (customers + administrators)
-- role can only be changed from the SQL editor / service role.
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  city text,
  address text,
  preferred_language text not null default 'fr' check (preferred_language in ('fr','en','ar')),
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- Create a profile automatically for every new auth user (always as customer).
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id,
    new.email,
    left(coalesce(new.raw_user_meta_data->>'full_name', ''), 120),
    left(coalesce(new.raw_user_meta_data->>'phone', ''), 30)
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- Catalogue
-- ---------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  gender text not null check (gender in ('men','women')),
  slug text not null,
  name jsonb not null default '{}'::jsonb,          -- {"fr":"","en":"","ar":""}
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  unique (gender, slug)
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name jsonb not null default '{}'::jsonb,
  description jsonb not null default '{}'::jsonb,
  details jsonb not null default '{}'::jsonb,       -- one spec per line, per language
  price numeric(12,2) not null check (price >= 0),
  compare_at_price numeric(12,2) check (compare_at_price is null or compare_at_price >= 0),
  stock int not null default 0 check (stock >= 0),
  gender text not null check (gender in ('men','women')),
  category_id uuid references public.categories(id) on delete set null,
  images text[] not null default '{}',
  colors jsonb not null default '[]'::jsonb,        -- [{"name":{"fr":"","en":"","ar":""},"hex":"#000000"}]
  variations jsonb not null default '[]'::jsonb,    -- [{"fr":"","en":"","ar":""}]
  is_featured boolean not null default false,
  is_best_seller boolean not null default false,
  is_new_arrival boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_gender_idx on public.products (gender, active);
create index if not exists products_category_idx on public.products (category_id);

-- ---------------------------------------------------------------------
-- Orders
-- ---------------------------------------------------------------------
create sequence if not exists public.order_number_seq start 1001;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('BLX-' || nextval('public.order_number_seq')::text),
  public_ref uuid not null unique default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  full_name text not null,
  phone text not null,
  city text not null,
  address text not null,
  notes text,
  language text not null default 'fr',
  status public.order_status not null default 'new',
  subtotal numeric(12,2) not null default 0,
  shipping numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_user_idx on public.orders (user_id, created_at desc);
create index if not exists orders_status_idx on public.orders (status, created_at desc);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_slug text,
  product_image text,
  color text,
  variation text,
  unit_price numeric(12,2) not null,
  quantity int not null check (quantity > 0),
  line_total numeric(12,2) not null
);
create index if not exists order_items_order_idx on public.order_items (order_id);
create index if not exists order_items_product_idx on public.order_items (product_id);

create table if not exists public.order_status_history (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  status public.order_status not null,
  created_at timestamptz not null default now()
);
create index if not exists order_history_order_idx on public.order_status_history (order_id, created_at);

-- ---------------------------------------------------------------------
-- Reviews
-- ---------------------------------------------------------------------
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete set null,
  name text not null check (char_length(name) between 2 and 80),
  rating int not null check (rating between 1 and 5),
  comment text not null check (char_length(comment) between 5 and 2000),
  status public.review_status not null default 'pending',
  created_at timestamptz not null default now()
);
create index if not exists reviews_status_idx on public.reviews (status, created_at desc);

-- ---------------------------------------------------------------------
-- Site settings (single row) & homepage banners
-- ---------------------------------------------------------------------
create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  whatsapp_number text not null default '212600000000',
  contact_email text default 'contact@baylux.ma',
  contact_phone text default '+212 6 00 00 00 00',
  address text default 'Casablanca, Maroc',
  instagram_url text default 'https://instagram.com/',
  facebook_url text default 'https://facebook.com/',
  tiktok_url text default 'https://tiktok.com/',
  logo_url text,
  shipping_fee numeric(12,2) not null default 0 check (shipping_fee >= 0),
  enabled_languages text[] not null default array['fr','ar','en'],
  default_language text not null default 'fr' check (default_language in ('fr','en','ar')),
  updated_at timestamptz not null default now()
);
insert into public.settings (id) values (1) on conflict (id) do nothing;

create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  title jsonb not null default '{}'::jsonb,
  subtitle jsonb not null default '{}'::jsonb,
  link text default '/collections/all',
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Triggers: updated_at, review moderation, order status history & stock
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();
drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders for each row execute function public.touch_updated_at();
drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();
drop trigger if exists settings_touch on public.settings;
create trigger settings_touch before update on public.settings for each row execute function public.touch_updated_at();

-- New reviews from the public are ALWAYS pending until an admin approves them.
create or replace function public.force_pending_review()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    new.status := 'pending';
    new.created_at := now();
  end if;
  new.name := btrim(new.name);
  new.comment := btrim(new.comment);
  return new;
end $$;

drop trigger if exists reviews_force_pending on public.reviews;
create trigger reviews_force_pending before insert on public.reviews for each row execute function public.force_pending_review();

-- Record every status change; give stock back when an order is cancelled.
create or replace function public.on_order_status_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status then
    insert into public.order_status_history (order_id, status) values (new.id, new.status);

    if new.status = 'cancelled' and old.status <> 'cancelled' then
      update public.products p
         set stock = p.stock + oi.qty
        from (select product_id, sum(quantity) as qty from public.order_items
               where order_id = new.id and product_id is not null group by product_id) oi
       where p.id = oi.product_id;
    elsif old.status = 'cancelled' and new.status <> 'cancelled' then
      update public.products p
         set stock = greatest(p.stock - oi.qty, 0)
        from (select product_id, sum(quantity) as qty from public.order_items
               where order_id = new.id and product_id is not null group by product_id) oi
       where p.id = oi.product_id;
    end if;
  end if;
  return new;
end $$;

drop trigger if exists orders_status_change on public.orders;
create trigger orders_status_change after update of status on public.orders
  for each row execute function public.on_order_status_change();

-- ---------------------------------------------------------------------
-- place_order: the ONLY way to create an order.
-- Prices, stock and totals are computed on the server from the database,
-- never trusted from the browser. Works for guests and signed-in customers.
-- p_items: [{"product_id":"uuid","quantity":1,"color_index":0,"variation_index":null}]
-- ---------------------------------------------------------------------
create or replace function public.place_order(p_customer jsonb, p_items jsonb, p_language text default 'fr')
returns table (order_id uuid, order_number text, public_ref uuid)
language plpgsql security definer set search_path = public
as $$
declare
  v_lang text := case when p_language in ('fr','en','ar') then p_language else 'fr' end;
  v_name text := btrim(coalesce(p_customer->>'full_name', ''));
  v_phone text := btrim(coalesce(p_customer->>'phone', ''));
  v_city text := btrim(coalesce(p_customer->>'city', ''));
  v_address text := btrim(coalesce(p_customer->>'address', ''));
  v_notes text := nullif(btrim(coalesce(p_customer->>'notes', '')), '');
  v_order public.orders%rowtype;
  v_item record;
  v_product public.products%rowtype;
  v_subtotal numeric(12,2) := 0;
  v_shipping numeric(12,2);
  v_color text;
  v_variation text;
  v_pname text;
begin
  if char_length(v_name) < 2 or char_length(v_name) > 120 then raise exception 'INVALID_NAME'; end if;
  if v_phone !~ '^\+?[0-9 ]{8,20}$' then raise exception 'INVALID_PHONE'; end if;
  if char_length(v_city) < 2 or char_length(v_city) > 80 then raise exception 'INVALID_CITY'; end if;
  if char_length(v_address) < 5 or char_length(v_address) > 400 then raise exception 'INVALID_ADDRESS'; end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'EMPTY_CART'; end if;
  if jsonb_array_length(p_items) > 30 then raise exception 'TOO_MANY_ITEMS'; end if;

  insert into public.orders (user_id, full_name, phone, city, address, notes, language)
  values (auth.uid(), v_name, v_phone, v_city, v_address, left(v_notes, 1000), v_lang)
  returning * into v_order;

  for v_item in
    select * from jsonb_to_recordset(p_items)
      as x(product_id uuid, quantity int, color_index int, variation_index int)
  loop
    if v_item.quantity is null or v_item.quantity < 1 or v_item.quantity > 20 then
      raise exception 'INVALID_QUANTITY';
    end if;

    select * into v_product from public.products
     where id = v_item.product_id and active = true
     for update;
    if not found then raise exception 'PRODUCT_UNAVAILABLE'; end if;
    if v_product.stock < v_item.quantity then
      raise exception 'OUT_OF_STOCK:%', v_product.slug;
    end if;

    v_color := null; v_variation := null;
    if v_item.color_index is not null and v_item.color_index >= 0
       and v_item.color_index < jsonb_array_length(v_product.colors) then
      v_color := coalesce(v_product.colors->v_item.color_index->'name'->>v_lang,
                          v_product.colors->v_item.color_index->'name'->>'fr');
    end if;
    if v_item.variation_index is not null and v_item.variation_index >= 0
       and v_item.variation_index < jsonb_array_length(v_product.variations) then
      v_variation := coalesce(v_product.variations->v_item.variation_index->>v_lang,
                              v_product.variations->v_item.variation_index->>'fr');
    end if;
    v_pname := coalesce(nullif(v_product.name->>v_lang, ''), v_product.name->>'fr', v_product.slug);

    update public.products set stock = stock - v_item.quantity where id = v_product.id;

    insert into public.order_items (order_id, product_id, product_name, product_slug, product_image,
                                    color, variation, unit_price, quantity, line_total)
    values (v_order.id, v_product.id, v_pname, v_product.slug, v_product.images[1],
            v_color, v_variation, v_product.price, v_item.quantity, v_product.price * v_item.quantity);

    v_subtotal := v_subtotal + v_product.price * v_item.quantity;
  end loop;

  select coalesce(shipping_fee, 0) into v_shipping from public.settings where id = 1;
  v_shipping := coalesce(v_shipping, 0);

  update public.orders
     set subtotal = v_subtotal, shipping = v_shipping, total = v_subtotal + v_shipping
   where id = v_order.id;

  insert into public.order_status_history (order_id, status) values (v_order.id, 'new');

  -- Remember delivery details on the customer's profile for next time.
  if auth.uid() is not null then
    update public.profiles
       set full_name = coalesce(nullif(full_name, ''), v_name),
           phone = coalesce(nullif(phone, ''), v_phone),
           city = coalesce(nullif(city, ''), v_city),
           address = coalesce(nullif(address, ''), v_address)
     where id = auth.uid();
  end if;

  return query select v_order.id, v_order.order_number, v_order.public_ref;
end $$;

-- Public order confirmation (anyone holding the secret reference from the confirmation link).
create or replace function public.get_order_by_ref(p_ref uuid)
returns jsonb
language sql stable security definer set search_path = public
as $$
  select jsonb_build_object(
    'id', o.id, 'order_number', o.order_number, 'status', o.status,
    'full_name', o.full_name, 'phone', o.phone, 'city', o.city, 'address', o.address,
    'subtotal', o.subtotal, 'shipping', o.shipping, 'total', o.total, 'created_at', o.created_at,
    'items', coalesce((select jsonb_agg(jsonb_build_object(
        'product_name', i.product_name, 'product_slug', i.product_slug, 'product_image', i.product_image,
        'color', i.color, 'variation', i.variation, 'unit_price', i.unit_price,
        'quantity', i.quantity, 'line_total', i.line_total))
      from public.order_items i where i.order_id = o.id), '[]'::jsonb)
  )
  from public.orders o where o.public_ref = p_ref;
$$;

-- Dashboard analytics (administrators only).
create or replace function public.admin_dashboard_stats()
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
declare v jsonb;
begin
  if not public.is_admin() then raise exception 'FORBIDDEN'; end if;
  select jsonb_build_object(
    'total_orders', (select count(*) from orders),
    'total_revenue', (select coalesce(sum(total), 0) from orders where status <> 'cancelled'),
    'delivered_revenue', (select coalesce(sum(total), 0) from orders where status = 'delivered'),
    'pending_orders', (select count(*) from orders where status in ('new','confirmed','preparing','shipped')),
    'new_orders', (select count(*) from orders where status = 'new'),
    'completed_orders', (select count(*) from orders where status = 'delivered'),
    'cancelled_orders', (select count(*) from orders where status = 'cancelled'),
    'product_count', (select count(*) from products),
    'active_product_count', (select count(*) from products where active),
    'low_stock_count', (select count(*) from products where active and stock <= 3),
    'pending_reviews', (select count(*) from reviews where status = 'pending'),
    'best_sellers', coalesce((
      select jsonb_agg(t) from (
        select i.product_id, max(i.product_name) as name, max(i.product_image) as image,
               sum(i.quantity)::int as units, sum(i.line_total) as revenue
          from order_items i join orders o on o.id = i.order_id
         where o.status <> 'cancelled'
         group by i.product_id
         order by sum(i.quantity) desc
         limit 5) t), '[]'::jsonb),
    'revenue_last_30_days', coalesce((
      select jsonb_agg(t order by t.day) from (
        select d::date as day,
               coalesce((select sum(total) from orders o
                          where o.status <> 'cancelled' and o.created_at::date = d::date), 0) as revenue
          from generate_series(current_date - 29, current_date, interval '1 day') d) t), '[]'::jsonb)
  ) into v;
  return v;
end $$;

-- ---------------------------------------------------------------------
-- API privileges (explicit, so the app works even when "auto-expose new
-- tables" is disabled). Row Level Security below decides which ROWS are visible.
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.products, public.reviews, public.settings, public.banners to anon;
grant insert on public.reviews to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke insert, delete on public.profiles from authenticated;

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.reviews enable row level security;
alter table public.settings enable row level security;
alter table public.banners enable row level security;

-- profiles
drop policy if exists "profiles: read own or admin" on public.profiles;
create policy "profiles: read own or admin" on public.profiles for select
  using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());
-- customers may only change these columns (never "role")
revoke update on public.profiles from anon, authenticated;
grant update (full_name, phone, city, address, preferred_language) on public.profiles to authenticated;

-- categories
drop policy if exists "categories: public read" on public.categories;
create policy "categories: public read" on public.categories for select using (true);
drop policy if exists "categories: admin write" on public.categories;
create policy "categories: admin write" on public.categories for all
  using (public.is_admin()) with check (public.is_admin());

-- products
drop policy if exists "products: public read active" on public.products;
create policy "products: public read active" on public.products for select
  using (active or public.is_admin());
drop policy if exists "products: admin write" on public.products;
create policy "products: admin write" on public.products for all
  using (public.is_admin()) with check (public.is_admin());

-- orders (inserted only through place_order)
drop policy if exists "orders: read own or admin" on public.orders;
create policy "orders: read own or admin" on public.orders for select
  using ((user_id is not null and user_id = auth.uid()) or public.is_admin());
drop policy if exists "orders: admin update" on public.orders;
create policy "orders: admin update" on public.orders for update
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "orders: admin delete" on public.orders;
create policy "orders: admin delete" on public.orders for delete using (public.is_admin());

drop policy if exists "order_items: read own or admin" on public.order_items;
create policy "order_items: read own or admin" on public.order_items for select
  using (public.is_admin() or exists (
    select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));

drop policy if exists "order_history: read own or admin" on public.order_status_history;
create policy "order_history: read own or admin" on public.order_status_history for select
  using (public.is_admin() or exists (
    select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));

-- reviews
drop policy if exists "reviews: public read approved" on public.reviews;
create policy "reviews: public read approved" on public.reviews for select
  using (status = 'approved' or public.is_admin());
drop policy if exists "reviews: anyone can submit" on public.reviews;
create policy "reviews: anyone can submit" on public.reviews for insert
  with check (true);  -- status is forced to 'pending' by trigger
drop policy if exists "reviews: admin update" on public.reviews;
create policy "reviews: admin update" on public.reviews for update
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "reviews: admin delete" on public.reviews;
create policy "reviews: admin delete" on public.reviews for delete using (public.is_admin());

-- settings
drop policy if exists "settings: public read" on public.settings;
create policy "settings: public read" on public.settings for select using (true);
drop policy if exists "settings: admin update" on public.settings;
create policy "settings: admin update" on public.settings for update
  using (public.is_admin()) with check (public.is_admin());

-- banners
drop policy if exists "banners: public read active" on public.banners;
create policy "banners: public read active" on public.banners for select
  using (active or public.is_admin());
drop policy if exists "banners: admin write" on public.banners;
create policy "banners: admin write" on public.banners for all
  using (public.is_admin()) with check (public.is_admin());

-- Function permissions
revoke execute on function public.place_order(jsonb, jsonb, text) from public;
grant execute on function public.place_order(jsonb, jsonb, text) to anon, authenticated;
revoke execute on function public.get_order_by_ref(uuid) from public;
grant execute on function public.get_order_by_ref(uuid) to anon, authenticated;
revoke execute on function public.admin_dashboard_stats() from public, anon;
grant execute on function public.admin_dashboard_stats() to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------
-- Storage: public bucket "media" for product images, banners and logo.
-- Everyone can view; only administrators can upload / change / delete.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 8388608, array['image/jpeg','image/png','image/webp','image/avif','image/svg+xml'])
on conflict (id) do update set public = true;

drop policy if exists "media: public read" on storage.objects;
create policy "media: public read" on storage.objects for select using (bucket_id = 'media');
drop policy if exists "media: admin insert" on storage.objects;
create policy "media: admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "media: admin update" on storage.objects;
create policy "media: admin update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin());
drop policy if exists "media: admin delete" on storage.objects;
create policy "media: admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());

-- Trigger functions are never called directly through the API.
alter function public.touch_updated_at() set search_path = public;
revoke execute on function public.touch_updated_at() from public, anon, authenticated;
revoke execute on function public.force_pending_review() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.on_order_status_change() from public, anon, authenticated;
