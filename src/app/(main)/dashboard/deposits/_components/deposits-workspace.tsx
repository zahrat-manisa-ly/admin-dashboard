"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useI18n } from "@/i18n/language-provider";

import { CashPanel } from "./cash-panel";
import { DepositsPanel } from "./deposits-panel";

export function DepositsWorkspace() {
  const { t, direction } = useI18n();

  return (
    <div className="flex flex-col gap-5">
      {/* //--------header----// */}
      <div className="flex flex-col gap-1">
        <h1 className="font-semibold text-2xl tracking-tight">{t("deposits.title")}</h1>
        <p className="text-muted-foreground text-sm">{t("deposits.summary")}</p>
      </div>
      {/* //-------end-header----// */}

      {/* //--------tabs----// */}
      <Tabs defaultValue="deposits" dir={direction}>
        <TabsList variant="line">
          <TabsTrigger value="deposits">{t("deposits.deposits")}</TabsTrigger>
          <TabsTrigger value="cash">{t("deposits.cashQueue")}</TabsTrigger>
        </TabsList>
        <TabsContent value="deposits" className="mt-4">
          <DepositsPanel />
        </TabsContent>
        <TabsContent value="cash" className="mt-4">
          <CashPanel />
        </TabsContent>
      </Tabs>
      {/* //-------end-tabs----// */}
    </div>
  );
}
