-- 智能报修小助手 · Supabase 初始化脚本
-- 用法：Supabase 控制台 → SQL Editor → 新建查询 → 整段粘贴执行。
-- 执行前请确认这是本练习的专属项目，不要在生产库上随意执行。

-- 1. 用户资料表：记录昵称与所属小组
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text,
  group_code text not null default 'UNASSIGNED',
  created_at timestamptz not null default now()
);

-- 2. 报修表
create table if not exists public.repairs (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  student_name text not null,
  area text not null,
  device text not null,
  description text not null,
  status text not null default '待处理'
    check (status in ('待处理', '处理中', '已完成')),
  group_code text not null,
  ai_suggestions jsonb,
  ai_suggested_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists repairs_group_created_idx
  on public.repairs (group_code, created_at desc);

-- 3. 新用户注册时自动建档（小组默认 UNASSIGNED，由老师统一分配）
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, group_code)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data ->> 'group_code', 'UNASSIGNED')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4. 开启行级安全（RLS）：未登录不可读写，已登录只看本组
alter table public.profiles enable row level security;
alter table public.repairs enable row level security;

-- 当前登录用户所属小组（security definer 避免策略递归）
create or replace function public.current_group_code()
returns text
language sql
stable
security definer set search_path = public
as $$
  select coalesce(
    (select group_code from public.profiles where id = auth.uid()),
    ''
  );
$$;

-- profiles：只能看自己那一行；不开放改 group_code（防止自行换组）
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using (id = auth.uid());

-- repairs：同组可读
drop policy if exists "repairs_group_select" on public.repairs;
create policy "repairs_group_select" on public.repairs
  for select to authenticated
  using (group_code = public.current_group_code());

-- repairs：只能往自己组写入
drop policy if exists "repairs_group_insert" on public.repairs;
create policy "repairs_group_insert" on public.repairs
  for insert to authenticated
  with check (group_code = public.current_group_code());

-- repairs：只能更新自己组的报修，且不能把 group_code 改走
drop policy if exists "repairs_group_update" on public.repairs;
create policy "repairs_group_update" on public.repairs
  for update to authenticated
  using (group_code = public.current_group_code())
  with check (group_code = public.current_group_code());

-- 5. 把测试账号放进同一组（把邮箱替换成你在 Authentication 里创建的两个测试账号）
--    group_code 建议按班级编号：G1、G2……
-- update public.profiles set group_code = 'G1'
--   where email in ('test-a@example.com', 'test-b@example.com');

-- 6. 自检：用测试账号登录后，查询这两句应只返回本组数据
-- select * from public.profiles where id = auth.uid();
-- select code, status, group_code from public.repairs order by created_at desc;
