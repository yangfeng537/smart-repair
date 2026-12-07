import { signOutAction } from "@/app/actions";
import { isDemoMode } from "@/lib/mode";
import type { RepairUser } from "@/lib/types";

export default function SiteHeader({ user }: { user: RepairUser }) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <a href="/repairs" className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-base font-bold text-white shadow-sm">
            修
          </span>
          <span className="leading-tight">
            <span className="block text-[15px] font-semibold tracking-tight text-slate-900">
              智能报修小助手
            </span>
            <span className="hidden text-xs text-slate-500 sm:block">
              办公设备报修与排查建议
            </span>
          </span>
        </a>

        <div className="flex items-center gap-2 sm:gap-3">
          {isDemoMode ? (
            <span className="hidden rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200 md:inline-flex">
              演示模式
            </span>
          ) : null}
          <span className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2.5 py-1.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
              {user.displayName.slice(0, 1)}
            </span>
            <span className="leading-tight">
              <span className="block text-xs font-medium text-slate-800">
                {user.displayName}
              </span>
              <span className="block text-[10px] text-slate-500">
                小组 {user.groupCode || "未分配"}
              </span>
            </span>
          </span>
          <form action={signOutAction}>
            <button
              type="submit"
              className="rounded-lg px-2 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
            >
              退出
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
