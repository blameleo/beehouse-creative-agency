import { cn } from "@/lib/utils";

import { Surface } from "./surface";

interface StatCardProps {
  label: string;
  value: string;
  detail?: string;
  className?: string;
}

export function StatCard({ label, value, detail, className }: StatCardProps) {
  return (
    <Surface variant="subtle" padding="md" className={cn("space-y-2", className)}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
      <p className="text-3xl font-semibold tracking-tight text-foreground">{value}</p>
      {detail ? <p className="text-sm text-muted-foreground">{detail}</p> : null}
    </Surface>
  );
}
