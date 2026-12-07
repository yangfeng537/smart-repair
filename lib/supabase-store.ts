import { makeRepairCode } from "./ids";
import { createSupabaseServerClient } from "./supabase";
import type {
  AuthResult,
  NewRepairInput,
  Repair,
  RepairStatus,
  RepairUser,
} from "./types";

/** 数据库行 → 页面使用的对象 */
function mapRepair(row: Record<string, unknown>): Repair {
  return {
    id: String(row.id),
    code: String(row.code ?? ""),
    studentName: String(row.student_name ?? ""),
    area: String(row.area ?? ""),
    device: String(row.device ?? ""),
    description: String(row.description ?? ""),
    status: row.status as RepairStatus,
    groupCode: String(row.group_code ?? ""),
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
    suggestions: Array.isArray(row.ai_suggestions)
      ? (row.ai_suggestions as string[])
      : null,
    suggestionsCreatedAt: row.ai_suggested_at
      ? String(row.ai_suggested_at)
      : null,
  };
}

async function currentUser(): Promise<RepairUser | null> {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, display_name, group_code")
    .eq("id", user.id)
    .maybeSingle();

  return {
    id: user.id,
    email: String(profile?.email ?? user.email ?? ""),
    displayName: String(
      profile?.display_name ?? user.email?.split("@")[0] ?? "未命名用户"
    ),
    groupCode: String(profile?.group_code ?? ""),
  };
}

export const supabaseStore = {
  async getUser(): Promise<RepairUser | null> {
    try {
      return await currentUser();
    } catch {
      return null;
    }
  },

  async signIn(email: string, password: string): Promise<AuthResult> {
    const supabase = createSupabaseServerClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      const message =
        error.message === "Invalid login credentials"
          ? "账号或密码不正确。"
          : `登录失败：${error.message}`;
      return { ok: false, message };
    }
    return { ok: true };
  },

  async signOut(): Promise<void> {
    const supabase = createSupabaseServerClient();
    await supabase.auth.signOut();
  },

  async listRepairs(): Promise<Repair[]> {
    const user = await currentUser();
    if (!user || !user.groupCode) return [];
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("repairs")
      .select(
        "id, code, student_name, area, device, description, status, group_code, created_at, updated_at, ai_suggestions, ai_suggested_at"
      )
      .eq("group_code", user.groupCode)
      .order("created_at", { ascending: false });
    if (error) {
      console.error("读取报修列表失败", error.message);
      return [];
    }
    return (data ?? []).map((row) => mapRepair(row as Record<string, unknown>));
  },

  async getRepair(id: string): Promise<Repair | null> {
    const user = await currentUser();
    if (!user || !user.groupCode) return null;
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("repairs")
      .select(
        "id, code, student_name, area, device, description, status, group_code, created_at, updated_at, ai_suggestions, ai_suggested_at"
      )
      .eq("id", id)
      .eq("group_code", user.groupCode)
      .maybeSingle();
    if (error || !data) return null;
    return mapRepair(data as Record<string, unknown>);
  },

  async createRepair(input: NewRepairInput): Promise<Repair> {
    const user = await currentUser();
    if (!user) throw new Error("请先登录");
    if (!user.groupCode) throw new Error("当前账号还没有分配小组");

    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("repairs")
      .insert({
        code: makeRepairCode(),
        student_name: input.studentName,
        area: input.area,
        device: input.device,
        description: input.description,
        status: "待处理",
        group_code: user.groupCode,
      })
      .select(
        "id, code, student_name, area, device, description, status, group_code, created_at, updated_at, ai_suggestions, ai_suggested_at"
      )
      .single();

    if (error || !data) {
      throw new Error(`保存报修失败：${error?.message ?? "未知错误"}`);
    }
    return mapRepair(data as Record<string, unknown>);
  },

  async updateStatus(
    id: string,
    status: RepairStatus
  ): Promise<Repair | null> {
    const user = await currentUser();
    if (!user) return null;
    const supabase = createSupabaseServerClient();
    const { data, error } = await supabase
      .from("repairs")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("group_code", user.groupCode)
      .select(
        "id, code, student_name, area, device, description, status, group_code, created_at, updated_at, ai_suggestions, ai_suggested_at"
      )
      .maybeSingle();
    if (error || !data) return null;
    return mapRepair(data as Record<string, unknown>);
  },

  async saveSuggestions(id: string, items: string[]): Promise<void> {
    const user = await currentUser();
    if (!user) throw new Error("请先登录");
    const supabase = createSupabaseServerClient();
    const { error } = await supabase
      .from("repairs")
      .update({
        ai_suggestions: items,
        ai_suggested_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("group_code", user.groupCode);
    if (error) throw new Error(`保存建议失败：${error.message}`);
  },
};
