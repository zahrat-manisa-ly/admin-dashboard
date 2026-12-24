/** Contracts for the Wallet fees tag: /api/v1/admin/wallet/fees. */

//--------wallet-fees----//
export type FeeService =
  | "customer.transfer"
  | "order.payment"
  | "withdrawal.bank"
  | "deposit.cash"
  | "deposit.tlync"
  | "reward.to_main"
  | "reward.to_customer"
  | "reward.payout"
  | "loan.principal";

export type FeeRounding = "down" | "up" | "half_even" | "half_up";

/** Item inside GET /api/v1/admin/wallet/fees, and the PUT response. */
export interface ServiceFee {
  service: FeeService;
  operation: "transfer" | "deposit" | "withdrawal.request";
  /** False when the platform does not allow changing this fee. */
  configurable: boolean;
  /** False until a fee has been set; the four fields below are then null. */
  configured: boolean;
  version: number | null;
  /** 1000 minor units are one dinar. */
  fixed_minor: number | null;
  /** 100 basis points are 1%. */
  basis_points: number | null;
  rounding: FeeRounding | null;
}

/**
 * PUT /api/v1/admin/wallet/fees/{service} body. Fields left out fall back to server defaults (no fee), so the
 * dashboard always sends all of them.
 */
export interface UpdateServiceFeeRequest {
  /** The version that was loaded. The server rejects the change if someone else saved a newer one. */
  expected_version: number;
  fixed_minor: number;
  basis_points: number;
  rounding: FeeRounding;
}
//-------end-wallet-fees----//
