import Link from "next/link";
import { redirect } from "next/navigation";

import SiteHeader from "@/components/SiteHeader";
import StatusBadge from "@/components/StatusBadge";
import { formatDateTime } from "@/lib/format";
import { getStore } from "@/lib/store";
import { FILTER_OPTIONS } from "@/lib/types";
import type { FilterOption } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function RepairsPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const store = getStore();
  const user = await store.getUser();
  if (!user) redirect("/login");

  const all = await store.listRepairs();

  const active: FilterOption = FILTER_OPTIONS.includes(
    searchParams.status as FilterOption
  )
    ? (searchParams.status as FilterOption)
    : "全部";

  const counts: Record<FilterOption, number> = {
    全部: all.length,
    待处理: 0,
    处理中: 0,
    已完成: 0,
  };
  for (const repair of all) {
    counts[repair.status] += 1;
  }

  const visible =
    active === "全部" ? all : all.filter((repair) => repair.status === active);

  return (
    <div className="min-h-screen">
      <SiteHeader user={user} />

      <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              报修列表
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              小组 {user.groupCode || "未分配"} · 共 {all.length} 条报修
              {user.groupCode ? "，同组账号都能看到并处理" : ""}
            </p>
          </div>
          <Link href="/repairs/new" className="btn-primary">
            + 新建报修
          </Link>
        </div>

        {!user.groupCode ? (
          <p className="mt-5 rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm text-amber-800 ring-1 ring-inset ring-amber-200">
            当前账号还没有分配小组（group_code 为空），因此看不到任何报修。请在 Supabase 的
            profiles 表里为该账号设置 group_code。
          </p>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-2">
          {FILTER_OPTIONS.map((option) => {
            const isActive = option === active;
            const href =
              option === "全部"
                ? "/repairs"
                : `/repairs?status=${encodeURIComponent(option)}`;
            return (
              <Link
                key={option}
                href={href}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:text-brand-700"
                }`}
              >
                {option}
                <span
                  className={`rounded-full px-1.5 text-xs ${
                    isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {counts[option]}
                </span>
              </Link>
            );
          })}
        </div>

        {visible.length === 0 ? (
          <div className="card mt-5 px-6 py-14 text-center">
            <p className="text-3xl">🗂️</p>
            <p className="mt-3 text-base font-medium text-slate-800">
              {all.length === 0 ? "还没有任何报修" : `没有「${active}」的报修`}
            </p>
            <p className="mt-1.5 text-sm text-slate-500">
              {all.length === 0
                ? "点击右上角“新建报修”，提交第一条试试。"
                : "切换到“全部”，或者新建一条报修。"}
            </p>
            <Link href="/repairs/new" className="btn-primary mt-5">
              新建报修
            </Link>
          </div>
        ) : (
          <div className="card mt-5 divide-y divide-slate-100 overflow-hidden">
            {visible.map((repair) => (
              <Link
                key={repair.id}
                href={`/repairs/${repair.id}`}
                className="group flex flex-col gap-2 p-4 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:gap-5 sm:px-5"
              >
                <div className="sm:w-40 sm:flex-none">
                  <p className="font-mono text-xs text-slate-500">{repair.code}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {formatDateTime(repair.createdAt)}
                  </p>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-slate-900">
                    <span>{repair.device}</span>
                    <span className="text-slate-300">·</span>
                    <span className="font-normal text-slate-500">{repair.area}</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-xs font-normal text-slate-400">
                      {repair.studentName}
                    </span>
                  </p>
                  <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-600">
                    {repair.description}
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:flex-none">
                  <StatusBadge status={repair.status} />
                  <span className="text-xs text-slate-400 transition group-hover:text-brand-600">
                    查看 →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        <p className="mt-6 text-center text-xs text-slate-400">
          报修编号由系统自动生成 · 状态修改会立即保存
        </p>
      </main>
    </div>
  );
}
