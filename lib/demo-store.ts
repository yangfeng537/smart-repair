import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

import { cookies } from "next/headers";

import { makeRepairCode } from "./ids";
import type {
  AuthResult,
  NewRepairInput,
  Repair,
  RepairStatus,
  RepairUser,
} from "./types";

/**
 * 本地演示模式的数据层。
 * 没有配置 Supabase 时启用：数据落在 .data/db.json，刷新和重启都还在。
 * 账号密码仅用于演示，绝不是生产可用的认证方案。
 */

interface DemoUser extends RepairUser {
  password: string;
}

interface DemoDb {
  users: DemoUser[];
  repairs: Repair[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const SESSION_COOKIE = "demo_user";

function publicUser(user: DemoUser): RepairUser {
  const { password: _password, ...rest } = user;
  return rest;
}

function seedDb(): DemoDb {
  const now = Date.now();
  const ago = (days: number) => new Date(now - days * 86400000).toISOString();

  return {
    users: [
      {
        id: "u-a",
        email: "a@demo.com",
        password: "demo1234",
        displayName: "A同学",
        groupCode: "G1",
      },
      {
        id: "u-b",
        email: "b@demo.com",
        password: "demo1234",
        displayName: "B同学",
        groupCode: "G1",
      },
      {
        id: "u-c",
        email: "c@demo.com",
        password: "demo1234",
        displayName: "C同学（其他组，用于越权测试）",
        groupCode: "G2",
      },
    ],
    repairs: [
      {
        id: crypto.randomUUID(),
        code: "R-20261126-0001",
        studentName: "A同学",
        area: "一楼办公区",
        device: "打印机",
        description: "发送打印任务后没有反应，面板指示灯一直在闪。",
        status: "待处理",
        groupCode: "G1",
        createdAt: ago(3),
        updatedAt: ago(3),
        suggestions: null,
        suggestionsCreatedAt: null,
      },
      {
        id: crypto.randomUUID(),
        code: "R-20261127-0002",
        studentName: "B同学",
        area: "二楼办公区",
        device: "投影仪",
        description: "投影画面整体偏黄，换了一台笔记本连接后仍然偏色。",
        status: "处理中",
        groupCode: "G1",
        createdAt: ago(2),
        updatedAt: ago(1),
        suggestions: [
          "先检查投影仪的信号线是否松动，重新插拔 HDMI 线后再试。",
          "在投影仪菜单中执行“恢复默认图像设置”，排除色彩模式被误调。",
          "若仍然偏色，可能是灯泡或色轮老化，建议联系专业维修，不要自行拆机。",
        ],
        suggestionsCreatedAt: ago(1),
      },
      {
        id: crypto.randomUUID(),
        code: "R-20261128-0003",
        studentName: "B同学",
        area: "会议室",
        device: "空调",
        description: "开机后只出风不制冷，遥控器设定温度 26 度也没有变化。",
        status: "已完成",
        groupCode: "G1",
        createdAt: ago(1),
        updatedAt: ago(1),
        suggestions: null,
        suggestionsCreatedAt: null,
      },
      {
        id: crypto.randomUUID(),
        code: "R-20261128-0004",
        studentName: "C同学",
        area: "前台",
        device: "门禁",
        description: "刷卡没有任何反应，备用卡也一样。",
        status: "待处理",
        groupCode: "G2",
        createdAt: ago(1),
        updatedAt: ago(1),
        suggestions: null,
        suggestionsCreatedAt: null,
      },
    ],
  };
}

async function readDb(): Promise<DemoDb> {
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as DemoDb;
    if (!Array.isArray(parsed.users) || !Array.isArray(parsed.repairs)) {
      throw new Error("db.json 结构不正确");
    }
    return parsed;
  } catch {
    const seeded = seedDb();
    try {
      await writeDb(seeded);
    } catch {
      // 线上只读环境无法落盘，退回内存种子，页面仍可浏览
    }
    return seeded;
  }
}

async function writeDb(db: DemoDb): Promise<void> {
  if (process.env.VERCEL) {
    throw new Error(
      "演示模式无法在线上写入文件：请在 Vercel 配置 Supabase 环境变量后重新部署。"
    );
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2), "utf8");
}

async function currentUser(db: DemoDb): Promise<RepairUser | null> {
  const id = cookies().get(SESSION_COOKIE)?.value;
  if (!id) return null;
  const found = db.users.find((item) => item.id === id);
  return found ? publicUser(found) : null;
}

async function requireUser(): Promise<RepairUser> {
  const db = await readDb();
  const user = await currentUser(db);
  if (!user) throw new Error("请先登录");
  return user;
}

export const demoStore = {
  async getUser(): Promise<RepairUser | null> {
    const db = await readDb();
    return currentUser(db);
  },

  async signIn(email: string, password: string): Promise<AuthResult> {
    const db = await readDb();
    const user = db.users.find(
      (item) => item.email.toLowerCase() === email.toLowerCase()
    );
    if (!user || user.password !== password) {
      return { ok: false, message: "账号或密码不正确，请查看演示账号提示。" };
    }
    try {
      cookies().set(SESSION_COOKIE, user.id, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    } catch {
      return {
        ok: false,
        message: "登录状态写入失败，请在非无痕窗口中重试。",
      };
    }
    return { ok: true, message: "登录成功" };
  },

  async signOut(): Promise<void> {
    try {
      cookies().delete(SESSION_COOKIE);
    } catch {
      // 忽略：在只读渲染环境中无法删除 Cookie
    }
  },

  async listRepairs(): Promise<Repair[]> {
    const db = await readDb();
    const user = await currentUser(db);
    if (!user) return [];
    return db.repairs
      .filter((item) => item.groupCode === user.groupCode)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async getRepair(id: string): Promise<Repair | null> {
    const db = await readDb();
    const user = await currentUser(db);
    if (!user) return null;
    return (
      db.repairs.find(
        (item) => item.id === id && item.groupCode === user.groupCode
      ) ?? null
    );
  },

  async createRepair(input: NewRepairInput): Promise<Repair> {
    const db = await readDb();
    const user = await requireUser();
    const now = new Date().toISOString();
    const repair: Repair = {
      id: crypto.randomUUID(),
      code: makeRepairCode(),
      studentName: input.studentName,
      area: input.area,
      device: input.device,
      description: input.description,
      status: "待处理",
      groupCode: user.groupCode,
      createdAt: now,
      updatedAt: now,
      suggestions: null,
      suggestionsCreatedAt: null,
    };
    db.repairs.push(repair);
    await writeDb(db);
    return repair;
  },

  async updateStatus(
    id: string,
    status: RepairStatus
  ): Promise<Repair | null> {
    const db = await readDb();
    const user = await currentUser(db);
    if (!user) return null;
    const repair = db.repairs.find(
      (item) => item.id === id && item.groupCode === user.groupCode
    );
    if (!repair) return null;
    repair.status = status;
    repair.updatedAt = new Date().toISOString();
    await writeDb(db);
    return repair;
  },

  async saveSuggestions(id: string, items: string[]): Promise<void> {
    const db = await readDb();
    const user = await currentUser(db);
    if (!user) throw new Error("请先登录");
    const repair = db.repairs.find(
      (item) => item.id === id && item.groupCode === user.groupCode
    );
    if (!repair) throw new Error("没有权限修改这条报修");
    repair.suggestions = items;
    repair.suggestionsCreatedAt = new Date().toISOString();
    await writeDb(db);
  },
};
