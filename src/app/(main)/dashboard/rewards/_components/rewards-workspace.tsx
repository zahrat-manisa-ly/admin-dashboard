"use client";

import { useI18n } from "@/i18n/language-provider";

import { RewardRulesPanel } from "./reward-rules-panel";

export function RewardsWorkspace() {
  const { t } = useI18n();

  return (
    <div className="flex flex-col gap-5">
      {/* //--------header----// */}
      <div className="flex flex-col gap-1">
        <h1 className="font-semibold text-2xl tracking-tight">{t("rewards.title")}</h1>
        <p className="text-muted-foreground text-sm">{t("rewards.summary")}</p>
      </div>
      {/* //-------end-header----// */}

      {/* //--------reward-rules----// */}
      <RewardRulesPanel />
      {/* //-------end-reward-rules----// */}
    </div>
  );
}
