import Link from "next/link";

import { EmptyState } from "@/components/system/empty-state";
import { FormSection } from "@/components/system/form-section";
import { PageShell } from "@/components/system/page-shell";
import { SectionHeading } from "@/components/system/section-heading";
import { StatCard } from "@/components/system/stat-card";
import { Surface } from "@/components/system/surface";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

const swatches = [
  { label: "Background", token: "--background" },
  { label: "Panel", token: "--panel" },
  { label: "Panel Subtle", token: "--panel-subtle" },
  { label: "Panel Accent", token: "--panel-accent" },
  { label: "Brand Yellow", token: "--brand-yellow" },
  { label: "Brand Black", token: "--brand-black" },
];

export default function DesignSystemPage() {
  return (
    <PageShell width="wide">
      <SectionHeading
        badge="Design system"
        title="Beehouse system"
        description="Minimal structure. Neutral surfaces. Yellow only where emphasis matters."
        actions={
          <>
            <Button asChild>
              <Link href="/sign-up">View auth</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/">Landing</Link>
            </Button>
          </>
        }
      />

      <section className="grid gap-4 md:grid-cols-3">
        <StatCard label="Voice" value="Minimal" detail="Short copy, calm hierarchy, no decorative clutter." />
        <StatCard label="Palette" value="Neutral" detail="Black structure with restrained yellow emphasis." />
        <StatCard label="Spacing" value="Open" detail="Fewer elements per screen, more breathing room." />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Surface className="space-y-6">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Color</p>
            <h2 className="text-xl font-semibold tracking-tight">Tokens</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {swatches.map((swatch) => (
              <div key={swatch.label} className="space-y-2 rounded-lg border border-border bg-panel-subtle p-3">
                <div
                  className="h-16 rounded-md border border-border"
                  style={{ backgroundColor: `var(${swatch.token})` }}
                />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">{swatch.label}</p>
                  <p className="text-xs text-muted-foreground">{swatch.token}</p>
                </div>
              </div>
            ))}
          </div>
        </Surface>

        <Surface variant="subtle" className="space-y-5">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Principles</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Use white or subtle panels before using accent panels.</li>
              <li>Reserve yellow for status, selection, focus, and compact brand elements.</li>
              <li>Headlines stay short. Supporting text should usually fit in one line or two.</li>
              <li>Pages should feel sparse on purpose, not unfinished.</li>
            </ul>
          </div>
        </Surface>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <FormSection
          title="Controls"
          description="Use the black primary button sparingly. Most secondary actions stay outline or ghost."
        >
          <div className="flex flex-wrap gap-3">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
          </div>
          <Separator />
          <div className="space-y-3">
            <Label htmlFor="design-system-field">Input</Label>
            <Input id="design-system-field" placeholder="Quiet forms, light borders, clear focus state" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
          </div>
        </FormSection>

        <Surface variant="accent" className="space-y-4">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Feedback</p>
            <h2 className="text-xl font-semibold tracking-tight">Alerts</h2>
          </div>
          <Alert variant="default" description="Default alerts should blend into the layout." />
          <Alert variant="success" description="Success is calm, not celebratory." />
          <Alert variant="destructive" description="Errors stand out, but the system stays restrained." />
        </Surface>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_0.8fr]">
        <EmptyState
          title="Empty states stay quiet"
          description="Use one sentence. If there is an action, keep it singular."
          action={<Button variant="outline">Primary action</Button>}
        />

        <Surface className="ds-grid min-h-56">
          <div className="flex h-full flex-col justify-between rounded-lg bg-panel p-6">
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Layout</p>
              <h2 className="text-xl font-semibold tracking-tight">Page structure</h2>
              <p className="text-sm text-muted-foreground">
                Most product pages should be: section heading, stats or filters, primary surface, then one supporting area.
              </p>
            </div>
            <p className="text-xs text-muted-foreground">Avoid stacking multiple loud sections on the same screen.</p>
          </div>
        </Surface>
      </section>
    </PageShell>
  );
}
