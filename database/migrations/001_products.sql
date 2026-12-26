create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  price numeric(10, 2) not null check (price >= 0),
  compare_at numeric(10, 2),
  color text not null default '',
  sizes text[] not null default '{}',
  stock integer not null default 0 check (stock >= 0),
  badge text not null default '',
  image text not null default '',
  description text not null default ''
);

-- Add sale fields when linking an existing products table
ALTER TABLE public.products
    ADD COLUMN IF NOT EXISTS compare_at DECIMAL(10,2) DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS is_on_sale BOOLEAN NOT NULL DEFAULT FALSE;

alter table public.products
  add column if not exists compare_at numeric(10, 2),
  add column if not exists color text not null default '',
  add column if not exists sizes text[] not null default '{}',
  add column if not exists badge text not null default '',
  add column if not exists image text not null default '';

insert into public.products (
  id, name, category, price, compare_at, color, sizes, stock, badge, image, description
) values
  ('00000000-0000-4000-8000-000000000001', 'The Everyday Linen Shirt', 'Clothing', 58, 72, 'Ivory', array['XS', 'S', 'M', 'L'], 18, 'Bestseller', 'photo-1598554747436-c9293d6a588f', 'A relaxed, breathable linen shirt made for slow mornings and long weekends.'),
  ('00000000-0000-4000-8000-000000000002', 'Soft Structure Blazer', 'Clothing', 128, null, 'Olive', array['S', 'M', 'L', 'XL'], 9, 'New', 'photo-1591047139829-d91aecb6caea', 'Easy tailoring in a beautifully soft, lightweight woven fabric.'),
  ('00000000-0000-4000-8000-000000000003', 'Sculpted Leather Tote', 'Accessories', 96, null, 'Chestnut', array['One size'], 12, '', 'photo-1548036328-c9fa89d128fa', 'An everyday carryall with a clean silhouette and thoughtful details.'),
  ('00000000-0000-4000-8000-000000000004', 'Sunday Knit Tank', 'Clothing', 42, null, 'Oat', array['XS', 'S', 'M', 'L'], 24, '', 'photo-1627225924765-552d49cf47ad', 'A soft cotton-knit layer that feels just right, all year round.'),
  ('00000000-0000-4000-8000-000000000005', 'The Weekend Trouser', 'Clothing', 84, null, 'Sand', array['XS', 'S', 'M', 'L', 'XL'], 15, 'New', 'photo-1483985988355-763728e1935b', 'A softly tailored high-rise trouser with a little room to move.'),
  ('00000000-0000-4000-8000-000000000006', 'Quiet Hours Candle', 'Home', 34, null, 'Sage', array['One size'], 31, '', 'photo-1603006905003-be475563bc59', 'Cedar, fig leaf, and a little quiet. Hand-poured in small batches.'),
  ('00000000-0000-4000-8000-000000000007', 'Everyday Leather Belt', 'Accessories', 48, null, 'Tan', array['S', 'M', 'L'], 20, '', 'photo-1548036328-c9fa89d128fa', 'A considered finishing touch, crafted in supple full-grain leather.'),
  ('00000000-0000-4000-8000-000000000008', 'Sunday Market Basket', 'Accessories', 62, null, 'Natural', array['One size'], 11, 'Limited', 'photo-1591561954557-26941169b49e', 'Woven by hand to carry all the lovely little things.')
on conflict (id) do nothing;

alter table public.products enable row level security;

grant usage on schema public to anon, authenticated;
revoke all privileges on table public.products from anon, authenticated;
grant select on table public.products to anon, authenticated;
grant insert, update, delete on table public.products to authenticated;

drop policy if exists "Public can read products" on public.products;
create policy "Public can read products"
  on public.products
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert products" on public.products;
create policy "Admins can insert products"
  on public.products
  for insert
  to authenticated
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products"
  on public.products
  for update
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
  on public.products
  for delete
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
  on storage.objects
  for select
  to public
  using (bucket_id = 'product-images');

drop policy if exists "Admins can upload product images" on storage.objects;
create policy "Admins can upload product images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'product-images'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admins can update product images" on storage.objects;
create policy "Admins can update product images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'product-images'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    bucket_id = 'product-images'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );
