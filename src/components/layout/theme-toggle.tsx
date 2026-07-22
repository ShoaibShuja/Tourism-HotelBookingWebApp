"use client";

import { useSyncExternalStore } from "react";
import { MoonStar, Sun } from "lucide-react";
import {
  THEME_COOKIE_NAME,
  THEME_STORAGE_KEY,
  type ColorTheme,
} from "@/lib/theme/config";

type ThemeToggleLabels = {
  dark: string;
  light: string;
  toggle: string;
};

const THEME_CHANGE_EVENT = "afghan-tourism-theme-change";

function isColorTheme(value: string | null): value is ColorTheme {
  return value === "light" || value === "dark";
}

function currentDocumentTheme(): ColorTheme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function storedTheme(): ColorTheme | null {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return isColorTheme(value) ? value : null;
  } catch {
    return null;
  }
}

function applyTheme(theme: ColorTheme, persist: boolean) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;

  if (persist) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
      const secure = location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `${THEME_COOKIE_NAME}=${theme}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
    } catch {
      // The in-page theme still works when browser storage is unavailable.
    }
  }

  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

function subscribeToTheme(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const handleSystemChange = (event: MediaQueryListEvent) => {
    if (storedTheme()) return;

    applyTheme(event.matches ? "dark" : "light", false);
  };
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== THEME_STORAGE_KEY || !isColorTheme(event.newValue)) return;

    applyTheme(event.newValue, false);
  };

  media.addEventListener("change", handleSystemChange);
  window.addEventListener("storage", handleStorage);
  window.addEventListener(THEME_CHANGE_EVENT, onStoreChange);

  return () => {
    media.removeEventListener("change", handleSystemChange);
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(THEME_CHANGE_EVENT, onStoreChange);
  };
}

export function ThemeToggle({
  labels,
  showLabel = false,
}: {
  labels: ThemeToggleLabels;
  showLabel?: boolean;
}) {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    currentDocumentTheme,
    () => "light" as const,
  );
  const isDark = theme === "dark";
  const actionLabel = isDark ? labels.light : labels.dark;

  return (
    <button
      aria-label={actionLabel}
      aria-pressed={isDark}
      className={`theme-toggle ${showLabel ? "theme-toggle-labeled" : ""}`}
      onClick={() => {
        const nextTheme = currentDocumentTheme() === "dark" ? "light" : "dark";
        applyTheme(nextTheme, true);
      }}
      title={actionLabel}
      type="button"
    >
      <span aria-hidden="true" className="theme-toggle-track">
        <Sun className="theme-toggle-sun size-4" />
        <MoonStar className="theme-toggle-moon size-4" />
        <span className="theme-toggle-thumb" />
      </span>
      {showLabel ? <span className="text-sm font-semibold">{actionLabel}</span> : null}
    </button>
  );
}
