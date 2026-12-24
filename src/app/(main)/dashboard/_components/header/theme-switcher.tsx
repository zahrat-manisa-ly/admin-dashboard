"use client";

import { Moon, Sun } from "lucide-react";
import { useShallow } from "zustand/react/shallow";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/language-provider";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

export function ThemeSwitcher() {
  const { t } = useI18n();
  const { themeMode, setPreference } = usePreferencesStore(
    useShallow((state) => ({
      themeMode: state.values.theme_mode,
      setPreference: state.setPreference,
    })),
  );

  //--------theme-toggle----//
  const isDark = themeMode === "dark";
  const label = isDark ? t("navigation.switchToLight") : t("navigation.switchToDark");

  return (
    <Button
      type="button"
      size="icon"
      aria-label={label}
      title={label}
      onClick={() => setPreference("theme_mode", isDark ? "light" : "dark")}
    >
      {isDark ? <Moon /> : <Sun />}
    </Button>
  );
  //-------end-theme-toggle----//
}
