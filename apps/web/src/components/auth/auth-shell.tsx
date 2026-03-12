import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Badge } from "@/components/ui/badge";

interface AuthShellProps {
  eyebrow: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}

export function AuthShell({ eyebrow, title, description, children, footer }: AuthShellProps) {
  return (
    <main className="min-h-screen px-4 py-8 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-sm flex-col justify-center">
        <div className="mb-8 flex items-center justify-between">
          <Badge>Beehouse</Badge>
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-foreground/72 transition-colors hover:text-foreground">
            <ArrowLeft className="size-4" />
            Back
          </Link>
        </div>

        <div className="mb-6 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground/68">{eyebrow}</p>
          <h1 className="text-4xl font-semibold leading-none tracking-tight text-foreground">{title}</h1>
          {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
        </div>

        <div className="space-y-3">
          {children}
          <div className="text-center text-sm text-muted-foreground">{footer}</div>
        </div>
      </div>
    </main>
  );
}
