"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { updateStatusAction } from "@/app/actions";
import { REPAIR_STATUSES } from "@/lib/types";
import type { RepairStatus } from "@/lib/types";

const ACTIVE_STYLES: Record<RepairStatus, string> = {
  待处理: "bg-amber-500 text-white border-amber-500",
  处理中: "bg-brand-600 text-white border-brand-600",
  已完成: "bg-emerald-600 text-white border-emerald-600",
};

export default function StatusActions({
  repairId,
  current,
}: {
  repairId: string;
  current: RepairStatus;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  async function changeStatus(status: RepairStatus) {
    if (pending || status === current) return;
    setFeedback(null);
    setPending(true);
    try {
      const result = await updateStatusAction(repairId, status);
      setFeedback({
        ok: result.ok,
        text: result.message ?? (result.ok ? "状态已更新" : "修改失败"),
      });
      if (result.ok) router.refresh();
    } catch {
      setFeedback({ ok: false, text: "网络异常，修改未完成，请重试。" });
    } finally {
      setPending(false);
    }
  }

  return (
    <section>
      <h2 className="text-sm font-semibold text-slate-900">处理状态</h2>
      <p className="mt-1 text-xs text-slate-500">
        当前状态：{current}。点击其他状态立即保存，刷新后仍然有效。
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {REPAIR_STATUSES.map((status) => {
          const active = status === current;
          return (
            <button
              key={status}
              type="button"
              disabled={pending || active}
              onClick={() => changeStatus(status)}
              className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                active
                  ? ACTIVE_STYLES[status]
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
              } ${pending ? "opacity-60" : ""}`}
            >
              {pending && !active ? status : active ? `${status}（当前）` : status}
            </button>
          );
        })}
      </div>
      {feedback ? (
        <p
          className={`mt-3 text-sm ${
            feedback.ok ? "text-emerald-600" : "text-rose-600"
          }`}
        >
          {feedback.text}
        </p>
      ) : null}
    </section>
  );
}
