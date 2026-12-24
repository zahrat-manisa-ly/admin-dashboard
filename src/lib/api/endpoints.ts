export const endpoints = {
  authV1: {
    // Admin dashboard sign-in. Customer login is POST /api/v1/auth/login and rejects staff accounts.
    login: "/api/v1/auth/admin/login",
    register: "/api/v1/auth/register",
    confirmRegister: "/api/v1/auth/register/confirm",
    forgotPassword: "/api/v1/auth/forgot-password",
    resetPassword: "/api/v1/auth/reset-password",
    me: "/api/v1/auth/me",
    changePassword: "/api/v1/auth/change-password",
    trustedBrowsers: "/api/v1/auth/trusted-browsers",
    trustedBrowser: (id: string) => `/api/v1/auth/trusted-browsers/${encodeURIComponent(id)}`,
    logout: "/api/v1/auth/logout",
    acceptLoginTerms: "/api/v1/auth/login/accept-terms",
  },
  terms: {
    current: "/api/v1/terms/current",
    adminList: "/api/v1/admin/terms",
    adminDetail: (id: string) => `/api/v1/admin/terms/${encodeURIComponent(id)}`,
    adminPublish: (id: string) => `/api/v1/admin/terms/${encodeURIComponent(id)}/publish`,
  },
  usersV1: {
    list: "/api/v1/admin/users",
    // Employee self-service: profile update and immediate account deletion. Customers use /api/v1/users/me.
    me: "/api/v1/admin/users/me",
    customer: (id: string) => `/api/v1/admin/users/c/${encodeURIComponent(id)}`,
    invitations: "/api/v1/admin/users/invitations",
    invitationAccept: "/api/v1/users/invitations/accept",
    invitationResend: (id: string) => `/api/v1/admin/users/invitations/${encodeURIComponent(id)}/resend`,
    invitationRevoke: (id: string) => `/api/v1/admin/users/invitations/${encodeURIComponent(id)}/revoke`,
    detail: (id: string) => `/api/v1/admin/users/${encodeURIComponent(id)}`,
    employee: (id: string) => `/api/v1/admin/users/${encodeURIComponent(id)}/employee`,
    blocking: (id: string) => `/api/v1/admin/users/${encodeURIComponent(id)}/blocking`,
  },
  rolesV1: {
    list: "/api/v1/admin/authorization/roles",
    permissions: "/api/v1/admin/authorization/permissions",
    detail: (id: string) => `/api/v1/admin/authorization/roles/${encodeURIComponent(id)}`,
    rolePermissions: (id: string) => `/api/v1/admin/authorization/roles/${encodeURIComponent(id)}/permissions`,
  },
  notificationsV1: {
    list: "/api/v1/notifications/me",
    detail: (id: string) => `/api/v1/notifications/me/${encodeURIComponent(id)}`,
    read: (id: string) => `/api/v1/notifications/me/${encodeURIComponent(id)}/read`,
    readAll: "/api/v1/notifications/me/read-all",
  },
  //--------settings----//
  settingsV1: {
    admin: "/api/v1/admin/settings",
  },
  //-------end-settings----//
  //--------banners----//
  bannersV1: {
    list: "/api/v1/banners",
    adminList: "/api/v1/admin/banners",
    adminDetail: (id: string) => `/api/v1/admin/banners/${encodeURIComponent(id)}`,
  },
  //-------end-banners----//
  //--------reviews----//
  reviewsV1: {
    adminList: "/api/v1/admin/reviews",
    adminDetail: (id: string) => `/api/v1/admin/reviews/${encodeURIComponent(id)}`,
    adminVisibility: (id: string) => `/api/v1/admin/reviews/${encodeURIComponent(id)}/visibility`,
  },
  //-------end-reviews----//
  //--------kyc----//
  kycV1: {
    adminList: "/api/v1/admin/kyc/reviews",
    adminDocument: (id: string, document: string) =>
      `/api/v1/admin/kyc/reviews/${encodeURIComponent(id)}/documents/${encodeURIComponent(document)}`,
    adminDecision: (id: string) => `/api/v1/admin/kyc/reviews/${encodeURIComponent(id)}/decision`,
  },
  //-------end-kyc----//
  //--------posts----//
  postsV1: {
    list: "/api/v1/posts",
    detail: (id: string) => `/api/v1/posts/${encodeURIComponent(id)}`,
    adminList: "/api/v1/admin/posts",
    adminDetail: (id: string) => `/api/v1/admin/posts/${encodeURIComponent(id)}`,
  },
  //-------end-posts----//
  //--------promotions----//
  promotionsV1: {
    adminList: "/api/v1/admin/promotions",
    adminDetail: (id: string) => `/api/v1/admin/promotions/${encodeURIComponent(id)}`,
    adminGroups: "/api/v1/admin/promotion-groups",
    adminGroup: (id: string) => `/api/v1/admin/promotion-groups/${encodeURIComponent(id)}`,
  },
  //-------end-promotions----//
  //--------admin-wallet----//
  adminWalletV1: {
    customers: "/api/v1/admin/wallet/customers",
    customer: (userId: string) => `/api/v1/admin/wallet/customers/${encodeURIComponent(userId)}`,
    customerFreeze: (userId: string) => `/api/v1/admin/wallet/customers/${encodeURIComponent(userId)}/freeze`,
    freezeCommand: (commandId: string) => `/api/v1/admin/wallet/freezes/${encodeURIComponent(commandId)}`,
    merchant: "/api/v1/admin/wallet/merchant",
    merchantHistory: "/api/v1/admin/wallet/merchant/history",
    withdrawals: "/api/v1/admin/wallet/withdrawals",
    withdrawal: (withdrawalId: string) => `/api/v1/admin/wallet/withdrawals/${encodeURIComponent(withdrawalId)}`,
    withdrawalAction: (withdrawalId: string, action: string) =>
      `/api/v1/admin/wallet/withdrawals/${encodeURIComponent(withdrawalId)}/actions/${encodeURIComponent(action)}`,
    withdrawalEvidence: (withdrawalId: string) =>
      `/api/v1/admin/wallet/withdrawals/${encodeURIComponent(withdrawalId)}/evidence`,
    transfers: "/api/v1/admin/wallet/transfers",
    transfer: (transferId: string) => `/api/v1/admin/wallet/transfers/${encodeURIComponent(transferId)}`,
    deposits: "/api/v1/admin/wallet/deposits",
    deposit: (depositId: string) => `/api/v1/admin/wallet/deposits/${encodeURIComponent(depositId)}`,
    depositApprove: (depositId: string) => `/api/v1/admin/wallet/deposits/${encodeURIComponent(depositId)}/approve`,
    depositReject: (depositId: string) => `/api/v1/admin/wallet/deposits/${encodeURIComponent(depositId)}/reject`,
    fees: "/api/v1/admin/wallet/fees",
    fee: (service: string) => `/api/v1/admin/wallet/fees/${encodeURIComponent(service)}`,
    rewardRules: "/api/v1/admin/wallet/reward-rules",
    rewardRule: (action: string) => `/api/v1/admin/wallet/reward-rules/${encodeURIComponent(action)}`,
  },
  //-------end-admin-wallet----//
  //--------admin-payments----//
  adminPaymentsV1: {
    cash: "/api/v1/admin/payments/cash",
    cashOrder: (paymentId: string) => `/api/v1/admin/payments/cash-orders/${encodeURIComponent(paymentId)}`,
    cashOrderApprove: (paymentId: string) =>
      `/api/v1/admin/payments/cash-orders/${encodeURIComponent(paymentId)}/approve`,
    cashOrderReject: (paymentId: string) =>
      `/api/v1/admin/payments/cash-orders/${encodeURIComponent(paymentId)}/reject`,
    tlyncReconciliation: "/api/v1/admin/payments/reconciliation/tlync",
    tlyncReconciliationReport: (recId: string) =>
      `/api/v1/admin/payments/reconciliation/tlync/${encodeURIComponent(recId)}`,
  },
  //-------end-admin-payments----//
  bookings: {},
  flights: {},
  finance: {},
} as const;
