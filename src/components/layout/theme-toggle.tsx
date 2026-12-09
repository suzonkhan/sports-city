"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";

const options = [
  { value: "light", label: "Light theme", Icon: Sun },
  { value: "system", label: "Device theme", Icon: Monitor },
  { value: "dark", label: "Dark theme", Icon: Moon },
] as const;

const subscribe = () => () => {};

/** `onStage` is for the dark header. */
export function ThemeToggle({ onStage = false }: { onStage?: boolean }) {
  const { theme, setTheme } = useTheme();
  // The saved theme is unknown on the server, so mark nothing until hydrated.
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return (
    <div
      role="group"
      aria-label="Color theme"
      className={cn(
        "flex gap-1 rounded-full p-1",
        onStage ? "bg-stage-foreground/10" : "bg-muted",
      )}
    >
      {options.map(({ value, label, Icon }) => {
        const selected = hydrated && theme === value;
        return (
          <button
            key={value}
            type="button"
            aria-label={label}
            aria-pressed={selected}
            onClick={() => setTheme(value)}
            className={cn(
              "grid size-8 place-items-center rounded-full",
              selected
                ? "bg-electric text-electric-foreground"
                : onStage
                  ? "text-stage-muted-foreground hover:text-stage-foreground"
                  : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon aria-hidden="true" className="size-4" />
          </button>
        );
      })}
    </div>
  );
}
