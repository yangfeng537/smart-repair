export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/**
 * 没有配置 Supabase 时自动进入本地演示模式：
 * 数据保存在项目目录的 .data/db.json，两个演示账号共享同一组数据。
 * 这样零配置也能把“登录—提交—共享—状态流转—筛选”完整跑通。
 */
export const isDemoMode = !SUPABASE_URL || !SUPABASE_ANON_KEY;
