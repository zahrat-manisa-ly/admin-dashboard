import type { NotificationReadFilter } from "@/lib/api/types/notifications";

//--------settings-keys----//
export const settingsKeys = {
  all: ["platform-settings"] as const,
  detail: ["platform-settings", "detail"] as const,
  update: ["platform-settings", "update"] as const,
};
//-------end-settings-keys----//

//--------banner-keys----//
export const bannerKeys = {
  all: ["banners"] as const,
  list: ["banners", "list"] as const,
};
//-------end-banner-keys----//

//--------review-keys----//
export const reviewKeys = {
  all: ["admin-reviews"] as const,
  lists: {
    all: ["admin-reviews", "list"] as const,
    list: (page: number, pageSize: number, visible: boolean | null) =>
      ["admin-reviews", "list", page, pageSize, visible] as const,
  },
  detail: (reviewId: string | null) => ["admin-reviews", "detail", reviewId] as const,
};
//-------end-review-keys----//

//--------kyc-keys----//
export const kycKeys = {
  all: ["admin-kyc"] as const,
  lists: {
    all: ["admin-kyc", "list"] as const,
    list: (page: number, pageSize: number, status: string) => ["admin-kyc", "list", page, pageSize, status] as const,
  },
  document: (reviewId: string, document: string) => ["admin-kyc", "document", reviewId, document] as const,
};
//-------end-kyc-keys----//

//--------post-keys----//
export const postKeys = {
  all: ["posts"] as const,
  lists: {
    all: ["posts", "list"] as const,
    list: (page: number, pageSize: number) => ["posts", "list", page, pageSize] as const,
  },
  detail: (postId: string | null) => ["posts", "detail", postId] as const,
};
//-------end-post-keys----//

//--------promotion-keys----//
export const promotionKeys = {
  all: ["admin-promotions"] as const,
  lists: {
    all: ["admin-promotions", "list"] as const,
    list: (page: number, pageSize: number, kind: string | null) =>
      ["admin-promotions", "list", page, pageSize, kind] as const,
  },
  detail: (promotionId: string | null) => ["admin-promotions", "detail", promotionId] as const,
  groups: {
    all: ["admin-promotions", "groups"] as const,
    list: (page: number, pageSize: number) => ["admin-promotions", "groups", page, pageSize] as const,
  },
};
//-------end-promotion-keys----//

//--------session-keys----//
export const sessionKeys = {
  all: ["session"] as const,
  currentUser: ["session", "current-user"] as const,
  trustedBrowsers: ["session", "trusted-browsers"] as const,
  login: ["session", "login"] as const,
  acceptLoginTerms: ["session", "accept-login-terms"] as const,
  logout: ["session", "logout"] as const,
  updateProfile: ["session", "my-profile", "update"] as const,
  changePassword: ["session", "my-profile", "change-password"] as const,
  deleteAccount: ["session", "my-profile", "delete"] as const,
};
//-------end-session-keys----//

//--------access-keys----//
export const accessKeys = {
  all: ["access"] as const,
};
//-------end-access-keys----//

//--------authorization-keys----//
export const authorizationKeys = {
  all: ["authorization"] as const,
  roles: ["authorization", "roles"] as const,
  permissions: ["authorization", "permissions"] as const,
};
//-------end-authorization-keys----//

//--------users-keys----//
export const usersKeys = {
  all: ["users-v1"] as const,
  list: (page: number, pageSize: number) => ["users-v1", page, pageSize] as const,
  snapshot: (total: number) => ["users-v1", "snapshot", total] as const,
  invitations: {
    all: ["users-v1", "invitations"] as const,
    count: ["users-v1", "invitations", "count"] as const,
    list: (page: number, pageSize: number) => ["users-v1", "invitations", page, pageSize] as const,
  },
  detail: (userId: string | undefined) => ["users-v1", "detail", userId] as const,
  editor: {
    all: ["users-v1", "editor"] as const,
    create: ["users-v1", "editor", "create"] as const,
    update: ["users-v1", "editor", "update"] as const,
  },
};
//-------end-users-keys----//

//--------customers-keys----//
export const customersKeys = {
  all: ["customers-v1"] as const,
  list: (page: number, pageSize: number, query: string) => ["customers-v1", page, pageSize, query] as const,
};
//-------end-customers-keys----//

//--------notifications-keys----//
export const notificationsKeys = {
  all: ["notifications-v1"] as const,
  list: (filter: NotificationReadFilter) => ["notifications-v1", filter] as const,
  unreadCount: ["notifications-v1", "unread-count"] as const,
};
//-------end-notifications-keys----//

//--------wallet-keys----//
export const walletKeys = {
  all: ["admin-wallet"] as const,
  merchant: ["admin-wallet", "merchant"] as const,
  merchantHistory: (pageLimit: number) => ["admin-wallet", "merchant-history", pageLimit] as const,
  customers: {
    all: ["admin-wallet", "customers"] as const,
    list: (page: number, pageSize: number) => ["admin-wallet", "customers", page, pageSize] as const,
  },
  customer: (userId: string | null) => ["admin-wallet", "customer", userId] as const,
};
//-------end-wallet-keys----//

//--------wallet-operation-keys----//
export const walletOperationKeys = {
  all: ["admin-wallet-operations"] as const,
  withdrawals: {
    all: ["admin-wallet-operations", "withdrawals"] as const,
    list: (page: number, pageSize: number, status: string) =>
      ["admin-wallet-operations", "withdrawals", page, pageSize, status] as const,
  },
  withdrawal: (withdrawalId: string | null) => ["admin-wallet-operations", "withdrawal", withdrawalId] as const,
  transfers: {
    all: ["admin-wallet-operations", "transfers"] as const,
    list: (page: number, pageSize: number, status: string) =>
      ["admin-wallet-operations", "transfers", page, pageSize, status] as const,
  },
  transfer: (transferId: string | null) => ["admin-wallet-operations", "transfer", transferId] as const,
  withdrawalEvidence: (withdrawalId: string | null) =>
    ["admin-wallet-operations", "withdrawal-evidence", withdrawalId] as const,
};
//-------end-wallet-operation-keys----//

//--------wallet-reward-keys----//
export const walletRewardKeys = {
  all: ["admin-wallet-rewards"] as const,
  rules: ["admin-wallet-rewards", "rules"] as const,
};
//-------end-wallet-reward-keys----//

//--------wallet-fee-keys----//
export const walletFeeKeys = {
  all: ["admin-wallet-fees"] as const,
  list: ["admin-wallet-fees", "list"] as const,
};
//-------end-wallet-fee-keys----//

//--------admin-payment-keys----//
export const adminPaymentKeys = {
  all: ["admin-payments"] as const,
  deposits: {
    all: ["admin-payments", "deposits"] as const,
    list: (page: number, pageSize: number, method: string, status: string) =>
      ["admin-payments", "deposits", page, pageSize, method, status] as const,
  },
  deposit: (depositId: string | null) => ["admin-payments", "deposit", depositId] as const,
  cash: {
    all: ["admin-payments", "cash"] as const,
    list: (page: number, pageSize: number, purpose: string, status: string) =>
      ["admin-payments", "cash", page, pageSize, purpose, status] as const,
  },
  cashOrder: (paymentId: string | null) => ["admin-payments", "cash-order", paymentId] as const,
  reconciliations: {
    all: ["admin-payments", "tlync-reconciliation"] as const,
    list: (page: number, pageSize: number) => ["admin-payments", "tlync-reconciliation", page, pageSize] as const,
  },
  reconciliation: (recId: string | null) => ["admin-payments", "tlync-reconciliation-report", recId] as const,
};
//-------end-admin-payment-keys----//

//--------terms-keys----//
export const termsKeys = {
  all: ["terms"] as const,
  current: ["terms", "current"] as const,
  lists: {
    all: ["terms", "list"] as const,
    list: (page: number, pageSize: number) => ["terms", "list", page, pageSize] as const,
  },
  detail: (termsId: string | null) => ["terms", "detail", termsId] as const,
};
//-------end-terms-keys----//
