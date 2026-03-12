import { cn } from "@/lib/utils";

interface PageShellProps {
  children: React.ReactNode;
  className?: string;
  width?: "default" | "wide" | "narrow";
}

const widthClasses = {
  default: "max-w-5xl",
  wide: "max-w-6xl",
  narrow: "max-w-3xl",
} as const;

export function PageShell({ children, className, width = "default" }: PageShellProps) {
  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className={cn("mx-auto space-y-8", widthClasses[width], className)}>{children}</div>
    </main>
  );
}
