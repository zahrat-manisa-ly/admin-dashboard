"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/i18n/language-provider";
import { getApiErrorMessage } from "@/lib/api/api-error";
import { reviewsApi } from "@/lib/api/services/reviews";
import type { AdminReview } from "@/lib/api/types/reviews";
import { notify } from "@/lib/notify";
import { reviewKeys } from "@/lib/query/keys";

interface VisibilityChange {
  visible: boolean;
  /** Set when the change comes from the toast's undo button, so that toast does not offer another undo. */
  undo?: boolean;
}

//--------review-visibility-switch----//
export function ReviewVisibilitySwitch({ review, label }: { review: AdminReview; label: string }) {
  const { t } = useI18n();
  const queryClient = useQueryClient();

  //--------update-visibility----//
  const mutation = useMutation({
    mutationFn: ({ visible }: VisibilityChange) => reviewsApi.updateVisibility(review.id, { visible }),
    onSuccess: (saved, { undo }) => {
      queryClient.setQueryData(reviewKeys.detail(saved.id), saved);
      notify.success(
        saved.visible ? t("reviews.shownToast") : t("reviews.hiddenToast"),
        // A filtered list drops the row right away, so the toast is the quickest way back.
        undo
          ? undefined
          : {
              action: {
                label: t("reviews.undo"),
                onClick: () => mutation.mutate({ visible: !saved.visible, undo: true }),
              },
            },
      );
      // Wait for the list, so the switch does not fall back to the old value first.
      return queryClient.invalidateQueries({ queryKey: reviewKeys.lists.all });
    },
    onError: (error) => notify.error(getApiErrorMessage(error)),
  });
  //-------end-update-visibility----//

  const visible = mutation.isPending ? mutation.variables.visible : review.visible;

  return (
    <span className="flex shrink-0 items-center gap-2">
      {/* The local Switch moves its thumb with a left-to-right translate, so keep it LTR in Arabic. */}
      <Switch
        dir="ltr"
        aria-label={label}
        checked={visible}
        disabled={mutation.isPending}
        onCheckedChange={(next) => mutation.mutate({ visible: next })}
      />
      <span className="flex min-w-14 items-center text-muted-foreground text-sm" aria-hidden="true">
        {mutation.isPending ? <Spinner className="size-4" /> : visible ? t("reviews.visible") : t("reviews.hidden")}
      </span>
    </span>
  );
}
//-------end-review-visibility-switch----//
