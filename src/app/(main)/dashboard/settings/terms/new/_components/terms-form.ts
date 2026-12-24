import type { TermsSection } from "@/lib/api/types/auth";
import type { CreateTermsRequest, TermsVersion } from "@/lib/api/types/terms";

export const termsListPath = "/dashboard/settings?tab=terms";
export const maxVersionLength = 50;

//--------terms-draft----//
/** The ids exist only on this screen, so rows keep their text when another row is removed. */
export interface DraftItem {
  id: number;
  text: string;
}

export interface DraftSection {
  id: number;
  title: string;
  items: DraftItem[];
}

let lastDraftId = 0;

export function newDraftItem(text = ""): DraftItem {
  lastDraftId += 1;
  return { id: lastDraftId, text };
}

export function newDraftSection(section?: TermsSection): DraftSection {
  lastDraftId += 1;
  const items = section?.items.map((item) => newDraftItem(item)) ?? [];
  return { id: lastDraftId, title: section?.title ?? "", items: items.length > 0 ? items : [newDraftItem()] };
}

/** Starts from the text of an existing version, or from one blank section. */
export function draftFrom(source: TermsVersion | null): DraftSection[] {
  const sections = source?.content.map((section) => newDraftSection(section)) ?? [];
  return sections.length > 0 ? sections : [newDraftSection()];
}

/** Returns the request body, or null when a required text is blank. */
export function toTermsRequest(version: string, sections: DraftSection[]): CreateTermsRequest | null {
  const content = sections.map((section) => ({
    title: section.title.trim(),
    items: section.items.map((item) => item.text.trim()),
  }));
  const complete = content.every((section) => section.title && section.items.every(Boolean));
  return version.trim() && complete ? { version: version.trim(), content } : null;
}
//-------end-terms-draft----//
