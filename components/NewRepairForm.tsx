"use client";

import { useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import Link from "next/link";

import { createRepairAction, type RepairFormState } from "@/app/actions";
import { AREA_OPTIONS, DEVICE_OPTIONS } from "@/lib/types";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary">
      {pending ? "提交中…" : "提交报修"}
    </button>
  );
}

export default function NewRepairForm() {
  const [state, formAction] = useFormState<RepairFormState, FormData>(
    createRepairAction,
    {}
  );
  const [description, setDescription] = useState("");

  return (
    <div className="card p-6 sm:p-8">
      <h1 className="text-xl font-semibold tracking-tight text-slate-900">
        提交新的报修
      </h1>
      <p className="mt-1.5 text-sm text-slate-500">
        提交后会自动显示在报修列表里，同组同学都能看到并处理。
      </p>

      {state?.error ? (
        <p className="mt-5 rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
          {state.error}
        </p>
      ) : null}

      <form action={formAction} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="studentName" className="label">
              测试姓名 <span className="text-rose-500">*</span>
            </label>
            <input
              id="studentName"
              name="studentName"
              type="text"
              required
              maxLength={20}
              placeholder="例如：张三"
              className="field"
            />
            <p className="mt-1 text-xs text-slate-400">
              课程练习使用测试姓名，不要填写真实个人资料。
            </p>
          </div>
          <div>
            <label htmlFor="area" className="label">
              办公区 <span className="text-rose-500">*</span>
            </label>
            <select id="area" name="area" required defaultValue="" className="field">
              <option value="" disabled>
                请选择办公区
              </option>
              {AREA_OPTIONS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="device" className="label">
            设备 <span className="text-rose-500">*</span>
          </label>
          <select id="device" name="device" required defaultValue="" className="field">
            <option value="" disabled>
              请选择设备类型
            </option>
            {DEVICE_OPTIONS.map((device) => (
              <option key={device} value={device}>
                {device}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex items-end justify-between">
            <label htmlFor="description" className="label">
              故障描述 <span className="text-rose-500">*</span>
            </label>
            <span className="mb-1.5 text-xs text-slate-400">
              {description.length}/200
            </span>
          </div>
          <textarea
            id="description"
            name="description"
            required
            rows={4}
            maxLength={200}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="写清现象、出现时间和已经尝试过的操作，例如：发送打印任务后没有反应，面板指示灯一直闪。"
            className="field resize-y"
          />
          <p className="mt-1 text-xs text-slate-400">
            描述越具体，后面的 AI 排查建议越贴近问题。
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <Link href="/repairs" className="text-sm text-slate-500 hover:text-slate-700">
            ← 返回列表
          </Link>
          <SubmitButton />
        </div>
      </form>
    </div>
  );
}
