/** Contracts for the Admin settings tag: /api/v1/admin/settings. */

//--------settings----//
export interface PaymentMethodSettings {
  tlync: boolean;
  cash: boolean;
}

/** GET and PATCH /api/v1/admin/settings response */
export interface PlatformSettings {
  payments: PaymentMethodSettings;
  withdrawal: boolean;
  rewards: boolean;
}

/**
 * PATCH /api/v1/admin/settings body. Every field defaults to `true` on the server, so the dashboard always
 * sends the full object to avoid re-enabling a feature that was left out.
 */
export type UpdatePlatformSettingsRequest = PlatformSettings;
//-------end-settings----//
