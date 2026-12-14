import { cn } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  PENDING: "bg-warning/10 text-warning border-warning/20",
  APPROVED: "bg-success/10 text-success border-success/20",
  REJECTED: "bg-destructive/10 text-destructive border-destructive/20",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border", statusStyles[status] || "bg-muted text-muted-foreground")}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}
