import type { RepairStatus } from "@/lib/types";

const STYLES: Record<RepairStatus, string> = {
  待处理: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200",
  处理中: "bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-200",
  已完成: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
};

const DOTS: Record<RepairStatus, string> = {
  待处理: "bg-amber-500",
  处理中: "bg-brand-500",
  已完成: "bg-emerald-500",
};

export default function StatusBadge({ status }: { status: RepairStatus }) {
  return (
    <span className={`badge ${STYLES[status]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${DOTS[status]}`} />
      {status}
    </span>
  );
}
