import { Badge } from "@vert-capital/design-system-ui";
import type { Status } from "~/types/api";

const MAP = {
  OK: "bg-emerald-100 text-emerald-700",
  FAILED: "bg-red-100 text-red-700",
  UNKNOWN: "bg-slate-100 text-slate-700"
} as const;

export function StatusBadge({ status }: { status: Status }) {
  return <Badge className={`font-semibold ${MAP[status]}`}>{status}</Badge>;
}
