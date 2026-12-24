import type { AbstractIntlMessages } from "next-intl";

import type { Locale } from "./locale";
import arBanners from "./messages/ar/banners.json";
import arBookings from "./messages/ar/bookings.json";
import arCancellations from "./messages/ar/cancellations.json";
import arCommon from "./messages/ar/common.json";
import arCustomers from "./messages/ar/customers.json";
import arDefault from "./messages/ar/default.json";
import arDeposits from "./messages/ar/deposits.json";
import arFinance from "./messages/ar/finance.json";
import arFlights from "./messages/ar/flights.json";
import arKyc from "./messages/ar/kyc.json";
import arNavigation from "./messages/ar/navigation.json";
import arNotifications from "./messages/ar/notifications.json";
import arPosts from "./messages/ar/posts.json";
import arProfile from "./messages/ar/profile.json";
import arPromotions from "./messages/ar/promotions.json";
import arReconciliation from "./messages/ar/reconciliation.json";
import arRefunds from "./messages/ar/refunds.json";
import arReviews from "./messages/ar/reviews.json";
import arRewards from "./messages/ar/rewards.json";
import arSettings from "./messages/ar/settings.json";
import arSupport from "./messages/ar/support.json";
import arTicketing from "./messages/ar/ticketing.json";
import arTransactions from "./messages/ar/transactions.json";
import arWalletOperations from "./messages/ar/wallet-operations.json";
import arWallets from "./messages/ar/wallets.json";
import enBanners from "./messages/en/banners.json";
import enBookings from "./messages/en/bookings.json";
import enCancellations from "./messages/en/cancellations.json";
import enCommon from "./messages/en/common.json";
import enCustomers from "./messages/en/customers.json";
import enDefault from "./messages/en/default.json";
import enDeposits from "./messages/en/deposits.json";
import enFinance from "./messages/en/finance.json";
import enFlights from "./messages/en/flights.json";
import enKyc from "./messages/en/kyc.json";
import enNavigation from "./messages/en/navigation.json";
import enNotifications from "./messages/en/notifications.json";
import enPosts from "./messages/en/posts.json";
import enProfile from "./messages/en/profile.json";
import enPromotions from "./messages/en/promotions.json";
import enReconciliation from "./messages/en/reconciliation.json";
import enRefunds from "./messages/en/refunds.json";
import enReviews from "./messages/en/reviews.json";
import enRewards from "./messages/en/rewards.json";
import enSettings from "./messages/en/settings.json";
import enSupport from "./messages/en/support.json";
import enTicketing from "./messages/en/ticketing.json";
import enTransactions from "./messages/en/transactions.json";
import enWalletOperations from "./messages/en/wallet-operations.json";
import enWallets from "./messages/en/wallets.json";

export const messageScopes = [
  "common",
  "navigation",
  "default",
  "finance",
  "bookings",
  "flights",
  "ticketing",
  "cancellations",
  "refunds",
  "customers",
  "support",
  "transactions",
  "wallets",
  "wallet-operations",
  "deposits",
  "reconciliation",
  "rewards",
  "profile",
  "notifications",
  "banners",
  "settings",
  "reviews",
  "posts",
  "kyc",
  "promotions",
] as const;

export type MessageScope = (typeof messageScopes)[number];

export const messages: Record<Locale, AbstractIntlMessages> = {
  en: {
    common: enCommon,
    navigation: enNavigation,
    default: enDefault,
    finance: enFinance,
    bookings: enBookings,
    flights: enFlights,
    ticketing: enTicketing,
    cancellations: enCancellations,
    refunds: enRefunds,
    customers: enCustomers,
    support: enSupport,
    transactions: enTransactions,
    wallets: enWallets,
    "wallet-operations": enWalletOperations,
    deposits: enDeposits,
    reconciliation: enReconciliation,
    rewards: enRewards,
    profile: enProfile,
    notifications: enNotifications,
    banners: enBanners,
    settings: enSettings,
    reviews: enReviews,
    posts: enPosts,
    kyc: enKyc,
    promotions: enPromotions,
  },
  ar: {
    common: arCommon,
    navigation: arNavigation,
    default: arDefault,
    finance: arFinance,
    bookings: arBookings,
    flights: arFlights,
    ticketing: arTicketing,
    cancellations: arCancellations,
    refunds: arRefunds,
    customers: arCustomers,
    support: arSupport,
    transactions: arTransactions,
    wallets: arWallets,
    "wallet-operations": arWalletOperations,
    deposits: arDeposits,
    reconciliation: arReconciliation,
    rewards: arRewards,
    profile: arProfile,
    notifications: arNotifications,
    banners: arBanners,
    settings: arSettings,
    reviews: arReviews,
    posts: arPosts,
    kyc: arKyc,
    promotions: arPromotions,
  },
};
