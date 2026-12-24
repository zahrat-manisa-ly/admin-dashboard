"use client";

import { useState } from "react";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useI18n } from "@/i18n/language-provider";
import { getApiErrorMessage } from "@/lib/api/api-error";
import { promotionsApi } from "@/lib/api/services/promotions";
import type { PromotionGroup, PromotionGroupWrite } from "@/lib/api/types/promotions";
import { notify } from "@/lib/notify";
import { promotionKeys } from "@/lib/query/keys";

import { CustomerPicker } from "./audience-pickers";
import { DiscardDialog } from "./discard-dialog";
import { TextField } from "./promotion-fields";
import { maxNameLength } from "./promotion-form";

//--------group-editor-dialog----//
/** Creates a group when `group` is null, otherwise replaces it. Mount it only while it is open. */
export function GroupEditorDialog({
  group,
  onClose,
  onCreated,
}: {
  group: PromotionGroup | null;
  onClose: () => void;
  onCreated: () => void;
}) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [name, setName] = useState(group?.name ?? "");
  const [customerIds, setCustomerIds] = useState(group?.customer_ids ?? []);
  const [labels, setLabels] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const dirty =
    name.trim() !== (group?.name ?? "") || JSON.stringify(customerIds) !== JSON.stringify(group?.customer_ids ?? []);

  //--------save----//
  const saveMutation = useMutation({
    mutationFn: (input: PromotionGroupWrite) =>
      group ? promotionsApi.replaceGroup(group.id, input) : promotionsApi.createGroup(input),
    onSuccess: () => {
      notify.success(t(group ? "promotions.groupUpdateSuccess" : "promotions.groupCreateSuccess"));
      void queryClient.invalidateQueries({ queryKey: promotionKeys.groups.all });
      if (!group) onCreated();
      onClose();
    },
    onError: (error) => notify.error(getApiErrorMessage(error)),
  });
  const busy = saveMutation.isPending;
  //-------end-save----//

  function requestClose() {
    if (busy) return;
    if (dirty) setDiscardOpen(true);
    else onClose();
  }

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && requestClose()}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
          <form
            className="flex min-w-0 flex-col gap-4"
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              setSubmitted(true);
              if (name.trim() && !busy) saveMutation.mutate({ name: name.trim(), customer_ids: customerIds });
            }}
          >
            <DialogHeader>
              <DialogTitle>{t(group ? "promotions.groupEditTitle" : "promotions.groupAddTitle")}</DialogTitle>
              <DialogDescription>{t("promotions.groupEditorDescription")}</DialogDescription>
            </DialogHeader>
            <FieldGroup className="gap-4">
              <TextField
                label={t("promotions.name")}
                dir="auto"
                maxLength={maxNameLength}
                value={name}
                error={submitted && !name.trim() ? t("promotions.nameError") : undefined}
                disabled={busy}
                onChange={setName}
              />
              <CustomerPicker
                selected={customerIds}
                labels={labels}
                onLabel={(id, label) => setLabels((current) => ({ ...current, [id]: label }))}
                disabled={busy}
                onChange={setCustomerIds}
              />
            </FieldGroup>
            <DialogFooter>
              <Button type="button" variant="outline" disabled={busy} onClick={requestClose}>
                {t("promotions.cancel")}
              </Button>
              <Button type="submit" disabled={busy || !dirty}>
                {busy ? <Spinner data-icon="inline-start" /> : null}
                {t(group ? "promotions.save" : "promotions.create")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <DiscardDialog open={discardOpen} onOpenChange={setDiscardOpen} onDiscard={onClose} />
    </>
  );
}
//-------end-group-editor-dialog----//
