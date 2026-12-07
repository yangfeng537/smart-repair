import { demoStore } from "./demo-store";
import { isDemoMode } from "./mode";
import { supabaseStore } from "./supabase-store";
import type {
  AuthResult,
  NewRepairInput,
  Repair,
  RepairStatus,
  RepairUser,
} from "./types";

export interface Store {
  getUser(): Promise<RepairUser | null>;
  signIn(email: string, password: string): Promise<AuthResult>;
  signOut(): Promise<void>;
  listRepairs(): Promise<Repair[]>;
  getRepair(id: string): Promise<Repair | null>;
  createRepair(input: NewRepairInput): Promise<Repair>;
  updateStatus(id: string, status: RepairStatus): Promise<Repair | null>;
  saveSuggestions(id: string, items: string[]): Promise<void>;
}

/** 根据环境自动选择存储：配置了 Supabase 用数据库，否则用本地演示存储 */
export function getStore(): Store {
  return isDemoMode ? demoStore : supabaseStore;
}
