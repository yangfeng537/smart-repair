import type { Repair, SuggestionResult } from "./types";

const AI_API_KEY = process.env.AI_API_KEY ?? "";
const AI_BASE_URL = (process.env.AI_BASE_URL ?? "https://api.openai.com/v1").replace(
  /\/$/,
  ""
);
const AI_MODEL = process.env.AI_MODEL ?? "gpt-4o-mini";

const SYSTEM_PROMPT = `你是办公设备报修的排查助手。根据用户提供的设备类型和故障描述，给出 3 条中文排查建议。
要求：
1. 只输出 3 条，每条一行，以“1. ”“2. ”“3. ”开头，不要输出其他解释。
2. 每条不超过 60 个字，语言通俗，普通人能照着做。
3. 建议必须与设备类型和故障描述相关，不要泛泛而谈。
4. 严禁指导带电拆机、拆开外壳、接触内部电路、短接保护装置等危险操作；涉及内部硬件、高压部件或需要专业工具时，明确提醒联系专业维修。
5. 建议只作参考，不要承诺一定能修好。`;

function truncate(text: string, max = 40): string {
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

/** 未配置 AI 密钥时的模拟建议：只用于开发检查，界面会明确标注“模拟” */
export function mockSuggestions(repair: Repair): string[] {
  return [
    `先检查${repair.device}的电源插头和连接线是否插紧，重新插拔后再试一次。`,
    `记录故障出现的时间和操作步骤，重启${repair.device}，观察现象是否变化。`,
    `若仍未恢复，请不要自行拆开外壳，联系专业维修并说明“${truncate(
      repair.description
    )}”。`,
  ];
}

function parseSuggestions(raw: string): string[] {
  const cleaned = raw
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    const list =
      Array.isArray(parsed) ? parsed : Array.isArray(parsed?.suggestions) ? parsed.suggestions : null;
    if (list) {
      const items = list.map((item: unknown) => String(item).trim()).filter(Boolean);
      if (items.length >= 1) return items.slice(0, 3);
    }
  } catch {
    // 不是 JSON，按行解析
  }

  return cleaned
    .split(/\r?\n/)
    .map((line) =>
      line
        .replace(/^[\s>*\-•]+/, "")
        .replace(/^\d+[.、)）]\s*/, "")
        .trim()
    )
    .filter((line) => line.length >= 4)
    .slice(0, 3);
}

export async function generateSuggestions(
  repair: Repair
): Promise<SuggestionResult> {
  if (!AI_API_KEY) {
    return {
      ok: true,
      items: mockSuggestions(repair),
      mock: true,
      message: "未配置 AI_API_KEY，当前返回模拟建议（仅供参考，不代表真实 AI 结果）。",
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch(`${AI_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${AI_API_KEY}`,
      },
      body: JSON.stringify({
        model: AI_MODEL,
        temperature: 0.3,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: `设备：${repair.device}\n办公区：${repair.area}\n故障描述：${repair.description}\n请给出 3 条相关排查建议。`,
          },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const body = await response.text().catch(() => "");
      console.error("AI 服务返回异常", response.status, body.slice(0, 200));
      return {
        ok: false,
        message: `AI 服务暂时不可用（状态码 ${response.status}），请稍后重试。`,
      };
    }

    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data.choices?.[0]?.message?.content ?? "";
    if (!content.trim()) {
      return { ok: false, message: "AI 返回了空内容，请稍后重试。" };
    }

    const items = parseSuggestions(content);
    if (items.length === 0) {
      return { ok: false, message: "AI 返回内容无法解析，请稍后重试。" };
    }

    return { ok: true, items };
  } catch (error) {
    const aborted = error instanceof Error && error.name === "AbortError";
    console.error("调用 AI 服务失败", error);
    return {
      ok: false,
      message: aborted
        ? "AI 服务响应超时，请稍后重试。"
        : "网络异常，暂时无法获取建议，请稍后重试。",
    };
  } finally {
    clearTimeout(timer);
  }
}
