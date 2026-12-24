import type { TermsDocument, TermsSection } from "@/lib/api/types/auth";
import type { Page } from "@/lib/api/types/users";

/** Contracts for the Admin terms tag. A version cannot be edited or deleted: a correction is a new version. */

//--------terms----//
/** Item inside GET /api/v1/admin/terms, and the response of the detail, create, and publish endpoints. */
export type TermsVersion = TermsDocument;

export type TermsPage = Page<TermsVersion>;

/** GET /api/v1/admin/terms. `size` allows 1 to 100. */
export interface ListTermsParams {
  page?: number;
  size?: number;
}

/**
 * POST /api/v1/admin/terms. `version` allows 1 to 50 characters. `content` needs at least one section, and every
 * section needs a title and at least one item that is not blank.
 */
export interface CreateTermsRequest {
  version: string;
  content: TermsSection[];
}
//-------end-terms----//
