-- Condo Money Tracker — Supabase Schema & Migrated Data
-- Run this entire script once in your Supabase SQL Editor.
-- Safe to re-run: tables use IF NOT EXISTS and seed rows use ON CONFLICT DO NOTHING.

create extension if not exists "pgcrypto";

-- 1. To Pay items
create table if not exists public.to_pay_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  amount numeric(12, 2),
  due_date date,
  is_paid boolean not null default false,
  date_paid date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Weekly sheets
create table if not exists public.weeks (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order integer not null default 1,
  created_at timestamptz not null default now()
);

-- 3. Weekly expenses
create table if not exists public.weekly_expenses (
  id uuid primary key default gen_random_uuid(),
  week_id uuid not null references public.weeks(id) on delete cascade,
  name text not null,
  amount numeric(12, 2) not null default 0,
  paid_by text,
  mode_of_payment text,
  expense_date date,
  date_label text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Push notification subscriptions (iOS / iPadOS / Desktop PWA)
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_weekly_expenses_week_id on public.weekly_expenses(week_id);
create index if not exists idx_to_pay_items_status on public.to_pay_items(is_paid, due_date);

-- Table privileges for Supabase publishable (anon) & authenticated roles
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on table public.to_pay_items to anon, authenticated;
grant select, insert, update, delete on table public.weeks to anon, authenticated;
grant select, insert, update, delete on table public.weekly_expenses to anon, authenticated;
grant select, insert, update, delete on table public.push_subscriptions to anon, authenticated;

-- Row Level Security (open to publishable/anon key; app uses shared PIN gate)
alter table public.to_pay_items enable row level security;
alter table public.weeks enable row level security;
alter table public.weekly_expenses enable row level security;
alter table public.push_subscriptions enable row level security;

drop policy if exists "Allow all access to to_pay_items" on public.to_pay_items;
create policy "Allow all access to to_pay_items" on public.to_pay_items
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow all access to weeks" on public.weeks;
create policy "Allow all access to weeks" on public.weeks
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow all access to weekly_expenses" on public.weekly_expenses;
create policy "Allow all access to weekly_expenses" on public.weekly_expenses
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "Allow all access to push_subscriptions" on public.push_subscriptions;
create policy "Allow all access to push_subscriptions" on public.push_subscriptions
  for all to anon, authenticated using (true) with check (true);

-- ============================================================================
-- Migrated Data from Money_Tracker.xlsx
-- ============================================================================

-- To Pay
insert into public.to_pay_items (id, name, amount, due_date, is_paid, date_paid) values
  ('22a96716-01b7-59e2-b01e-70a6a308da7d', 'RENT', NULL, '2027-01-05', false, NULL),
  ('20ae7a58-5f86-5c20-8e7c-b111cd076ccc', 'Water', NULL, '2027-01-10', false, NULL),
  ('9e4c3c28-3b1a-599c-a7aa-b017e3398616', 'Meralco', NULL, '2027-01-10', false, NULL)
on conflict (id) do nothing;

-- Weeks
insert into public.weeks (id, name, sort_order) values
  ('90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'Week 1', 1),
  ('863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'Week 2', 2),
  ('6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Week 3', 3),
  ('02e89ad8-72f8-54bb-a570-e436da65d1a2', 'Week 4', 4)
on conflict (id) do nothing;

-- Weekly Expenses
insert into public.weekly_expenses (id, week_id, name, amount, paid_by, mode_of_payment, expense_date, date_label) values
  ('79a597e0-fa68-510e-900f-612502615bde', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'Rent', 20000.00, 'Adrianne & Orven', 'GCash', '2026-12-01', NULL),
  ('f76719d0-c5c5-5027-8288-83d549af278c', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'Robinsons Appliance', 3262.00, 'Adrianne & Orven', 'Metrobank', '2026-12-05', NULL),
  ('5fa0a8d3-5a48-5218-b3b7-da05f83578ab', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'DIY Things', 1289.00, 'Adrianne & Orven', 'Metrobank', '2026-12-05', NULL),
  ('59f67c30-b588-598b-94c8-bf291e07295a', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'Grocery', 995.51, 'Adrianne', 'Metrobank', '2026-12-05', NULL),
  ('bfdb9dc9-11ed-587d-9405-3a777296a79a', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'DIY', 658.00, 'Adrianne', 'Metrobank', '2026-12-05', NULL),
  ('493ac7dc-d3c7-52ed-9726-4ad5bc092c4d', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'Miniso Perfume', 299.00, 'Adrianne & Orven', 'Metrobank', '2026-12-05', NULL),
  ('dd200b38-0a97-59e2-ba49-ace4a4898bae', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'Grocery', 1132.00, 'Adrianne', 'Metrobank', '2026-12-05', NULL),
  ('25db03a8-1e54-5576-8657-4487d0d9c9b1', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'Japan Home', 440.00, 'Adrianne', 'Metrobank', '2026-12-05', NULL),
  ('4b41b390-6259-5fd2-9bae-69032197667b', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'Diy Broom', 219.00, 'Adrianne', 'Metrobank', '2026-12-05', NULL),
  ('0c051915-d112-51d6-8d6a-0dbc05fdccb9', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'Dinner Landmark', 1475.00, 'Orven', 'GCash', NULL, 'December 7-13'),
  ('956e8fa0-f909-5abb-877a-951b8950f547', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'Water', 300.00, 'Orven', 'GCash', '2026-12-05', NULL),
  ('b126c234-40c8-5e43-b5c4-439270115684', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'Rice', 180.00, 'Orven', 'GCash', '2026-12-05', NULL),
  ('18d38cf2-aa79-5b63-807d-c292e9d7de5e', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'Laundry', 350.00, 'Adrianne', 'GCash', '2026-12-05', NULL),
  ('24fa5f36-c7ba-516c-8f91-2fe9b70d7852', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'Sushi', 150.00, 'Orven', 'GCash', '2026-12-05', NULL),
  ('884ec000-5682-52bb-8171-268291e1393b', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'Mcdo', 600.00, 'Adrianne', 'GCash', '2026-12-05', NULL),
  ('cf39101f-4e46-58e1-a376-364244efa2d2', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'PLDT WIFI', 1500.00, 'Orven', 'BPI', '2026-12-05', NULL),
  ('339eca0a-d087-5943-a86b-3269378595a4', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'Minute Burger', 205.00, 'Adrianne', 'GCash', '2026-12-05', NULL),
  ('b4eee434-016d-55b9-84b6-d562c519ea18', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'BFF Fries', 150.00, 'Adrianne', 'Cash', '2026-12-05', NULL),
  ('e60acd74-65b7-56b0-896b-3c33b97b4d5a', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'Chocolate ni BB Orbs', 452.00, 'Orven', 'Cash', NULL, 'December 7-13'),
  ('64d8294a-6f5b-573c-89b5-72f676e17eae', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'Landmark Grocery', 182.75, 'Adrianne', 'Maribank', '2026-12-13', NULL),
  ('56cd6752-632b-5e2e-9ed9-15d6d1b0d8de', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'Savemore', 128.58, 'Adrianne', 'Maribank', '2026-12-12', NULL),
  ('1fd95afb-201e-53b5-8153-2b6b7c1236b9', '90136f8c-a9ff-5bfc-9bf6-a6899bedd284', 'Hanger Tiktok', 198.74, 'Adrianne', 'Maribank', '2026-12-05', NULL),
  ('90c583fe-ae65-541e-9254-74ff1d4cb44c', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'Mcdo', 300.00, 'Orven', 'GCash', '2026-12-14', NULL),
  ('31b681fa-bc64-5bb6-9365-565693b6d66f', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'Dinner Ulam', 190.00, 'Orven', 'Cash', '2026-12-14', NULL),
  ('18852488-523a-5276-b8c2-9602634bdc44', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'Tubig & Rice', 150.00, 'Orven', 'Cash', '2026-12-14', NULL),
  ('496ea0e9-b529-5531-bfb6-c42b47805a89', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'Lawson', 230.00, 'Adrianne', 'GCash', '2026-12-15', NULL),
  ('595d3dfa-6cea-5c01-873a-4dc1d5c9f74e', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'Minute Burger', 212.00, 'Adrianne', 'GCash', '2026-12-15', NULL),
  ('b2ca8a24-daa3-5d38-a1ad-e9950555dab9', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'Dinner Ian', 85.00, 'Adrianne', 'GCash', '2026-12-16', NULL),
  ('04c9d271-41db-5ee2-8bf7-24bf719c18eb', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'Dinner Orven', 105.00, 'Orven', 'Cash', '2026-12-16', NULL),
  ('ce85a3cc-9048-57af-bb35-4e627864ffdc', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'Minute Burger & Tortillios', 147.00, 'Adrianne', 'GCash', '2026-12-16', NULL),
  ('0cc1430f-df81-525e-95e6-c735b2bc50dc', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'Noodles', 52.00, 'Orven', 'Cash', '2026-12-16', NULL),
  ('6e36997d-bf2c-56f4-9910-6f82a37bafeb', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'Lawson Lunch', 250.00, 'Orven', NULL, '2026-12-17', NULL),
  ('a7540ceb-63cf-5bd5-9de3-c24ce811845d', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'Ribshack', 198.00, 'Orven', NULL, '2026-12-17', NULL),
  ('d6401b9e-532a-5c4f-8565-10bbcc31e62a', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'Dunkin', 110.00, 'Adrianne', 'GCash', '2026-12-17', NULL),
  ('30787910-f448-527c-9bff-3e68626e7b8c', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'Ribshack', 198.00, 'Orven', 'GCash', '2026-12-18', NULL),
  ('6e4cae99-4b72-5992-a23b-78f9f19c4462', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'Dunkin', 55.00, 'Adrianne', 'GCash', '2026-12-18', NULL),
  ('735481db-acaa-5968-9598-e450d6066d99', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'Tubig & Noodles', 176.00, 'Orven', 'Cash', '2026-12-18', NULL),
  ('3ae2bb9e-a653-51c0-b5cd-52f3ef565f2f', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'Jollibee', 220.00, 'Adrianne', 'GCash', '2026-12-19', NULL),
  ('f85f4c93-f707-59bd-b8c3-a1b5ee62e280', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'Mcdo', 290.00, 'Orven', NULL, '2026-12-19', NULL),
  ('9cb6ba7f-3d82-509c-9b5a-89257127b89d', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'Necessities', 630.00, 'Orven', NULL, '2026-12-19', NULL),
  ('f7d2a6ea-ad76-55d6-b2b8-a942d406333d', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'stuffed toy tosRus', 400.00, 'Adrianne', 'GCash', '2026-12-19', NULL),
  ('30a73116-82fd-5624-af99-ac6bf4dacfeb', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'X11', 625.00, 'Adrianne', 'GCash', '2026-12-20', NULL),
  ('a3898e3f-a56c-59ed-b752-b4771cb955ff', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'Grocery', 1060.00, 'Adrianne', 'Maribank', '2026-12-20', NULL),
  ('10b5ad25-4ff0-56fd-b307-a5f84d936af4', '863fc4f4-a470-5bd9-b6b2-d868f2dc2af0', 'Chooks to go', 224.00, NULL, NULL, NULL, NULL),
  ('346c1945-342c-5270-a6a6-3f635e3e7db9', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Bigas', 290.00, 'Orven', 'GCash', '2026-12-21', NULL),
  ('d76ce437-d848-5615-92d1-8555398df935', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Sinigang', 200.00, 'Orven', 'GCash', '2026-12-21', NULL),
  ('8f5e0094-ef1d-5a79-9faf-590afe7f3313', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Water', 100.00, 'Orven', 'Cash', '2026-12-21', NULL),
  ('99a5dd5e-8d1a-5494-a051-cd16ba3f1a84', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Detergent', 50.00, 'Orven', 'Cash', '2026-12-21', NULL),
  ('46d709d6-c343-5cad-b6e2-a950d866e2ee', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Biogesic', 56.00, 'Adrianne', 'GCash', '2026-12-22', NULL),
  ('5e199610-01ba-5231-a66d-86a50de444a5', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Blueberrysoda', 45.00, 'Adrianne', 'GCash', '2026-12-22', NULL),
  ('506ed394-4ffd-52ed-8786-d837c00e9b98', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Shopee', 345.00, 'Adrianne', 'Maribank', '2026-12-22', NULL),
  ('df1208cb-8b96-5e4f-86cd-e3b4ec0f7053', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Samgyup set', 169.00, 'Adrianne', 'GCash', '2026-12-23', NULL),
  ('09816112-1e1f-5dc8-8600-cf0fc0f5ca00', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Dunkin', 80.00, 'Orven', 'GCash', '2026-12-23', NULL),
  ('18ffd54d-ff52-5da5-87a2-343c88db434c', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'chichirya', 35.00, 'Orven', 'Cash', '2026-12-23', NULL),
  ('09b8493b-cc28-531f-8ad7-b9a5d5a4410e', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Jollibee', 1020.00, 'Orven', 'GCash', '2026-12-24', NULL),
  ('418c3232-cab4-5d8e-b55e-554ba2b5d551', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Coke', 90.00, 'Adrianne', 'GCash', '2026-12-24', NULL),
  ('4e1b0451-d4b2-5a59-bc9c-e81d6e8479dd', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Chilis', 920.00, 'Orven', 'GCash', '2026-12-25', NULL),
  ('d8be16c9-a4b8-56df-af4b-5894c06a6ad8', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Colorist', 426.20, 'Adrianne', 'Maribank', '2026-12-25', NULL),
  ('245c9712-4600-5f65-8f39-c7242aaf64e6', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Bench', 306.00, 'Adrianne', 'Maribank', '2026-12-25', NULL),
  ('b4b261df-6010-50fa-9673-b10ab494207f', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Japan Home Center', 118.00, 'Adrianne', 'Maribank', '2026-12-25', NULL),
  ('eb0fcf3f-9f5a-5427-81b0-568efc950418', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'kkv', 141.00, 'Adrianne', 'Maribank', '2026-12-25', NULL),
  ('95e1fe52-6b76-59d4-a921-7fc157cd7a3d', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Pickup', 90.00, 'Adrianne', 'Maribank', '2026-12-26', NULL),
  ('7370ebda-42da-590b-90a7-6ba541dfb360', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Kkv gift kay ate aubz', 705.30, 'Adrianne', 'Maribank', '2026-12-26', NULL),
  ('86a5cd60-a616-5048-b033-a3748fa41139', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'tiktok tissue', 215.00, 'Adrianne', 'Maribank', '2026-12-27', NULL),
  ('e457b428-fa93-5c59-958d-a340b2e0672b', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Colorist', 324.00, 'Adrianne', 'Maribank', '2026-12-27', NULL),
  ('9a88b332-2381-54db-b489-2fe087e3859f', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'tiktok Eye lash Curler', 113.00, 'Adrianne', 'Maribank', '2026-12-27', NULL),
  ('7464b5ed-b701-5387-8f7f-938aad7464d8', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Laundry', 204.00, 'Adrianne', 'GCash', '2026-12-26', NULL),
  ('02f73b3c-92b7-534a-85ad-3dc4222278e4', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Gringo Ambag', 2000.00, 'Orven', 'GCash', '2026-12-26', NULL),
  ('4ea6a0be-c3b2-5d9c-9567-419c00bc8796', '6ab295fb-9c04-5c7e-9b14-5834bc9ab364', 'Grab', 115.00, 'Adrianne', 'Cash', '2026-12-27', NULL),
  ('9535e791-fb57-5637-bb00-2629c5f4f661', '02e89ad8-72f8-54bb-a570-e436da65d1a2', 'Lawson', 103.00, 'Adrianne', 'GCash', '2026-12-28', NULL),
  ('061b2472-580f-5907-a85c-9e2909a6276d', '02e89ad8-72f8-54bb-a570-e436da65d1a2', 'Ribshack', 198.00, 'Adrianne', 'GCash', '2026-12-28', NULL),
  ('c8fb160d-720f-5af6-bc08-ef7751f1cf01', '02e89ad8-72f8-54bb-a570-e436da65d1a2', 'Samgyup set', 169.00, 'Adrianne', 'GCash', '2026-12-29', NULL),
  ('89b40542-1a6b-5bcf-9d8b-8fb5c37822aa', '02e89ad8-72f8-54bb-a570-e436da65d1a2', 'Lawson Coffee', 100.00, 'Adrianne', 'GCash', '2026-12-29', NULL),
  ('3a2dd39b-181f-5cbc-9e1d-b6deadf800f2', '02e89ad8-72f8-54bb-a570-e436da65d1a2', 'Tubig', 50.00, 'Orven', 'Cash', '2026-12-30', NULL)
on conflict (id) do nothing;
