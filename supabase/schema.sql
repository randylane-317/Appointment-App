-- ============================================================
-- BookIt — Full Database Schema with RLS Policies
-- Run this in the Supabase SQL Editor
-- ============================================================

-- Enable required extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";    -- for fuzzy search
create extension if not exists "btree_gist"; -- for exclusion constraints on uuid + tstzrange

-- ============================================================
-- ENUMS
-- ============================================================
create type user_role as enum ('client', 'business_owner');
create type business_category as enum ('salon', 'barbershop', 'tattoo', 'spa', 'nail_salon', 'other');
create type booking_status as enum ('pending', 'confirmed', 'cancelled', 'completed', 'no_show');
create type payment_status as enum ('pending', 'paid', 'refunded', 'failed');

-- ============================================================
-- USERS (extends Supabase auth.users)
-- ============================================================
create table public.users (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  full_name text,
  avatar_url text,
  phone text,
  role user_role not null default 'client',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- BUSINESSES
-- ============================================================
create table public.businesses (
  id uuid default uuid_generate_v4() primary key,
  owner_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  slug text not null unique,
  description text,
  category business_category not null default 'salon',
  address text,
  city text,
  state text,
  zip text,
  phone text,
  email text,
  website text,
  instagram text,
  facebook text,
  cover_image_url text,
  logo_url text,
  is_active boolean not null default true,
  requires_deposit boolean not null default false,
  deposit_percentage integer not null default 20 check (deposit_percentage between 0 and 100),
  average_rating numeric(3,2),
  total_reviews integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index businesses_owner_id_idx on public.businesses(owner_id);
create index businesses_slug_idx on public.businesses(slug);
create index businesses_city_idx on public.businesses(city);
create index businesses_category_idx on public.businesses(category);
create index businesses_name_trgm_idx on public.businesses using gin(name gin_trgm_ops);
create index businesses_city_trgm_idx on public.businesses using gin(city gin_trgm_ops);

-- ============================================================
-- BUSINESS HOURS
-- ============================================================
create table public.business_hours (
  id uuid default uuid_generate_v4() primary key,
  business_id uuid not null references public.businesses(id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 0 and 6),
  open_time time not null default '09:00',
  close_time time not null default '17:00',
  is_closed boolean not null default false,
  unique(business_id, day_of_week)
);

create index business_hours_business_id_idx on public.business_hours(business_id);

-- ============================================================
-- BUSINESS PHOTOS
-- ============================================================
create table public.business_photos (
  id uuid default uuid_generate_v4() primary key,
  business_id uuid not null references public.businesses(id) on delete cascade,
  url text not null,
  caption text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index business_photos_business_id_idx on public.business_photos(business_id);

-- ============================================================
-- SERVICES
-- ============================================================
create table public.services (
  id uuid default uuid_generate_v4() primary key,
  business_id uuid not null references public.businesses(id) on delete cascade,
  name text not null,
  description text,
  price integer not null check (price >= 0), -- in cents
  duration integer not null check (duration > 0), -- in minutes
  category text,
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index services_business_id_idx on public.services(business_id);

-- ============================================================
-- STAFF
-- ============================================================
create table public.staff (
  id uuid default uuid_generate_v4() primary key,
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid references public.users(id) on delete set null,
  name text not null,
  title text,
  bio text,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index staff_business_id_idx on public.staff(business_id);
create index staff_user_id_idx on public.staff(user_id);

-- ============================================================
-- STAFF SERVICES (join table)
-- ============================================================
create table public.staff_services (
  id uuid default uuid_generate_v4() primary key,
  staff_id uuid not null references public.staff(id) on delete cascade,
  service_id uuid not null references public.services(id) on delete cascade,
  unique(staff_id, service_id)
);

create index staff_services_staff_id_idx on public.staff_services(staff_id);
create index staff_services_service_id_idx on public.staff_services(service_id);

-- ============================================================
-- WORKING HOURS (per staff member)
-- ============================================================
create table public.working_hours (
  id uuid default uuid_generate_v4() primary key,
  staff_id uuid not null references public.staff(id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 0 and 6),
  start_time time not null default '09:00',
  end_time time not null default '17:00',
  is_day_off boolean not null default false,
  unique(staff_id, day_of_week)
);

create index working_hours_staff_id_idx on public.working_hours(staff_id);

-- ============================================================
-- TIME OFF (per staff member)
-- ============================================================
create table public.time_off (
  id uuid default uuid_generate_v4() primary key,
  staff_id uuid not null references public.staff(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  reason text,
  created_at timestamptz not null default now()
);

create index time_off_staff_id_idx on public.time_off(staff_id);

-- ============================================================
-- BOOKINGS
-- ============================================================
create table public.bookings (
  id uuid default uuid_generate_v4() primary key,
  business_id uuid not null references public.businesses(id) on delete restrict,
  client_id uuid not null references public.users(id) on delete restrict,
  staff_id uuid not null references public.staff(id) on delete restrict,
  service_id uuid not null references public.services(id) on delete restrict,
  start_time timestamptz not null,
  end_time timestamptz not null,
  status booking_status not null default 'pending',
  notes text,
  client_name text not null,
  client_email text not null,
  client_phone text,
  price integer not null check (price >= 0), -- in cents
  deposit_amount integer not null default 0 check (deposit_amount >= 0), -- in cents
  cancelled_at timestamptz,
  cancellation_reason text,
  reminder_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint no_overlap exclude using gist (
    staff_id with =,
    tstzrange(start_time, end_time, '[)') with &&
  ) where (status not in ('cancelled', 'no_show'))
);

create index bookings_business_id_idx on public.bookings(business_id);
create index bookings_client_id_idx on public.bookings(client_id);
create index bookings_staff_id_idx on public.bookings(staff_id);
create index bookings_start_time_idx on public.bookings(start_time);
create index bookings_status_idx on public.bookings(status);

-- ============================================================
-- PAYMENTS
-- ============================================================
create table public.payments (
  id uuid default uuid_generate_v4() primary key,
  booking_id uuid not null references public.bookings(id) on delete cascade,
  stripe_payment_intent_id text unique,
  stripe_checkout_session_id text unique,
  amount integer not null check (amount >= 0), -- in cents
  status payment_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index payments_booking_id_idx on public.payments(booking_id);

-- ============================================================
-- REVIEWS
-- ============================================================
create table public.reviews (
  id uuid default uuid_generate_v4() primary key,
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  business_id uuid not null references public.businesses(id) on delete cascade,
  client_id uuid not null references public.users(id) on delete cascade,
  staff_id uuid references public.staff(id) on delete set null,
  rating smallint not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index reviews_business_id_idx on public.reviews(business_id);
create index reviews_client_id_idx on public.reviews(client_id);
create index reviews_staff_id_idx on public.reviews(staff_id);

-- ============================================================
-- FUNCTIONS
-- ============================================================

-- Auto-update updated_at timestamps
create or replace function handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Auto-create user profile on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, full_name, avatar_url, role)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url',
    coalesce((new.raw_user_meta_data->>'role')::user_role, 'client')
  );
  return new;
end;
$$ language plpgsql security definer;

-- Recalculate business average rating after review changes
create or replace function recalculate_business_rating()
returns trigger as $$
declare
  v_business_id uuid;
begin
  v_business_id := coalesce(new.business_id, old.business_id);
  update public.businesses
  set
    average_rating = (select avg(rating)::numeric(3,2) from public.reviews where business_id = v_business_id),
    total_reviews = (select count(*) from public.reviews where business_id = v_business_id)
  where id = v_business_id;
  return coalesce(new, old);
end;
$$ language plpgsql security definer;

-- ============================================================
-- TRIGGERS
-- ============================================================
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

create trigger users_updated_at before update on public.users
  for each row execute function handle_updated_at();
create trigger businesses_updated_at before update on public.businesses
  for each row execute function handle_updated_at();
create trigger services_updated_at before update on public.services
  for each row execute function handle_updated_at();
create trigger staff_updated_at before update on public.staff
  for each row execute function handle_updated_at();
create trigger bookings_updated_at before update on public.bookings
  for each row execute function handle_updated_at();
create trigger payments_updated_at before update on public.payments
  for each row execute function handle_updated_at();
create trigger reviews_updated_at before update on public.reviews
  for each row execute function handle_updated_at();

create trigger reviews_recalc_rating
  after insert or update or delete on public.reviews
  for each row execute function recalculate_business_rating();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.users enable row level security;
alter table public.businesses enable row level security;
alter table public.business_hours enable row level security;
alter table public.business_photos enable row level security;
alter table public.services enable row level security;
alter table public.staff enable row level security;
alter table public.staff_services enable row level security;
alter table public.working_hours enable row level security;
alter table public.time_off enable row level security;
alter table public.bookings enable row level security;
alter table public.payments enable row level security;
alter table public.reviews enable row level security;

-- USERS policies
create policy "Users can view their own profile" on public.users
  for select using (auth.uid() = id);
create policy "Users can update their own profile" on public.users
  for update using (auth.uid() = id);

-- BUSINESSES policies
create policy "Anyone can view active businesses" on public.businesses
  for select using (is_active = true);
create policy "Business owners can view their own businesses" on public.businesses
  for select using (auth.uid() = owner_id);
create policy "Business owners can insert businesses" on public.businesses
  for insert with check (auth.uid() = owner_id);
create policy "Business owners can update their own businesses" on public.businesses
  for update using (auth.uid() = owner_id);
create policy "Business owners can delete their own businesses" on public.businesses
  for delete using (auth.uid() = owner_id);

-- BUSINESS HOURS policies
create policy "Anyone can view business hours" on public.business_hours
  for select using (true);
create policy "Business owners can manage hours" on public.business_hours
  for all using (
    auth.uid() = (select owner_id from public.businesses where id = business_id)
  );

-- BUSINESS PHOTOS policies
create policy "Anyone can view business photos" on public.business_photos
  for select using (true);
create policy "Business owners can manage photos" on public.business_photos
  for all using (
    auth.uid() = (select owner_id from public.businesses where id = business_id)
  );

-- SERVICES policies
create policy "Anyone can view active services" on public.services
  for select using (is_active = true);
create policy "Business owners can manage services" on public.services
  for all using (
    auth.uid() = (select owner_id from public.businesses where id = business_id)
  );

-- STAFF policies
create policy "Anyone can view active staff" on public.staff
  for select using (is_active = true);
create policy "Business owners can manage staff" on public.staff
  for all using (
    auth.uid() = (select owner_id from public.businesses where id = business_id)
  );

-- STAFF SERVICES policies
create policy "Anyone can view staff services" on public.staff_services
  for select using (true);
create policy "Business owners can manage staff services" on public.staff_services
  for all using (
    auth.uid() = (
      select b.owner_id from public.businesses b
      join public.staff s on s.business_id = b.id
      where s.id = staff_id
    )
  );

-- WORKING HOURS policies
create policy "Anyone can view working hours" on public.working_hours
  for select using (true);
create policy "Business owners can manage working hours" on public.working_hours
  for all using (
    auth.uid() = (
      select b.owner_id from public.businesses b
      join public.staff s on s.business_id = b.id
      where s.id = staff_id
    )
  );

-- TIME OFF policies
create policy "Anyone can view time off" on public.time_off
  for select using (true);
create policy "Business owners can manage time off" on public.time_off
  for all using (
    auth.uid() = (
      select b.owner_id from public.businesses b
      join public.staff s on s.business_id = b.id
      where s.id = staff_id
    )
  );

-- BOOKINGS policies
create policy "Clients can view their own bookings" on public.bookings
  for select using (auth.uid() = client_id);
create policy "Business owners can view bookings for their business" on public.bookings
  for select using (
    auth.uid() = (select owner_id from public.businesses where id = business_id)
  );
create policy "Authenticated users can create bookings" on public.bookings
  for insert with check (auth.uid() = client_id);
create policy "Clients can cancel their own bookings" on public.bookings
  for update using (auth.uid() = client_id)
  with check (status = 'cancelled');
create policy "Business owners can update bookings" on public.bookings
  for update using (
    auth.uid() = (select owner_id from public.businesses where id = business_id)
  );

-- PAYMENTS policies
create policy "Clients can view their own payments" on public.payments
  for select using (
    auth.uid() = (select client_id from public.bookings where id = booking_id)
  );
create policy "Business owners can view payments" on public.payments
  for select using (
    auth.uid() = (
      select b.owner_id from public.businesses b
      join public.bookings bk on bk.business_id = b.id
      where bk.id = booking_id
    )
  );
create policy "System can insert payments" on public.payments
  for insert with check (
    auth.uid() = (select client_id from public.bookings where id = booking_id)
  );

-- REVIEWS policies
create policy "Anyone can view reviews" on public.reviews
  for select using (true);
create policy "Clients can create reviews for completed bookings" on public.reviews
  for insert with check (
    auth.uid() = client_id
    and exists (
      select 1 from public.bookings
      where id = booking_id
      and client_id = auth.uid()
      and status = 'completed'
    )
  );
create policy "Clients can update their own reviews" on public.reviews
  for update using (auth.uid() = client_id);

-- ============================================================
-- STORAGE BUCKETS (run in Supabase dashboard or via API)
-- ============================================================
-- insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true);
-- insert into storage.buckets (id, name, public) values ('business-images', 'business-images', true);
-- insert into storage.buckets (id, name, public) values ('portfolio', 'portfolio', true);
