import type { PlatformSettings } from "@/lib/api/types/settings";

//--------setting-keys----//
export type SettingKey = "tlync" | "cash" | "withdrawal" | "rewards";

export function readSetting(settings: PlatformSettings, key: SettingKey): boolean {
  if (key === "tlync" || key === "cash") return settings.payments[key];
  return settings[key];
}

/** Returns the full settings object with one value changed. The API defaults omitted fields to `true`. */
export function withSetting(settings: PlatformSettings, key: SettingKey, value: boolean): PlatformSettings {
  if (key === "tlync" || key === "cash") {
    return { ...settings, payments: { ...settings.payments, [key]: value } };
  }
  return { ...settings, [key]: value };
}
//-------end-setting-keys----//
