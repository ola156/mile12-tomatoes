-- 1. Settings (always exactly one row)
create table if not exists settings (
  id integer primary key default 1 check (id = 1),
  price_per_crate integer not null check (price_per_crate > 0),
  in_stock boolean not null default true,
  updated_at timestamptz not null default now()
);

insert into settings (id, price_per_crate, in_stock)
values (1, 30000, true)
on conflict (id) do nothing;

-- 2. Price history
create table if not exists price_history (
  id serial primary key,
  price integer not null check (price > 0),
  changed_at timestamptz not null default now()
);

insert into price_history (price) values (30000);

-- 3. Orders (codes look like TM-1001, TM-1002, ...)
create sequence if not exists order_seq start 1001;

create table if not exists orders (
  id serial primary key,
  code text not null unique,
  name text not null,
  phone text not null,
  address text not null,
  crates integer not null check (crates > 0),
  unit_price integer not null check (unit_price > 0),
  total integer not null check (total > 0),
  delivery_date date not null,
  notes text,
  status text not null default 'new'
    check (status in ('new', 'confirmed', 'delivered', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on orders (created_at desc);
create index if not exists orders_status_idx on orders (status);

-- 4. Rate limiting (used for the order form and admin login)
create table if not exists rate_limits (
  id bigserial primary key,
  scope text not null,
  key text not null,
  created_at timestamptz not null default now()
);

create index if not exists rate_limits_lookup_idx
  on rate_limits (scope, key, created_at desc);
