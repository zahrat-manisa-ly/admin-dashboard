"use client";

import { useSearchParams } from "next/navigation";

import { CreditCardIcon, GiftIcon, type LucideIcon, ReceiptTextIcon, ScrollTextIcon } from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useI18n } from "@/i18n/language-provider";

import { PlatformSwitches } from "./platform-switches";
import { RewardRulesPanel } from "./reward-rules-panel";
import { ServiceFeesCard } from "./service-fees-card";
import { TermsCard } from "./terms-card";

//--------tabs----//
type SettingsTab = "payments" | "fees" | "terms" | "rewards";

const tabs: ReadonlyArray<{ value: SettingsTab; label: string; icon: LucideIcon }> = [
  { value: "payments", label: "settings.paymentsTitle", icon: CreditCardIcon },
  { value: "fees", label: "settings.feesTitle", icon: ReceiptTextIcon },
  { value: "terms", label: "settings.termsTitle", icon: ScrollTextIcon },
  { value: "rewards", label: "settings.rewardsTitle", icon: GiftIcon },
];
//-------end-tabs----//

export function SettingsWorkspace() {
  const { t, direction } = useI18n();
  const searchParams = useSearchParams();
  const active = tabs.find((tab) => tab.value === searchParams.get("tab"))?.value ?? "payments";

  // The address keeps the open tab, so a reload or a shared link returns to it.
  function openTab(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", value);
    window.history.replaceState(null, "", `?${params.toString()}`);
  }

  return (
    <div className="flex flex-col gap-5">
      {/* //--------header----// */}
      <div className="flex flex-col gap-1">
        <h1 className="font-semibold text-2xl tracking-tight">{t("settings.title")}</h1>
        <p className="text-muted-foreground text-sm">{t("settings.summary")}</p>
      </div>
      {/* //-------end-header----// */}

      <Tabs value={active} onValueChange={openTab} dir={direction} className="gap-5">
        {/* //--------tab-list----// */}
        {/* On a narrow screen the row scrolls sideways. */}
        <div className="overflow-x-auto border-b">
          <TabsList
            variant="line"
            aria-label={t("settings.title")}
            className="min-w-full justify-start gap-2 p-0 group-data-horizontal/tabs:h-11"
          >
            {tabs.map(({ value, label, icon: Icon }) => (
              <TabsTrigger
                key={value}
                value={value}
                className="h-full flex-none px-3 after:bg-primary group-data-horizontal/tabs:after:bottom-0"
              >
                <Icon />
                {t(label)}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {/* //-------end-tab-list----// */}

        {/* //--------tab-panels----// */}
        <TabsContent value="payments" className="min-w-0">
          <PlatformSwitches group="payments" />
        </TabsContent>
        <TabsContent value="fees" className="min-w-0">
          <ServiceFeesCard />
        </TabsContent>
        <TabsContent value="terms" className="min-w-0">
          <TermsCard />
        </TabsContent>
        <TabsContent value="rewards" className="flex min-w-0 flex-col gap-4">
          <PlatformSwitches group="rewards" />
          <RewardRulesPanel />
        </TabsContent>
        {/* //-------end-tab-panels----// */}
      </Tabs>
    </div>
  );
}
