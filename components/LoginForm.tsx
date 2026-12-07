"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";

import { signInAction, type AuthFormState } from "@/app/actions";
import { isDemoMode } from "@/lib/mode";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary w-full">
      {pending ? "登录中…" : "登录"}
    </button>
  );
}

const DEMO_ACCOUNTS = [
  { email: "a@demo.com", label: "A同学", note: "G1 组" },
  { email: "b@demo.com", label: "B同学", note: "G1 组，与 A 共享数据" },
  { email: "c@demo.com", label: "C同学", note: "G2 组，用于越权测试" },
];

export default function LoginForm() {
  const [state, formAction] = useFormState<AuthFormState, FormData>(
    signInAction,
    {}
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div className="card p-6 sm:p-8">
      <h1 className="text-xl font-semibold tracking-tight text-slate-900">
        登录报修系统
      </h1>
      <p className="mt-1.5 text-sm text-slate-500">
        登录后可以提交报修、查看同组报修单并处理状态。
      </p>

      {state?.error ? (
        <p className="mt-5 rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
          {state.error}
        </p>
      ) : null}

      <form action={formAction} className="mt-5 space-y-4">
        <div>
          <label htmlFor="email" className="label">
            邮箱
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
            className="field"
          />
        </div>
        <div>
          <label htmlFor="password" className="label">
            密码
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="输入密码"
            className="field"
          />
        </div>
        <SubmitButton />
      </form>

      {isDemoMode ? (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            演示账号（本地模式）
          </p>
          <ul className="mt-2 space-y-2">
            {DEMO_ACCOUNTS.map((account) => (
              <li
                key={account.email}
                className="flex flex-wrap items-center justify-between gap-2 text-sm"
              >
                <span className="text-slate-700">
                  <span className="font-medium">{account.label}</span>
                  <span className="ml-2 text-slate-500">{account.email}</span>
                  <span className="ml-2 text-xs text-slate-400">
                    {account.note}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEmail(account.email);
                    setPassword("demo1234");
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-600 transition hover:border-brand-300 hover:text-brand-700"
                >
                  填入
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-slate-500">
            密码统一为 demo1234。数据保存在本机，AI 建议为模拟结果。
          </p>
        </div>
      ) : null}
    </div>
  );
}
