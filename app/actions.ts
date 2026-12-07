"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { generateSuggestions } from "@/lib/ai";
import { getStore } from "@/lib/store";
import { REPAIR_STATUSES } from "@/lib/types";
import type { RepairStatus, SuggestionResult } from "@/lib/types";

export interface AuthFormState {
  error?: string;
}

export interface RepairFormState {
  error?: string;
}

export interface StatusActionResult {
  ok: boolean;
  message?: string;
}

export async function signInAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "请填写邮箱和密码。" };
  }

  const store = getStore();
  const result = await store.signIn(email, password);
  if (!result.ok) {
    return { error: result.message ?? "登录失败，请重试。" };
  }

  redirect("/repairs");
}

export async function signOutAction(): Promise<void> {
  const store = getStore();
  await store.signOut();
  redirect("/login");
}

export async function createRepairAction(
  _prevState: RepairFormState,
  formData: FormData
): Promise<RepairFormState> {
  const studentName = String(formData.get("studentName") ?? "").trim();
  const area = String(formData.get("area") ?? "").trim();
  const device = String(formData.get("device") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!studentName) return { error: "请填写测试姓名。" };
  if (!area) return { error: "请选择办公区。" };
  if (!device) return { error: "请选择设备。" };
  if (description.length < 5) {
    return { error: "请填写不少于 5 个字的故障描述。" };
  }

  const store = getStore();
  let createdId: string;
  try {
    const repair = await store.createRepair({
      studentName,
      area,
      device,
      description,
    });
    createdId = repair.id;
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "保存失败，请重试。",
    };
  }

  revalidatePath("/repairs");
  redirect(`/repairs/${createdId}`);
}

export async function updateStatusAction(
  id: string,
  status: RepairStatus
): Promise<StatusActionResult> {
  if (!REPAIR_STATUSES.includes(status)) {
    return { ok: false, message: "状态值不正确。" };
  }

  const store = getStore();
  const updated = await store.updateStatus(id, status);
  if (!updated) {
    return { ok: false, message: "修改失败：报修不存在或你没有权限操作。" };
  }

  revalidatePath("/repairs");
  revalidatePath(`/repairs/${id}`);
  return { ok: true, message: `已改为「${status}」` };
}

export async function requestSuggestionsAction(
  id: string
): Promise<SuggestionResult> {
  const store = getStore();
  const repair = await store.getRepair(id);
  if (!repair) {
    return { ok: false, message: "报修不存在或你没有权限查看。" };
  }

  const result = await generateSuggestions(repair);
  if (!result.ok || !result.items?.length) {
    return result;
  }

  try {
    await store.saveSuggestions(id, result.items);
  } catch (error) {
    return {
      ok: false,
      message: `建议已生成，但没有保存成功：${
        error instanceof Error ? error.message : "未知错误"
      }。请稍后重试。`,
    };
  }

  revalidatePath(`/repairs/${id}`);
  revalidatePath("/repairs");
  return result;
}
