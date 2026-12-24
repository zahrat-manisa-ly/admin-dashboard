import { dinarDecimals, formatScaled, parseScaled } from "@/app/(main)/dashboard/settings/_components/fee-rules";
import type {
  Promotion,
  PromotionCombination,
  PromotionKind,
  PromotionStatus,
  PromotionValueType,
  PromotionWrite,
} from "@/lib/api/types/promotions";

//--------limits----//
export const maxNameLength = 120;
export const maxCustomers = 1000;
export const maxGroups = 100;
const maxValue = 10_000_000;
const maxUses = 2_147_483_647;

/**
 * The API does not say whether 10% is sent as 10 or 1000. Until the backend confirms it, a percentage promotion can be
 * saved but not activated, and its value is shown and sent as it is.
 */
export const percentageUnitConfirmed = false as boolean;
//-------end-limits----//

//--------form-values----//
export interface PromotionForm {
  kind: PromotionKind;
  name: string;
  code: string;
  status: PromotionStatus;
  valueType: PromotionValueType;
  value: string;
  combination: PromotionCombination;
  minimum: string;
  maximumDiscount: string;
  totalLimit: string;
  perCustomerLimit: string;
  startsAt: string;
  endsAt: string;
  /** False means no customer or group is chosen, whatever the lists below still hold. */
  targeted: boolean;
  customerIds: string[];
  groupIds: string[];
}

/** Turns an API date into the local value of a `datetime-local` input. */
function toLocalInput(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

function amountText(minor: number | null) {
  return minor === null ? "" : formatScaled(minor, dinarDecimals);
}

export function toPromotionForm(promotion: Promotion | null): PromotionForm {
  return {
    kind: promotion?.kind ?? "discount",
    name: promotion?.name ?? "",
    code: promotion?.code ?? "",
    status: promotion?.status ?? "draft",
    valueType: promotion?.value_type ?? "fixed",
    value: promotion ? (promotion.value_type === "fixed" ? amountText(promotion.value) : String(promotion.value)) : "",
    combination: promotion?.combination ?? "exclusive",
    minimum: promotion?.minimum_minor ? amountText(promotion.minimum_minor) : "",
    maximumDiscount: amountText(promotion?.maximum_discount_minor ?? null),
    totalLimit: promotion?.total_limit?.toString() ?? "",
    perCustomerLimit: promotion?.per_customer_limit?.toString() ?? "",
    startsAt: toLocalInput(promotion?.starts_at ?? null),
    endsAt: toLocalInput(promotion?.ends_at ?? null),
    targeted: Boolean(promotion?.customer_ids.length) || Boolean(promotion?.group_ids.length),
    customerIds: promotion?.customer_ids ?? [],
    groupIds: promotion?.group_ids ?? [],
  };
}
//-------end-form-values----//

/** The same number means a different thing in the other type, so it is cleared. */
export function changeValueType(form: PromotionForm, valueType: PromotionValueType, original: Promotion | null) {
  const next = { ...form, valueType, value: "" };
  return next.status === "active" && isActivationLocked(next, original) ? { ...next, status: "draft" as const } : next;
}

//--------customer-rules----//
/**
 * A discount applies by itself, and the API rejects one that depends on the customer. Only a coupon can choose
 * customers or groups, or limit the uses of each customer.
 */
export function canDependOnCustomer(kind: PromotionKind) {
  return kind === "coupon";
}
//-------end-customer-rules----//

//--------activation-lock----//
/** A percentage promotion that is already active may stay active, as long as its value does not change. */
export function isActivationLocked(form: PromotionForm, original: Promotion | null) {
  if (percentageUnitConfirmed || form.valueType !== "percentage") return false;
  const alreadyActive =
    original?.status === "active" &&
    original.value_type === "percentage" &&
    parseScaled(form.value, 0, maxValue) === original.value;
  return !alreadyActive;
}
//-------end-activation-lock----//

//--------validation----//
export type PromotionField =
  | "name"
  | "code"
  | "status"
  | "value"
  | "minimum"
  | "maximumDiscount"
  | "totalLimit"
  | "perCustomerLimit"
  | "startsAt"
  | "endsAt"
  | "audience";

/** Message keys inside the `promotions` scope. */
export type PromotionErrors = Partial<Record<PromotionField, string>>;

/** An empty box is `null`; zero and anything that is not a valid number are `undefined`. */
function optionalPositive(text: string, decimals: number, max: number): number | null | undefined {
  if (!text.trim()) return null;
  const value = parseScaled(text, decimals, max);
  return value ? value : undefined;
}

/** Keeps the exact original date when the box was not changed, because the input drops the seconds. */
function readDate(text: string, original: string | null): string | null | undefined {
  if (text === toLocalInput(original)) return original;
  if (!text) return null;
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export function readPromotionForm(
  form: PromotionForm,
  original: Promotion | null,
): { errors: PromotionErrors; input: PromotionWrite | null } {
  const name = form.name.trim();
  const code = form.code.trim();
  const value = parseScaled(form.value, form.valueType === "fixed" ? dinarDecimals : 0, maxValue);
  const minimum = parseScaled(form.minimum.trim() || "0", dinarDecimals, maxValue);
  const maximumDiscount = optionalPositive(form.maximumDiscount, dinarDecimals, maxValue);
  const totalLimit = optionalPositive(form.totalLimit, 0, maxUses);
  const perCustomer = canDependOnCustomer(form.kind);
  const targeted = perCustomer && form.targeted;
  const perCustomerLimit = perCustomer ? optionalPositive(form.perCustomerLimit, 0, maxUses) : null;
  const startsAt = readDate(form.startsAt, original?.starts_at ?? null);
  const endsAt = readDate(form.endsAt, original?.ends_at ?? null);

  const errors: PromotionErrors = {};
  if (!name) errors.name = "nameError";
  if (form.kind === "coupon" && !code) errors.code = "codeError";
  if (form.status === "active" && isActivationLocked(form, original)) errors.status = "statusError";
  if (!value) errors.value = form.valueType === "fixed" ? "amountError" : "percentageError";
  if (minimum === null) errors.minimum = "minimumError";
  if (maximumDiscount === undefined) errors.maximumDiscount = "amountError";
  if (totalLimit === undefined) errors.totalLimit = "limitError";
  if (perCustomerLimit === undefined) errors.perCustomerLimit = "limitError";
  if (startsAt === undefined) errors.startsAt = "dateError";
  if (endsAt === undefined) errors.endsAt = "dateError";
  else if (startsAt && endsAt && new Date(endsAt) <= new Date(startsAt)) errors.endsAt = "endError";
  if (targeted && form.customerIds.length + form.groupIds.length === 0) errors.audience = "audienceError";

  if (
    Object.keys(errors).length > 0 ||
    !value ||
    minimum === null ||
    maximumDiscount === undefined ||
    totalLimit === undefined ||
    perCustomerLimit === undefined ||
    startsAt === undefined ||
    endsAt === undefined
  ) {
    return { errors, input: null };
  }

  return {
    errors,
    input: {
      kind: form.kind,
      name,
      // The code box is hidden for a discount, so a code the server already holds is sent back untouched.
      code: form.kind === "coupon" ? code : original?.kind === "discount" ? original.code : null,
      status: form.status,
      value_type: form.valueType,
      value,
      combination: form.combination,
      minimum_minor: minimum,
      maximum_discount_minor: maximumDiscount,
      total_limit: totalLimit,
      per_customer_limit: perCustomerLimit,
      starts_at: startsAt,
      ends_at: endsAt,
      // The form does not show offer references, so the ones already saved are sent back untouched.
      offer_refs: original?.offer_refs ?? [],
      customer_ids: targeted ? form.customerIds : [],
      group_ids: targeted ? form.groupIds : [],
    },
  };
}
//-------end-validation----//
