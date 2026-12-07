import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./mode";

/**
 * 服务端 Supabase 客户端。
 * 登录状态通过 Cookie 保存，读写仓库时使用当前登录用户的身份（RLS 生效）。
 */
export function createSupabaseServerClient() {
  const cookieStore = cookies();

  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options as never);
          });
        } catch {
          // 在 Server Component 中写入 Cookie 会抛错，交由 Server Action 处理即可
        }
      },
    },
  });
}
