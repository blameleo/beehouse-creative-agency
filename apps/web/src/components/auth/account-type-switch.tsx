"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AccountTypeSwitchProps {
  value: "TALENT" | "COMPANY";
  onChange: (value: "TALENT" | "COMPANY") => void;
}

export function AccountTypeSwitch({ value, onChange }: AccountTypeSwitchProps) {
  const options = [
    {
      value: "TALENT" as const,
      label: "Talent",
    },
    {
      value: "COMPANY" as const,
      label: "Company",
    },
  ];

  return (
    <div className="rounded-md border border-border bg-transparent p-1">
      <div className="grid grid-cols-2 gap-1">
        {options.map((option) => {
          const active = value === option.value;

          return (
            <Button
              key={option.value}
              type="button"
              variant={active ? "secondary" : "ghost"}
              onClick={() => onChange(option.value)}
              className={cn(
                "h-10 rounded-sm px-3 py-2 text-left shadow-none",
                active ? "bg-accent text-foreground" : "text-muted-foreground",
              )}
            >
              <span className="text-sm font-medium">{option.label}</span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
