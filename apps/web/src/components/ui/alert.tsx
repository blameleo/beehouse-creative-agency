import { AlertCircle, CheckCircle2 } from "lucide-react";

import { cn } from "@/lib/utils";

interface AlertProps {
  variant?: "default" | "destructive" | "success";
  title?: string;
  description: string;
}

function Alert({ variant = "default", title, description }: AlertProps) {
  const Icon = variant === "destructive" ? AlertCircle : variant === "success" ? CheckCircle2 : AlertCircle;

  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-md border px-4 py-3 text-sm",
        variant === "destructive" && "border-destructive/30 bg-white/40 text-destructive",
        variant === "success" && "border-primary bg-primary text-primary-foreground",
        variant === "default" && "border-border bg-secondary text-foreground",
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div className="space-y-1">
        {title ? <p className="font-medium">{title}</p> : null}
        <p className={cn(variant === "destructive" ? "text-destructive/90" : variant === "success" ? "text-primary-foreground/92" : "text-muted-foreground")}>{description}</p>
      </div>
    </div>
  );
}

export { Alert };
