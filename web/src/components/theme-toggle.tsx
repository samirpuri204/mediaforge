"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

const emptySubscribe = () => () => {};

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  // True after hydration, false during the server render and first client pass.
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="focus-ring relative grid h-9 w-9 place-items-center rounded-full border border-line bg-surface/50 text-ink transition hover:border-line-strong hover:bg-surface"
    >
      {mounted ? (
        isDark ? (
          <Sun className="h-[17px] w-[17px]" strokeWidth={1.75} />
        ) : (
          <Moon className="h-[17px] w-[17px]" strokeWidth={1.75} />
        )
      ) : (
        <span className="h-[17px] w-[17px]" />
      )}
    </button>
  );
}
