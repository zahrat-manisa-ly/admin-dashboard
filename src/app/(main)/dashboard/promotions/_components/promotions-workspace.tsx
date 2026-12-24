"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useI18n } from "@/i18n/language-provider";

import { GroupsPanel } from "./groups-panel";
import { PromotionsPanel } from "./promotions-panel";

export function PromotionsWorkspace() {
  const { t, direction } = useI18n();

  return (
    <div className="flex flex-col gap-5">
      {/* //--------header----// */}
      <div className="flex flex-col gap-1">
        <h1 className="font-semibold text-2xl tracking-tight">{t("promotions.title")}</h1>
        <p className="text-muted-foreground text-sm">{t("promotions.summary")}</p>
      </div>
      {/* //-------end-header----// */}

      {/* //--------tabs----// */}
      <Tabs defaultValue="promotions" dir={direction}>
        <TabsList variant="line">
          <TabsTrigger value="promotions">{t("promotions.tabPromotions")}</TabsTrigger>
          <TabsTrigger value="groups">{t("promotions.tabGroups")}</TabsTrigger>
        </TabsList>
        <TabsContent value="promotions" className="mt-4">
          <PromotionsPanel />
        </TabsContent>
        <TabsContent value="groups" className="mt-4">
          <GroupsPanel />
        </TabsContent>
      </Tabs>
      {/* //-------end-tabs----// */}
    </div>
  );
}
