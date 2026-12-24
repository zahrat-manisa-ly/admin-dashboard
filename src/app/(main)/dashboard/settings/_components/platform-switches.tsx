"use client";

import { useState } from "react";

import { useIsMutating, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BanknoteIcon, CreditCardIcon, GiftIcon, TriangleAlertIcon, WalletIcon } from "lucide-react";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/i18n/language-provider";
import { getApiErrorMessage } from "@/lib/api/api-error";
import { settingsApi } from "@/lib/api/services/settings";
import type { PlatformSettings } from "@/lib/api/types/settings";
import { notify } from "@/lib/notify";
import { settingsKeys } from "@/lib/query/keys";

import { readSetting, type SettingKey, withSetting } from "./setting-keys";
import { type SettingRow, SettingsSection } from "./settings-section";

//--------platform-switches----//
/** The on and off switches of one settings tab. */
export function PlatformSwitches({ group }: { group: "payments" | "rewards" }) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [pendingKey, setPendingKey] = useState<SettingKey | null>(null);
  const [confirmKey, setConfirmKey] = useState<SettingKey | null>(null);

  //--------settings-query----//
  const settingsQuery = useQuery({
    queryKey: settingsKeys.detail,
    queryFn: ({ signal }) => settingsApi.get(signal),
  });
  //-------end-settings-query----//

  //--------update-settings----//
  const updateMutation = useMutation({
    mutationKey: settingsKeys.update,
    mutationFn: (input: { key: SettingKey; next: PlatformSettings }) => settingsApi.update(input.next),
    onMutate: ({ key }) => setPendingKey(key),
    onSuccess: (saved, { key }) => {
      queryClient.setQueryData(settingsKeys.detail, saved);
      notify.success(readSetting(saved, key) ? t("settings.enabledToast") : t("settings.disabledToast"));
    },
    onError: (error) => {
      notify.error(getApiErrorMessage(error));
      void queryClient.invalidateQueries({ queryKey: settingsKeys.all });
    },
    onSettled: () => setPendingKey(null),
  });
  // Every save sends all the settings, so wait for a save that another tab started.
  const saving = useIsMutating({ mutationKey: settingsKeys.update }) > 0;
  //-------end-update-settings----//

  const settings = settingsQuery.data;

  function save(key: SettingKey, value: boolean) {
    if (!settings) return;
    updateMutation.mutate({ key, next: withSetting(settings, key, value) });
  }

  // Turning a feature off affects every customer at once, so ask first. Turning it back on saves directly.
  function handleToggle(key: SettingKey, next: boolean) {
    if (next) {
      save(key, true);
      return;
    }
    setConfirmKey(key);
  }

  //--------setting-copy----//
  const copy: Record<SettingKey, { title: string; description: string; offWarning: string }> = {
    tlync: {
      title: t("settings.tlyncTitle"),
      description: t("settings.tlyncDescription"),
      offWarning: t("settings.tlyncOffWarning"),
    },
    cash: {
      title: t("settings.cashTitle"),
      description: t("settings.cashDescription"),
      offWarning: t("settings.cashOffWarning"),
    },
    withdrawal: {
      title: t("settings.withdrawalTitle"),
      description: t("settings.withdrawalDescription"),
      offWarning: t("settings.withdrawalOffWarning"),
    },
    rewards: {
      title: t("settings.rewardsTitle"),
      description: t("settings.rewardsDescription"),
      offWarning: t("settings.rewardsOffWarning"),
    },
  };

  function rows(keys: Array<{ key: SettingKey; icon: SettingRow["icon"] }>): SettingRow[] {
    if (!settings) return [];
    return keys.map(({ key, icon }) => ({
      key,
      icon,
      title: copy[key].title,
      description: copy[key].description,
      enabled: readSetting(settings, key),
    }));
  }
  //-------end-setting-copy----//

  const noPaymentMethod = settings ? !settings.payments.tlync && !settings.payments.cash : false;

  return (
    <div className="flex flex-col gap-4">
      {settingsQuery.isPending ? <Skeleton className="h-56 w-full rounded-xl" /> : null}

      {!settingsQuery.isPending && !settings ? (
        <AccessError
          error={settingsQuery.error}
          retry={() => void settingsQuery.refetch()}
          busy={settingsQuery.isFetching}
        />
      ) : null}

      {settings && group === "payments" ? (
        <>
          {/* //--------payment-warning----// */}
          {noPaymentMethod ? (
            <Alert variant="destructive">
              <TriangleAlertIcon />
              <AlertTitle>{t("settings.noPaymentTitle")}</AlertTitle>
              <AlertDescription>{t("settings.noPaymentDescription")}</AlertDescription>
            </Alert>
          ) : null}
          {/* //-------end-payment-warning----// */}

          {/* //--------payment-sections----// */}
          <SettingsSection
            title={t("settings.paymentsTitle")}
            description={t("settings.paymentsDescription")}
            rows={rows([
              { key: "tlync", icon: CreditCardIcon },
              { key: "cash", icon: BanknoteIcon },
            ])}
            pendingKey={pendingKey}
            disabled={saving}
            onToggle={handleToggle}
          />
          <SettingsSection
            title={t("settings.walletTitle")}
            description={t("settings.walletDescription")}
            rows={rows([{ key: "withdrawal", icon: WalletIcon }])}
            pendingKey={pendingKey}
            disabled={saving}
            onToggle={handleToggle}
          />
          {/* //-------end-payment-sections----// */}
        </>
      ) : null}

      {/* //--------rewards-section----// */}
      {settings && group === "rewards" ? (
        <SettingsSection
          title={t("settings.rewardsProgramTitle")}
          description={t("settings.rewardsProgramDescription")}
          rows={rows([{ key: "rewards", icon: GiftIcon }])}
          pendingKey={pendingKey}
          disabled={saving}
          onToggle={handleToggle}
        />
      ) : null}
      {/* //-------end-rewards-section----// */}

      {/* //--------confirm-disable----// */}
      <AlertDialog open={Boolean(confirmKey)} onOpenChange={(open) => !open && setConfirmKey(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmKey ? t("settings.confirmOffTitle", { feature: copy[confirmKey].title }) : null}
            </AlertDialogTitle>
            <AlertDialogDescription>{confirmKey ? copy[confirmKey].offWarning : null}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("settings.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (confirmKey) save(confirmKey, false);
                setConfirmKey(null);
              }}
            >
              {t("settings.turnOff")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* //-------end-confirm-disable----// */}
    </div>
  );
}
//-------end-platform-switches----//
