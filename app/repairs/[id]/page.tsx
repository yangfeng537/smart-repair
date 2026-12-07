import Link from "next/link";
import { redirect } from "next/navigation";

import SiteHeader from "@/components/SiteHeader";
import StatusActions from "@/components/StatusActions";
import StatusBadge from "@/components/StatusBadge";
import SuggestionPanel from "@/components/SuggestionPanel";
import { formatDateTime } from "@/lib/format";
import { isDemoMode } from "@/lib/mode";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function RepairDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const store = getStore();
  const user = await store.getUser();
  if (!user) redirect("/login");

  const repair = await store.getRepair(params.id);

  if (!repair) {
    return (
      <div className="min-h-screen">
        <SiteHeader user={user} />
        <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
          <div className="card px-6 py-14 text-center">
            <p className="text-3xl">🔎</p>
            <h1 className="mt-3 text-lg font-semibold text-slate-900">
              找不到这条报修
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              它可能已经被删除，或者不属于你所在的小组。
            </p>
            <Link href="/repairs" className="btn-ghost mt-5">
              返回报修列表
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <SiteHeader user={user} />

      <main className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
        <Link
          href="/repairs"
          className="inline-flex items-center gap-1 text-sm text-slate-500 transition hover:text-brand-700"
        >
          ← 返回报修列表
        </Link>

        <article className="card mt-4 overflow-hidden">
          <div className="border-b border-slate-100 bg-slate-50/60 px-5 py-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-slate-500">{repair.code}</p>
                <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
                  {repair.device}
                  <span className="mx-1.5 text-slate-300">·</span>
                  <span className="text-base font-normal text-slate-600">
                    {repair.area}
                  </span>
                </h1>
              </div>
              <StatusBadge status={repair.status} />
            </div>
            <p className="mt-2 text-xs text-slate-400">
              {repair.studentName} 提交于 {formatDateTime(repair.createdAt)}
            </p>
          </div>

          <div className="px-5 py-5 sm:px-6">
            <h2 className="text-sm font-semibold text-slate-900">故障描述</h2>
            <p className="mt-2 whitespace-pre-wrap rounded-xl bg-slate-50 px-4 py-3 text-sm leading-7 text-slate-700 ring-1 ring-inset ring-slate-100">
              {repair.description}
            </p>

            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-xs sm:grid-cols-4">
              <div>
                <dt className="text-slate-400">测试姓名</dt>
                <dd className="mt-0.5 text-sm text-slate-700">{repair.studentName}</dd>
              </div>
              <div>
                <dt className="text-slate-400">办公区</dt>
                <dd className="mt-0.5 text-sm text-slate-700">{repair.area}</dd>
              </div>
              <div>
                <dt className="text-slate-400">所属小组</dt>
                <dd className="mt-0.5 text-sm text-slate-700">{repair.groupCode}</dd>
              </div>
              <div>
                <dt className="text-slate-400">最后更新</dt>
                <dd className="mt-0.5 text-sm text-slate-700">
                  {formatDateTime(repair.updatedAt)}
                </dd>
              </div>
            </dl>

            <hr className="my-6 border-slate-100" />

            <StatusActions repairId={repair.id} current={repair.status} />

            <hr className="my-6 border-slate-100" />

            <SuggestionPanel
              repairId={repair.id}
              initialItems={repair.suggestions}
              createdAt={repair.suggestionsCreatedAt}
              demoMode={isDemoMode}
            />
          </div>
        </article>

        <p className="mt-4 text-center text-xs text-slate-400">
          编号 {repair.code} · 修改状态和建议会保存在同一条报修上
        </p>
      </main>
    </div>
  );
}
