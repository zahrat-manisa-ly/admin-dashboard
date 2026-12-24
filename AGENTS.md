# AGENTS.md

## Project overview

Studio Admin is a responsive admin dashboard built with Next.js 16, React 19, TypeScript, Tailwind CSS v4, and shadcn/ui.

This repository uses the shadcn `radix-nova` style. The shadcn CLI reports `base: "radix"`, which refers to Radix UI. Always inspect the local components in `src/components/ui/` because individual wrappers may use different primitives.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## shadcn skill

Use the shadcn skill for all work involving shadcn/ui components, styling, composition, registries, presets, or `components.json`.

If the skill is not available, install it with:

```bash
npx skills add shadcn/ui
```

The skill contains the component, styling, composition, accessibility, and CLI rules. Do not duplicate those rules here. Always inspect the local component source before using it.

Do not modify files inside `src/components/ui/` or `src/components/calendar/`. Keep these components intact and apply styling or customization where they are used.

After every shadcn block or page install, keep a single route for that screen. The CLI often adds a numbered preview such as `src/app/forgot-password-07/page.tsx`. Use the product route instead, for example `src/app/forgot-password/page.tsx`, and delete the preview page. The installed block may stay under `src/components/shadcn-studio/`; do not leave two `page.tsx` files that render the same screen.

## Setup

This project uses npm.

```bash
npm install
npm run dev
```

Available commands:

```bash
npm run build
npm run lint
npm run format
npm run check
npm run check:fix
npm run generate:presets
```

There is currently no automated test command. Run build, lint, check, or other validation commands only when the user explicitly requests that validation.

## Co-location-based structure

Keep feature code close to the route that owns it.

- Dashboard routes: `src/app/(main)/dashboard/<screen>/page.tsx`
- Screen-specific components, data, and schemas: `src/app/(main)/dashboard/<screen>/_components/`
- Shared dashboard components: `src/app/(main)/dashboard/_components/`
- Shared application components: `src/components/`
- Local shadcn components: `src/components/ui/`
- Shared hooks and utilities: `src/hooks/` and `src/lib/`
- Theme presets: `src/styles/presets/`

Keep a component inside its route until it is reused by another feature. Do not move screen-specific code into a shared directory preemptively.

## Creating or extending a screen

1. Inspect the closest current screen before writing code. Finance, Infrastructure, CRM, and Analytics are useful references. Do not use routes under `(legacy)` as references for new screens unless maintaining a legacy route.
2. When reproducing a UI from a screenshot or image, follow its visual direction closely, including layout, hierarchy, spacing, component structure, and important details. Implement it with the project's existing components and semantic theme tokens rather than copying raw color values. If the design needs a color that is not available through the existing theme tokens, or the user explicitly requests a non-theme color, use a named color from Tailwind's default palette. Do not use arbitrary hex, RGB, HSL, or OKLCH values.
3. Reuse the existing dashboard shell, local components, layout controls, and theme tokens.
4. Break each new page into focused components inside the route's `_components/` directory. Keep `page.tsx` small and focused on composing those pieces.
5. Keep `page.tsx` as a Server Component by default. Move interactive or browser-dependent code into a dedicated Client Component.
6. Add the screen to `src/navigation/sidebar/sidebar-items.ts` when it should appear in the dashboard navigation.
7. Decide the information hierarchy before choosing widgets. Let the content determine the page structure.
8. Keep the established visual rhythm where it fits: compact spacing, clear typography hierarchy, responsive action rows, and grids that collapse cleanly on smaller screens.
9. Widget selection is not a fixed formula. Try different arrangements of cards, resource rows, meters, charts, tabs, empty states, and actions, then keep the version that communicates the content clearly and feels consistent with the project.
10. Match nearby screens in card density, borders, radius, spacing, content width, and responsive behavior.
11. Use semantic theme tokens so new screens work with light mode, dark mode, and the existing theme presets.
12. Handle relevant loading, empty, error, disabled, and overflow states.
13. Keep screens accessible with semantic HTML, keyboard support, visible focus states, labels, and appropriate ARIA attributes.

## Languages

Every new page must support English and Arabic. Do not leave user-facing text hardcoded in the page.

1. Add the same keys to both `src/i18n/messages/en/<scope>.json` and `src/i18n/messages/ar/<scope>.json`. Reuse an existing scope when the page belongs to it. Create a new pair of JSON files only when no scope fits.
2. Register a new scope in `src/i18n/messages.ts` (`messageScopes` and both `en` and `ar` message maps).
3. For a dashboard route whose locale follows the path, add its segment to `translatedPaths` in `src/i18n/locale.ts`.
4. Render copy with `<T id="scope.key" />` from `@/i18n/t`, or `t("scope.key")` from `useI18n()`.

## Code conventions

When adding or editing application code, wrap each logical section with a start comment and a matching end comment:

```ts
//--------header-------//
//-------end-header----//

//--------fetch-data----//
//-------end-fetch-data----//
```

Use one short lowercase name. Separate words with a hyphen. The end comment prefixes that same name with `end-`. Inside JSX, keep the same text in a block comment: `{/* //--------fetch-data----// */}`. Do not add these comments inside `src/components/ui/` or `src/components/calendar/`.

- TypeScript strict mode is enabled. Use precise types and avoid `any`.
- Use the existing `@/` import aliases.
- Follow the Biome configuration: double quotes, semicolons, two-space indentation, sorted imports, and a 120-character line width.
- Avoid unnecessary dependencies.
- Keep changes focused and do not refactor unrelated files.

## Open API notes

Pending questions and known limits of the backend API. Remove an item once it is resolved.

### Banners (`/dashboard/banners`, `GET /api/v1/banners`, `/api/v1/admin/banners`)

- Banner `url` values are now public, permanent S3 URLs (`https://s3.eu-north-1.amazonaws.com/<bucket>/banners/<file>`) and `expires_in` is `null`. The admin screen does not refetch on a timer while every `expires_in` is `null`; if the backend ever returns a number again, it refetches at 80% of the shortest one. It asks for fresh URLs once when an image fails to load.
- Confirm the priority order with the backend. The dashboard assumes a lower number shows first and does not handle two banners with the same priority.
- Confirm file limits with the backend. The API documents none; the dashboard allows JPG, PNG, and WebP up to 5 MB with a 16:9 aspect ratio (±1%), checked in the browser before upload (`banners/_components/banner-rules.ts`). Ask the backend to enforce the same ratio.
- No admin list exists: the admin screen uses the public `GET /api/v1/banners`, which has no pagination. Updating a banner changes only its priority; replacing the image means deleting it and uploading a new one.
- No permission name for banners is documented, so the sidebar item has no `permission`.

### Settings (`/dashboard/settings`, `/api/v1/admin/settings`)

- Every field in the `PATCH` body defaults to `true` on the server. Always send the full settings object (see `settings/_components/setting-keys.ts`), or a field left out may switch a disabled feature back on. Ask the backend to make the PATCH truly partial.
- Ask what turning each switch off does to work already in progress (for example pending withdrawals or unpaid cash orders).
- There is no public settings endpoint, so the website and app cannot hide disabled payment methods or features yet.
- The screen has four tabs kept in the address (`?tab=payments|fees|terms|rewards`). Rewards moved here from `/dashboard/rewards`, which now redirects, so reward rules also need `site_settings:read`.
- The sidebar item uses the existing `site_settings:read` permission; confirm the permission names for reading and updating settings.

### Service fees (`/dashboard/settings?tab=fees`, `/api/v1/admin/wallet/fees`)

- The API stores fees as `basis_points` (100 = 1%) and `fixed_minor` (1000 = 1 LYD). The screen shows percent and dinars and converts on save (`settings/_components/fee-rules.ts`).
- `PUT` needs `expected_version`; the screen sends the version it loaded, and reloads the list on `409`. Confirm that a version conflict returns `409`. The other fields default to no fee, so always send all of them.
- Confirm that the percentage and the fixed amount are added together when both are set, and whether a change affects operations already in progress.
- A service with `configurable: false` or no `version` is read-only. Ask how to set the first fee when `version` is null.
- No permission name for fees is documented.

### Terms (`/dashboard/settings?tab=terms`, `/api/v1/admin/terms`)

- There is no update or delete, so a correction is a new version. New versions are written on `/dashboard/settings/terms/new`, and `?from=<id>` starts from the text of an existing version.
- `published_at` is required on every version, and only `is_current` shows the state. The screen says "Published" only for the current version and shows a neutral date for the rest. Ask what `published_at` means before a version is published, and whether creating a version publishes it.
- Ask whether publishing makes customers accept the terms again, and whether an old version can be published again. The screen offers publishing for every version that is not current.
- The text has no language field. Ask how Arabic and English text should be stored.
- There is no search or sorting, and the order of the list is not documented.
- No permission name for terms is documented.

### Reviews (`/dashboard/reviews`, `/api/v1/admin/reviews`)

- Reviews return only `user_id` and `reviewed_by`. The backend will add the names later; the screen already reads `user_name` and `reviewed_by_name` from the review. Until they arrive, the review row shows the word "Customer" and the details show `-`. Confirm these field names, and do not load names from the users endpoints.
- Ask whether a new review is visible or hidden by default.
- The list filters only by `visible`. There is no search, score filter, sorting, or average score.
- No permission name for reviews is documented, so the sidebar item has no `permission`.

### Identity verification (`/dashboard/kyc`, `/api/v1/admin/kyc/reviews`)

- The backend will add the customer name and the name of the admin who decided. The screen already reads `user_name` and `reviewed_by_name` from the review and shows `-` until they arrive. Confirm these field names, and do not load names from the users endpoints.
- The list always filters by one status (default `pending`). There is no "all" option, search, sorting, or endpoint for a single review.
- `reason` is optional in the API. The dashboard requires it when rejecting (up to 500 characters). Confirm whether the customer sees it.
- Ask whether a decision can be changed later and whether a rejected customer can submit again. The screen offers a decision only for `pending` reviews.
- Document links are signed and expire. They refresh at 80% of `expires_in` and leave the query cache when the review closes. Accepted file types are not documented; anything the browser cannot show as an image is offered as a link.
- No permission name for KYC is documented, so the sidebar item has no `permission`.

### Posts (`/dashboard/posts`, `GET /api/v1/posts`, `/api/v1/admin/posts`)

- Do not add post comments. The API still documents them, but the backend is removing them.
- No admin list exists: use the public `GET /api/v1/posts`, which has pagination only (no search or sorting).
- `body` is GitHub Flavored Markdown. Render it with `posts/_components/markdown-content.tsx`, which never renders raw HTML. The website and app must render the same format.
- Ask whether posts need separate Arabic and English text. There is no image upload for posts; images are added by URL.
- No permission name for posts is documented, so the sidebar item has no `permission`.

### Promotions (`/dashboard/promotions`, `/api/v1/admin/promotions`, `/api/v1/admin/promotion-groups`)

- Confirm the unit of `value` for `percentage` (is 10% sent as 10 or 1000?). Until then the screen shows and sends the raw number, and a percentage promotion cannot be activated. Once confirmed, set `percentageUnitConfirmed` in `promotions/_components/promotion-form.ts` and update the value input, its messages, and `usePromotionFormat`.
- A `fixed` value is treated as minor units (1000 = 1 LYD), like the `_minor` fields and the service fees. Confirm this.
- `PUT` replaces the whole promotion or group and there is no version check. Always send every field. The promotion form loads a fresh copy before editing; groups have no detail endpoint, so their form uses the list copy.
- The API rejects a `discount` that depends on the customer (`Automatic discounts cannot depend on the customer.`); it was seen with `per_customer_limit`. The form offers customers, groups, and the per-customer limit only for a coupon (`canDependOnCustomer`). This rule is not in the API docs, so ask for any other rules between fields.
- Ask for the format of `offer_refs` and an endpoint that lists offers. Until then the form does not show them: a new promotion sends an empty list, and an edit sends back the saved ones.
- Ask whether empty `customer_ids`, `group_ids`, and `offer_refs` mean everyone and every offer, and how customers and groups combine. The summary step warns about this when no customer is chosen.
- The dashboard requires `code` for a coupon; the API does not. Confirm its format, letter case, and uniqueness.
- Saved customers are returned as ids only. The picker shows names for the customers on the visible page and those just picked, and the id for the rest.
- There is no delete, search, sorting, or status filter, and `usage` comes only with the detail endpoint.
- No permission name is documented. The sidebar item keeps the existing `coupons:read`; the customer picker also needs access to the customers list.

## Contributions

- Use conventional commit prefixes such as `feat:`, `fix:`, `refactor:`, `docs:`, and `chore:`.
- Include screenshots for new screens and material visual changes. Include mobile and dark-theme states when relevant.
- Explain new reusable patterns or dependencies in the pull request.
- Follow `CONTRIBUTING.md` for the contribution workflow.
