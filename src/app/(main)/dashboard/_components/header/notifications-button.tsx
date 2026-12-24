"use client";

import Link from "next/link";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BellIcon } from "lucide-react";

import { usePermissions } from "@/app/(main)/dashboard/_components/access/access.queries";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/language-provider";
import { notificationsApi } from "@/lib/api/services/notifications";
import { notificationsKeys } from "@/lib/query/keys";

const refreshInterval = 60_000;
const maxCount = 99;

//--------notifications-button----//
export function NotificationsButton() {
  const { t, formatNumber } = useI18n();
  const { can } = usePermissions();
  const client = useQueryClient();
  const allowed = can("notifications:read");

  //--------unread-count----//
  // The API has no count endpoint, so read the totals that come with a one-item list.
  const { data: unread = 0 } = useQuery({
    queryKey: notificationsKeys.unreadCount,
    queryFn: ({ signal }) => notificationsApi.list({ size: 1, readStatus: "all" }, signal),
    select: (page) => Math.max(page.total - page.is_read_count, 0),
    enabled: allowed,
    staleTime: refreshInterval,
    refetchInterval: refreshInterval,
  });
  //-------end-unread-count----//

  if (!allowed) return null;

  const label =
    unread > 0 ? t("navigation.notificationsUnread", { count: formatNumber(unread) }) : t("navigation.notifications");

  return (
    <Button variant="outline" size="icon" className="relative" asChild>
      <Link
        href="/dashboard/notifications"
        prefetch={false}
        aria-label={label}
        title={label}
        // The inbox keeps its cache between visits, so refresh it to match the count.
        onClick={() => void client.invalidateQueries({ queryKey: notificationsKeys.all, refetchType: "all" })}
      >
        <BellIcon />
        {unread > 0 ? (
          <Badge className="absolute -end-1 -top-1 h-4 min-w-4 px-1 text-[10px] tabular-nums" aria-hidden="true">
            {unread > maxCount ? `${formatNumber(maxCount)}+` : formatNumber(unread)}
          </Badge>
        ) : null}
      </Link>
    </Button>
  );
}
//-------end-notifications-button----//
