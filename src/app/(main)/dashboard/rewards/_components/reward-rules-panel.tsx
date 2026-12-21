"use client";

import { useState } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { GiftIcon } from "lucide-react";

import { AccessError } from "@/app/(main)/dashboard/_components/access/access-feedback";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useI18n } from "@/i18n/language-provider";
import { getApiErrorMessage } from "@/lib/api/api-error";
import { adminWalletRewardApi } from "@/lib/api/services/admin-wallet-reward";
import type { RewardRuleAction, RewardRuleResponse } from "@/lib/api/types/admin-wallet-reward";
import { notify } from "@/lib/notify";
import { adminRewardRulesQueryOptions } from "@/lib/query/admin-wallet-rewards";
import { walletRewardKeys } from "@/lib/query/keys";

const knownActions: RewardRuleAction[] = ["order.paid", "referral.qualified", "invitation.accepted"];

export function RewardRulesPanel() {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState<RewardRuleResponse | null>(null);

  //--------rules----//
  const rulesQuery = useQuery(adminRewardRulesQueryOptions());
  //-------end-rules----//

  return (
    <>
      <Card className="gap-0 py-0">
        {/* //--------header----// */}
        <CardHeader className="border-b pt-(--card-spacing)">
          <CardTitle>{t("rewards.rewardRules")}</CardTitle>
          <CardDescription>{t("rewards.rewardRulesDescription")}</CardDescription>
        </CardHeader>
        {/* //-------end-header----// */}

        {/* //--------table----// */}
        <CardContent className="p-4" aria-busy={rulesQuery.isFetching}>
          {rulesQuery.isPending ? <Skeleton className="h-40 w-full" /> : null}
          {rulesQuery.data ? <RulesTable rules={rulesQuery.data} onEdit={setEditing} /> : null}
          {!rulesQuery.isPending && !rulesQuery.data ? (
            <AccessError
              error={rulesQuery.error}
              retry={() => void rulesQuery.refetch()}
              busy={rulesQuery.isFetching}
            />
          ) : null}
        </CardContent>
        {/* //-------end-table----// */}
      </Card>

      {editing ? (
        <RewardRuleDialog
          rule={editing}
          onOpenChange={(open) => !open && setEditing(null)}
          onSaved={() => {
            void queryClient.invalidateQueries({ queryKey: walletRewardKeys.rules });
          }}
        />
      ) : null}
    </>
  );
}

function RulesTable({ rules, onEdit }: { rules: RewardRuleResponse[]; onEdit: (rule: RewardRuleResponse) => void }) {
  const { t } = useI18n();

  if (rules.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <GiftIcon />
          </EmptyMedia>
          <EmptyTitle>{t("rewards.emptyRules")}</EmptyTitle>
          <EmptyDescription>{t("rewards.emptyRulesDescription")}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="text-start">{t("rewards.rewardAction")}</TableHead>
          <TableHead className="text-start">{t("rewards.status")}</TableHead>
          <TableHead className="text-start">{t("rewards.rewardMethod")}</TableHead>
          <TableHead className="text-end" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {rules.map((rule) => (
          <TableRow key={rule.action}>
            <TableCell>{actionLabel(rule.action, t)}</TableCell>
            <TableCell>
              <Badge variant="secondary" className="font-normal">
                {rule.enabled ? t("rewards.rewardEnabled") : t("rewards.rewardDisabled")}
              </Badge>
            </TableCell>
            <TableCell>
              {rule.basis_points > 0
                ? `${t("rewards.rewardPercentage")}: ${rule.basis_points}`
                : `${t("rewards.rewardFixed")}: ${rule.fixed_minor}`}
            </TableCell>
            <TableCell className="text-end">
              <Button variant="outline" size="sm" onClick={() => onEdit(rule)}>
                {t("rewards.editRule")}
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function RewardRuleDialog({
  rule,
  onOpenChange,
  onSaved,
}: {
  rule: RewardRuleResponse;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  const { t } = useI18n();
  const invitationOnlyFixed = rule.action === "invitation.accepted";
  const [enabled, setEnabled] = useState(rule.enabled);
  const [method, setMethod] = useState<"percentage" | "fixed">(
    invitationOnlyFixed || rule.fixed_minor > 0 ? "fixed" : "percentage",
  );
  const [basisPoints, setBasisPoints] = useState(String(rule.basis_points));
  const [fixedMinor, setFixedMinor] = useState(String(rule.fixed_minor));
  const [fieldError, setFieldError] = useState("");

  //--------save-rule----//
  const saveRule = useMutation({
    mutationFn: () => {
      const nextBasis = method === "percentage" ? Number(basisPoints) : 0;
      const nextFixed = method === "fixed" ? Number(fixedMinor) : 0;
      return adminWalletRewardApi.upsertRewardRule(rule.action as RewardRuleAction, {
        enabled,
        basis_points: nextBasis,
        fixed_minor: nextFixed,
      });
    },
    onSuccess: () => {
      notify.success(t("rewards.ruleSaved"));
      onOpenChange(false);
      onSaved();
    },
    onError: (error) => {
      notify.error(getApiErrorMessage(error));
    },
  });
  //-------end-save-rule----//

  function handleSubmit() {
    const nextBasis = method === "percentage" ? Number(basisPoints) : 0;
    const nextFixed = method === "fixed" ? Number(fixedMinor) : 0;
    if (invitationOnlyFixed && method === "percentage") {
      setFieldError(t("rewards.ruleInvitationPercentage"));
      return;
    }
    if (nextBasis > 0 && nextFixed > 0) {
      setFieldError(t("rewards.ruleMethodConflict"));
      return;
    }
    if (enabled && nextBasis <= 0 && nextFixed <= 0) {
      setFieldError(t("rewards.ruleEnabledRequired"));
      return;
    }
    if (!knownActions.includes(rule.action as RewardRuleAction)) {
      setFieldError(t("rewards.ruleEnabledRequired"));
      return;
    }
    setFieldError("");
    saveRule.mutate();
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("rewards.editRule")}</DialogTitle>
          <DialogDescription>{t("rewards.editRuleDescription")}</DialogDescription>
        </DialogHeader>
        <FieldGroup>
          <Field orientation="horizontal">
            <FieldLabel htmlFor="reward-rule-enabled">{t("rewards.rewardEnabled")}</FieldLabel>
            <Switch id="reward-rule-enabled" checked={enabled} onCheckedChange={setEnabled} />
          </Field>
          <Field>
            <FieldLabel>{t("rewards.rewardMethod")}</FieldLabel>
            <ToggleGroup
              type="single"
              value={method}
              onValueChange={(value) => {
                if (value === "percentage" || value === "fixed") setMethod(value);
              }}
              variant="outline"
            >
              <ToggleGroupItem value="percentage" disabled={invitationOnlyFixed}>
                {t("rewards.rewardPercentage")}
              </ToggleGroupItem>
              <ToggleGroupItem value="fixed">{t("rewards.rewardFixed")}</ToggleGroupItem>
            </ToggleGroup>
          </Field>
          {method === "percentage" ? (
            <Field data-invalid={fieldError ? true : undefined}>
              <FieldLabel htmlFor="reward-basis-points">{t("rewards.basisPoints")}</FieldLabel>
              <Input
                id="reward-basis-points"
                type="number"
                min={0}
                value={basisPoints}
                disabled={saveRule.isPending}
                aria-invalid={fieldError ? true : undefined}
                onChange={(event) => setBasisPoints(event.target.value)}
              />
            </Field>
          ) : (
            <Field data-invalid={fieldError ? true : undefined}>
              <FieldLabel htmlFor="reward-fixed-minor">{t("rewards.fixedMinor")}</FieldLabel>
              <Input
                id="reward-fixed-minor"
                type="number"
                min={0}
                value={fixedMinor}
                disabled={saveRule.isPending}
                aria-invalid={fieldError ? true : undefined}
                onChange={(event) => setFixedMinor(event.target.value)}
              />
            </Field>
          )}
          {fieldError ? <FieldError>{fieldError}</FieldError> : null}
        </FieldGroup>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={saveRule.isPending}>
              {t("rewards.cancel")}
            </Button>
          </DialogClose>
          <Button type="button" disabled={saveRule.isPending} onClick={handleSubmit}>
            {saveRule.isPending ? <Spinner data-icon="inline-start" /> : null}
            {t("rewards.saveRule")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function actionLabel(action: string, t: (id: string) => string) {
  if (action === "order.paid") return t("rewards.orderPaid");
  if (action === "referral.qualified") return t("rewards.referralQualified");
  if (action === "invitation.accepted") return t("rewards.invitationAccepted");
  return action;
}
