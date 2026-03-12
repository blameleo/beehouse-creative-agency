import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="min-h-screen px-4 py-8 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-4xl flex-col justify-center space-y-8">
        <div className="space-y-5">
          <Badge>Beehouse</Badge>
          <h1 className="max-w-2xl text-5xl font-semibold leading-none tracking-tight text-foreground sm:text-6xl">
            Creative hiring.
            <br />
            Straightforward.
          </h1>
          <p className="max-w-md text-sm text-muted-foreground">
            For talent and companies.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/sign-up">
              Get started
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/sign-in">Sign in</Link>
          </Button>
        </div>

        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground/64">Models. Creatives. Companies.</p>
      </div>
    </main>
  );
}
