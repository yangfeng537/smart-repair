"use client";

import { useState } from "react";

import { requestSuggestionsAction } from "@/app/actions";
import { formatDateTime } from "@/lib/format";

export default function SuggestionPanel({
  repairId,
  initialItems,
  createdAt,
  demoMode,
}: {
  repairId: string;
  initialItems: string[] | null;
  createdAt: string | null;
  demoMode: boolean;
}) {
  const [items, setItems] = useState<string[] | null>(initialItems);
  const [generatedAt, setGeneratedAt] = useState<string | null>(createdAt);
  const [mock, setMock] = useState(demoMode);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function run() {
    if (pending) return;
    setError(null);
    setNote(null);
    setPending(true);
    try {
      const result = await requestSuggestionsAction(repairId);
      if (!result.ok || !result.items?.length) {
        setError(result.message ?? "生成失败，请稍后重试。");
        return;
      }
      setItems(result.items);
      setGeneratedAt(new Date().toISOString());
      setMock(Boolean(result.mock));
      if (result.message) setNote(result.message);
    } catch {
      setError("网络异常，暂时无法获取建议，请稍后重试。");
    } finally {
      setPending(false);
    }
  }

  const hasItems = Boolean(items && items.length > 0);

  return (
    <section>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            AI 排查建议
            {mock ? (
              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 ring-1 ring-inset ring-amber-200">
                模拟结果
              </span>
            ) : null}
          </h2>
          <p className="mt-1 max-w-lg text-xs text-slate-500">
            根据这条报修的设备和故障描述生成三条安全检查建议，并跟随报修一起保存。
          </p>
        </div>
        <button
          type="button"
          onClick={run}
          disabled={pending}
          className={hasItems ? "btn-ghost" : "btn-primary"}
        >
          {pending ? (
            <span className="flex items-center gap-2">
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
              正在生成…
            </span>
          ) : hasItems ? (
            "重新生成建议"
          ) : (
            "获取排查建议"
          )}
        </button>
      </div>

      {pending ? (
        <div className="mt-4 space-y-2">
          {[0, 1, 2].map((index) => (
            <div
              key={index}
              className="h-4 animate-pulse rounded-full bg-slate-100"
              style={{ width: `${88 - index * 12}%` }}
            />
          ))}
          <p className="text-xs text-slate-400">
            正在根据故障描述生成三条建议，请不要重复点击…
          </p>
        </div>
      ) : null}

      {!pending && error ? (
        <p className="mt-4 rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
          {error}
          {hasItems ? "（已保留此前生成的建议）" : null}
        </p>
      ) : null}

      {!pending && hasItems ? (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
          <ol className="space-y-3">
            {items!.map((item, index) => (
              <li key={`${index}-${item}`} className="flex gap-3 text-sm leading-6 text-slate-700">
                <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-brand-600 text-[11px] font-semibold text-white">
                  {index + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
          {generatedAt ? (
            <p className="mt-3 border-t border-slate-200 pt-2.5 text-xs text-slate-400">
              生成时间：{formatDateTime(generatedAt)}
              {mock && demoMode ? " · 演示模式下的模拟建议" : null}
            </p>
          ) : null}
        </div>
      ) : null}

      {!pending && note ? (
        <p className="mt-3 text-xs text-slate-500">{note}</p>
      ) : null}

      <p className="mt-4 rounded-xl border border-dashed border-slate-200 px-3.5 py-2.5 text-xs leading-5 text-slate-500">
        建议仅供参考。请勿带电拆机、拆开外壳或接触内部电路；涉及内部硬件、高压部件或需要专业工具时，请联系专业维修人员。
      </p>
    </section>
  );
}
