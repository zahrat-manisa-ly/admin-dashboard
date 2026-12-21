import type { MetadataRoute } from "next";

const SITE_URL = "https://studio-admin.arhamkhnz.com";

const PUBLIC_ROUTES = [
  "/",
  "/dashboard/default",
  "/dashboard/finance",
  "/dashboard/bookings",
  "/dashboard/flights",
  "/dashboard/ticketing",
  "/dashboard/cancellations",
  "/dashboard/customers",
  "/dashboard/users",
  "/dashboard/support",
  "/dashboard/transactions",
  "/dashboard/refunds",
  "/dashboard/deposits",
  "/dashboard/reconciliation",
  "/dashboard/wallets",
  "/dashboard/wallet-operations",
  "/dashboard/rewards",
  "/dashboard/promotions",
  "/dashboard/notifications",
  "/dashboard/campaigns",
  "/dashboard/reports",
  "/dashboard/analytics-overview",
  "/dashboard/airlines-providers",
  "/dashboard/integrations",
  "/dashboard/roles-permissions",
  "/dashboard/audit-logs",
  "/dashboard/settings",
  "/login",
  "/register",
  "/chat",
  "/mail",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route}`,
  }));
}
