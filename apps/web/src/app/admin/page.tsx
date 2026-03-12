import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import { PageShell } from "@/components/system/page-shell";
import { SectionHeading } from "@/components/system/section-heading";
import { Surface } from "@/components/system/surface";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function AdminPage() {
  return (
    <PageShell width="narrow">
      <SectionHeading badge="Admin" title="Platform" description="Moderation and audit tools live here." />
      <Surface className="space-y-6">
        <div className="flex size-14 items-center justify-center rounded-full bg-panel-accent">
          <ShieldCheck className="size-7 text-foreground" />
        </div>
        <div className="space-y-2">
          <Badge variant="secondary">Restricted</Badge>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Admin workspace</h2>
          <p className="text-sm text-muted-foreground">
            The auth redirect already routes platform admins here. Add moderation, audit, and support screens on top of this shell.
          </p>
        </div>
        <Button asChild>
          <Link href="/">Back to landing page</Link>
        </Button>
      </Surface>
    </PageShell>
  );
}
