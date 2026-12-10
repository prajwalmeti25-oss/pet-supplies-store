create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  slug text primary key,
  name text not null unique,
  description text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category_slug text not null references public.categories (slug),
  description text not null default '',
  price numeric(10, 2) not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cart_items (
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table if not exists public.wishlist_items (
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'placed'
    check (status in ('placed', 'processing', 'shipped', 'delivered', 'cancelled')),
  total_amount numeric(10, 2) not null check (total_amount >= 0),
  shipping_name text not null,
  shipping_phone text not null,
  shipping_address text not null,
  shipping_city text not null,
  shipping_postal_code text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  name text not null check (char_length(trim(name)) between 2 and 100),
  email text not null
    check (char_length(trim(email)) between 5 and 254)
    check (trim(email) ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+[.][A-Za-z]{2,}$'),
  subject text not null check (char_length(trim(subject)) between 3 and 120),
  message text not null check (char_length(trim(message)) between 10 and 3000),
  created_at timestamptz not null default now()
);

create index if not exists products_category_active_idx
  on public.products (category_slug, is_active);
create index if not exists orders_user_created_idx
  on public.orders (user_id, created_at desc);
create index if not exists order_items_order_idx
  on public.order_items (order_id);
create index if not exists cart_items_user_idx
  on public.cart_items (user_id);
create index if not exists wishlist_items_user_idx
  on public.wishlist_items (user_id);

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.cart_items enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.contact_messages enable row level security;

drop policy if exists "Profiles are readable by their owner" on public.profiles;
create policy "Profiles are readable by their owner"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

drop policy if exists "Profiles are editable by their owner" on public.profiles;
create policy "Profiles are editable by their owner"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists "Categories are readable" on public.categories;
create policy "Categories are readable"
  on public.categories for select to anon, authenticated
  using (true);

drop policy if exists "Active products are readable" on public.products;
create policy "Active products are readable"
  on public.products for select to anon, authenticated
  using (is_active = true);

drop policy if exists "Users manage their own cart" on public.cart_items;
drop policy if exists "Users read their own cart" on public.cart_items;
create policy "Users read their own cart"
  on public.cart_items for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Users manage their own wishlist" on public.wishlist_items;
create policy "Users manage their own wishlist"
  on public.wishlist_items for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "Users read their own orders" on public.orders;
create policy "Users read their own orders"
  on public.orders for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Users read items from their own orders" on public.order_items;
create policy "Users read items from their own orders"
  on public.order_items for select to authenticated
  using (
    exists (
      select 1
      from public.orders
      where orders.id = order_items.order_id
        and orders.user_id = (select auth.uid())
    )
  );

drop policy if exists "Visitors can submit contact messages" on public.contact_messages;
create policy "Visitors can submit contact messages"
  on public.contact_messages for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));

revoke all on public.profiles, public.categories, public.products,
  public.cart_items, public.wishlist_items, public.orders, public.order_items,
  public.contact_messages from anon, authenticated;

grant select on public.categories, public.products to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.cart_items to authenticated;
grant select, insert, delete on public.wishlist_items to authenticated;
grant select on public.orders, public.order_items to authenticated;
grant insert on public.contact_messages to anon, authenticated;

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

drop trigger if exists create_profile_after_signup on auth.users;
create trigger create_profile_after_signup
  after insert on auth.users
  for each row execute function public.create_profile_for_new_user();

create or replace function public.add_to_cart(
  p_product_id uuid,
  p_quantity integer default 1
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_product public.products%rowtype;
  v_current_quantity integer;
  v_new_quantity integer;
begin
  if v_user_id is null then
    raise exception 'Sign in before adding items to your cart.';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(v_user_id::text, 0));

  if p_quantity is null or p_quantity < 1 then
    raise exception 'Quantity must be at least one.';
  end if;

  select * into v_product
  from public.products
  where id = p_product_id and is_active = true
  for update;

  if not found then
    raise exception 'This product is no longer available.';
  end if;

  select quantity into v_current_quantity
  from public.cart_items
  where user_id = v_user_id and product_id = p_product_id;

  v_new_quantity := coalesce(v_current_quantity, 0) + p_quantity;

  if v_new_quantity > v_product.stock then
    raise exception 'There is not enough stock for that quantity.';
  end if;

  insert into public.cart_items (user_id, product_id, quantity)
  values (v_user_id, p_product_id, v_new_quantity)
  on conflict (user_id, product_id)
  do update set quantity = excluded.quantity, updated_at = now();
end;
$$;

create or replace function public.set_cart_item_quantity(
  p_product_id uuid,
  p_quantity integer
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_product public.products%rowtype;
begin
  if v_user_id is null then
    raise exception 'Sign in before changing your cart.';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(v_user_id::text, 0));

  if p_quantity is null or p_quantity < 0 then
    raise exception 'Quantity cannot be negative.';
  end if;

  select * into v_product
  from public.products
  where id = p_product_id
  for update;

  if not found then
    raise exception 'This product is no longer available.';
  end if;

  if p_quantity = 0 then
    delete from public.cart_items
    where user_id = v_user_id and product_id = p_product_id;
    return;
  end if;

  if not v_product.is_active or p_quantity > v_product.stock then
    raise exception 'Requested quantity is not available.';
  end if;

  update public.cart_items
  set quantity = p_quantity, updated_at = now()
  where user_id = v_user_id and product_id = p_product_id;
end;
$$;

create or replace function public.place_order(
  p_shipping_name text,
  p_shipping_phone text,
  p_shipping_address text,
  p_shipping_city text,
  p_shipping_postal_code text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_line record;
  v_order_id uuid;
  v_total numeric(10, 2) := 0;
  v_item_count integer := 0;
begin
  if v_user_id is null then
    raise exception 'Sign in before placing an order.';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(v_user_id::text, 0));

  if char_length(trim(coalesce(p_shipping_name, ''))) not between 2 and 100
    or char_length(trim(coalesce(p_shipping_phone, ''))) not between 7 and 20
    or trim(p_shipping_phone) !~ '^[0-9+() -]+$'
    or char_length(trim(coalesce(p_shipping_address, ''))) not between 5 and 250
    or char_length(trim(coalesce(p_shipping_city, ''))) not between 2 and 100
    or char_length(trim(coalesce(p_shipping_postal_code, ''))) not between 3 and 12
    or trim(p_shipping_postal_code) !~ '^[A-Za-z0-9 -]+$'
  then
    raise exception 'Please provide valid delivery details.';
  end if;

  for v_line in
    select cart_items.product_id, cart_items.quantity,
      products.name, products.price, products.stock, products.is_active
    from public.cart_items
    join public.products on products.id = cart_items.product_id
    where cart_items.user_id = v_user_id
    order by products.id
    for update of cart_items, products
  loop
    if not v_line.is_active then
      raise exception 'A product in your cart is no longer available.';
    end if;

    if v_line.quantity > v_line.stock then
      raise exception 'A product in your cart does not have enough stock.';
    end if;

    v_total := v_total + (v_line.price * v_line.quantity);
    v_item_count := v_item_count + 1;
  end loop;

  if v_item_count = 0 then
    raise exception 'Your cart is empty.';
  end if;

  insert into public.orders (
    user_id, total_amount, shipping_name, shipping_phone,
    shipping_address, shipping_city, shipping_postal_code
  )
  values (
    v_user_id, v_total, trim(p_shipping_name), trim(p_shipping_phone),
    trim(p_shipping_address), trim(p_shipping_city), trim(p_shipping_postal_code)
  )
  returning id into v_order_id;

  insert into public.order_items (
    order_id, product_id, product_name, unit_price, quantity
  )
  select v_order_id, products.id, products.name, products.price, cart_items.quantity
  from public.cart_items
  join public.products on products.id = cart_items.product_id
  where cart_items.user_id = v_user_id;

  update public.products
  set stock = products.stock - cart_items.quantity,
      updated_at = now()
  from public.cart_items
  where cart_items.user_id = v_user_id
    and products.id = cart_items.product_id;

  delete from public.cart_items
  where user_id = v_user_id;

  return v_order_id;
end;
$$;

revoke all on function public.create_profile_for_new_user() from public, anon, authenticated;
revoke all on function public.add_to_cart(uuid, integer) from public, anon, authenticated;
revoke all on function public.set_cart_item_quantity(uuid, integer) from public, anon, authenticated;
revoke all on function public.place_order(text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.create_profile_for_new_user() to supabase_auth_admin;
grant execute on function public.add_to_cart(uuid, integer) to authenticated;
grant execute on function public.set_cart_item_quantity(uuid, integer) to authenticated;
grant execute on function public.place_order(text, text, text, text, text) to authenticated;

insert into public.categories (slug, name, description) values
  ('dog', 'Dogs', 'Food, play and everyday care for dogs.'),
  ('cat', 'Cats', 'Comfortable essentials for curious cats.'),
  ('bird', 'Birds', 'Useful supplies for feathered companions.'),
  ('fish', 'Fish', 'Simple supplies for healthy aquariums.')
on conflict (slug) do nothing;

insert into public.products (
  slug, name, category_slug, description, price, stock
) values
  ('everyday-chicken-kibble', 'Everyday Chicken Kibble', 'dog',
    'A balanced dry food option for adult dogs.', 799, 25),
  ('rope-tug-toy', 'Rope Tug Toy', 'dog',
    'A sturdy rope toy for supervised play.', 249, 18),
  ('soft-round-cat-bed', 'Soft Round Cat Bed', 'cat',
    'A padded resting spot for indoor cats.', 1199, 8),
  ('gentle-grooming-brush', 'Gentle Grooming Brush', 'cat',
    'A simple brush for regular coat care.', 349, 16),
  ('natural-wood-perch', 'Natural Wood Perch', 'bird',
    'A textured perch for a bird enclosure.', 299, 12),
  ('daily-seed-mix', 'Daily Seed Mix', 'bird',
    'A small-batch seed mix for pet birds.', 199, 4),
  ('tropical-fish-flakes', 'Tropical Fish Flakes', 'fish',
    'A convenient flake food for tropical fish.', 159, 20),
  ('aquarium-care-net', 'Aquarium Care Net', 'fish',
    'A lightweight net for routine tank care.', 129, 10)
on conflict (slug) do nothing;
