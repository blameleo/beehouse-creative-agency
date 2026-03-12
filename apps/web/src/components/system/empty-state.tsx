import { cn } from "@/lib/utils";

import { Surface } from "./surface";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <Surface
      variant="subtle"
      padding="lg"
      className={cn("flex min-h-56 flex-col items-start justify-center gap-4", className)}
    >
      <div className="space-y-1">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">{title}</h2>
        {description ? <p className="max-w-lg text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {action ? <div>{action}</div> : null}
    </Surface>
  );
}
