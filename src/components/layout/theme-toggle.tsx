"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";

const subscribe = () => () => {};

/** One button that flips between light and dark. `onStage` is for the dark header. */
export function ThemeToggle({ onStage = false }: { onStage?: boolean }) {
  const { resolvedTheme, setTheme } = useTheme();
  // The saved theme is unknown on the server, so show a neutral state until hydrated.
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const dark = hydrated && resolvedTheme === "dark";
  const label = !hydrated
    ? "Toggle color theme"
    : dark
      ? "Switch to light theme"
      : "Switch to dark theme";

  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className={cn(
        "relative grid size-10 place-items-center rounded-full",
        onStage
          ? "bg-stage-foreground/10 text-stage-foreground hover:bg-stage-foreground/20"
          : "bg-muted text-foreground hover:bg-muted/70",
      )}
    >
      <Sun
        aria-hidden="true"
        className={cn(
          "absolute size-5 transition-[opacity,transform] duration-300 motion-reduce:transition-none",
          dark
            ? "scale-100 rotate-0 opacity-100"
            : "scale-50 -rotate-90 opacity-0",
        )}
      />
      <Moon
        aria-hidden="true"
        className={cn(
          "absolute size-5 transition-[opacity,transform] duration-300 motion-reduce:transition-none",
          dark
            ? "scale-50 rotate-90 opacity-0"
            : "scale-100 rotate-0 opacity-100",
        )}
      />
    </button>
  );
}
