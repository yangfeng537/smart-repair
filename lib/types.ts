export const REPAIR_STATUSES = ["待处理", "处理中", "已完成"] as const;
export type RepairStatus = (typeof REPAIR_STATUSES)[number];

export const FILTER_OPTIONS = ["全部", ...REPAIR_STATUSES] as const;
export type FilterOption = (typeof FILTER_OPTIONS)[number];

export const DEVICE_OPTIONS = [
  "打印机",
  "电脑",
  "投影仪",
  "网络",
  "空调",
  "门禁",
  "其他",
] as const;

export const AREA_OPTIONS = [
  "一楼办公区",
  "二楼办公区",
  "三楼办公区",
  "会议室",
  "前台",
  "其他",
] as const;

export interface RepairUser {
  id: string;
  email: string;
  displayName: string;
  groupCode: string;
}

export interface Repair {
  id: string;
  code: string;
  studentName: string;
  area: string;
  device: string;
  description: string;
  status: RepairStatus;
  groupCode: string;
  createdAt: string;
  updatedAt: string;
  suggestions: string[] | null;
  suggestionsCreatedAt: string | null;
}

export interface NewRepairInput {
  studentName: string;
  area: string;
  device: string;
  description: string;
}

export interface AuthResult {
  ok: boolean;
  message?: string;
}

export interface SuggestionResult {
  ok: boolean;
  items?: string[];
  message?: string;
  mock?: boolean;
}
