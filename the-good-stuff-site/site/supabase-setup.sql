-- Run once in Supabase: SQL Editor > New query > paste > Run
create extension if not exists pgcrypto;
create table if not exists products(
  id uuid primary key default gen_random_uuid(),
  name text not null, brand text not null default '', description text,
  price numeric, image_url text,
  in_stock boolean not null default true, visible boolean not null default true,
  created_at timestamptz not null default now());
create table if not exists videos(
  id uuid primary key default gen_random_uuid(),
  slot int not null unique check (slot between 1 and 5),
  title text, video_url text not null, updated_at timestamptz default now());
create table if not exists settings(
  id int primary key check (id = 1),
  fb_page text, ig_user text, address text, hours text);
insert into settings(id, ig_user) values (1, 'thegoodstuff.ceb') on conflict do nothing;

alter table products enable row level security;
alter table videos enable row level security;
alter table settings enable row level security;
create policy "public sees visible products" on products for select to anon using (visible);
create policy "owner manages products" on products for all to authenticated using (true) with check (true);
create policy "public sees videos" on videos for select to anon using (true);
create policy "owner manages videos" on videos for all to authenticated using (true) with check (true);
create policy "public sees settings" on settings for select to anon using (true);
create policy "owner manages settings" on settings for all to authenticated using (true) with check (true);

insert into storage.buckets(id, name, public, file_size_limit)
  values ('media', 'media', true, 52428800) on conflict (id) do nothing;
create policy "media public read" on storage.objects for select to public using (bucket_id = 'media');
create policy "media owner insert" on storage.objects for insert to authenticated with check (bucket_id = 'media');
create policy "media owner update" on storage.objects for update to authenticated using (bucket_id = 'media');
create policy "media owner delete" on storage.objects for delete to authenticated using (bucket_id = 'media');
