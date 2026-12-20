import type { NotificationReadFilter } from "@/lib/api/types/notifications";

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
};
//-------end-notifications-keys----//

//--------wallet-keys----//
export const walletKeys = {
  all: ["admin-wallet"] as const,
  merchant: ["admin-wallet", "merchant"] as const,
  configuration: ["admin-wallet", "configuration"] as const,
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
};
//-------end-wallet-operation-keys----//

//--------terms-keys----//
export const termsKeys = {
  current: ["terms", "current"] as const,
};
//-------end-terms-keys----//
