import { redirect } from "next/navigation";

import LoginForm from "@/components/LoginForm";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const user = await getStore().getUser();
  if (user) redirect("/repairs");

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,#dbeafe_0%,transparent_70%)]" />
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-10">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-600 text-lg font-bold text-white shadow-sm">
            修
          </span>
          <div>
            <p className="text-lg font-semibold tracking-tight text-slate-900">
              智能报修小助手
            </p>
            <p className="text-xs text-slate-500">
              提交报修 · 同组共享 · AI 排查建议
            </p>
          </div>
        </div>

        <LoginForm />

        <p className="mt-6 text-center text-xs leading-5 text-slate-400">
          课程练习环境，请使用测试账号与测试数据。
          <br />
          账号密码与真实个人资料不要写进代码、截图或报告。
        </p>
      </div>
    </main>
  );
}
