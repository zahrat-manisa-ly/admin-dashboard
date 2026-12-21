"use client";

import type { LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/i18n/language-provider";
import { cn } from "@/lib/utils";

import type { SettingKey } from "./setting-keys";

export interface SettingRow {
  key: SettingKey;
  title: string;
  description: string;
  icon: LucideIcon;
  enabled: boolean;
}

//--------settings-section----//
export function SettingsSection({
  title,
  description,
  rows,
  pendingKey,
  disabled,
  onToggle,
}: {
  title: string;
  description: string;
  rows: SettingRow[];
  pendingKey: SettingKey | null;
  disabled: boolean;
  onToggle: (key: SettingKey, next: boolean) => void;
}) {
  const { t } = useI18n();

  return (
    <Card className="gap-0 py-0">
      <CardHeader className="border-b pt-(--card-spacing)">
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col p-0">
        {rows.map((row, index) => {
          const Icon = row.icon;
          const switchId = `setting-${row.key}`;
          return (
            <div key={row.key}>
              {index > 0 ? <Separator /> : null}
              <div className="flex items-start gap-3 p-4">
                <span
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-lg",
                    row.enabled ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                  )}
                >
                  <Icon className="size-4" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <label htmlFor={switchId} className="font-medium text-sm">
                      {row.title}
                    </label>
                    <Badge
                      variant="outline"
                      className={cn(
                        "font-normal",
                        row.enabled
                          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : "border-border bg-muted text-muted-foreground",
                      )}
                    >
                      {row.enabled ? t("settings.on") : t("settings.off")}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground text-sm">{row.description}</p>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  {pendingKey === row.key ? <Spinner className="size-4 text-muted-foreground" /> : null}
                  {/* The local Switch moves its thumb with a left-to-right translate, so keep it LTR in Arabic. */}
                  <Switch
                    id={switchId}
                    dir="ltr"
                    checked={row.enabled}
                    disabled={disabled}
                    onCheckedChange={(next) => onToggle(row.key, next)}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
//-------end-settings-section----//
