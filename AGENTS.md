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

- **Backend bug (open):** banner images do not load. Signed URLs use the global host `<bucket>.s3.amazonaws.com` but are signed for `eu-north-1`, so S3 answers 400 `AuthorizationQueryParametersError` ("the region eu-north-1 is wrong; expecting us-east-1"). The backend must sign against the regional endpoint `<bucket>.s3.eu-north-1.amazonaws.com` (in boto3, create the client with `region_name="eu-north-1"` and `endpoint_url="https://s3.eu-north-1.amazonaws.com"`).
- `expires_in` is currently 120 seconds, so the admin screen refetches the list about every 96 seconds. A longer lifetime would cut that traffic.
- The test data already has two banners with priority 1. Ask whether priorities must be unique.
- Banner `url` values are signed and expire after `expires_in` seconds. Never cache a banner list, or a page that renders one, longer than `expires_in`. The admin screen refetches at 80% of the shortest `expires_in` and asks for fresh URLs once when an image fails to load.
- For the public landing page, use a revalidate time shorter than `expires_in` (for example `fetch(url, { next: { revalidate: 1800 } })` when `expires_in` is 3600).
- Ask the backend to serve banners from public, permanent URLs (CDN). Banners are public, and signed URLs change on every request, which defeats browser and `next/image` caching.
- Confirm the priority order with the backend. The dashboard assumes a lower number shows first and does not handle two banners with the same priority.
- Confirm file limits with the backend. The API documents none; the dashboard allows JPG, PNG, and WebP up to 5 MB (`banners/_components/banner-rules.ts`).
- No admin list exists: the admin screen uses the public `GET /api/v1/banners`, which has no pagination. Updating a banner changes only its priority; replacing the image means deleting it and uploading a new one.
- No permission name for banners is documented, so the sidebar item has no `permission`.

### Settings (`/dashboard/settings`, `/api/v1/admin/settings`)

- Every field in the `PATCH` body defaults to `true` on the server. Always send the full settings object (see `settings/_components/setting-keys.ts`), or a field left out may switch a disabled feature back on. Ask the backend to make the PATCH truly partial.
- Ask what turning each switch off does to work already in progress (for example pending withdrawals or unpaid cash orders).
- There is no public settings endpoint, so the website and app cannot hide disabled payment methods or features yet.
- The sidebar item uses the existing `site_settings:read` permission; confirm the permission names for reading and updating settings.

## Contributions

- Use conventional commit prefixes such as `feat:`, `fix:`, `refactor:`, `docs:`, and `chore:`.
- Include screenshots for new screens and material visual changes. Include mobile and dark-theme states when relevant.
- Explain new reusable patterns or dependencies in the pull request.
- Follow `CONTRIBUTING.md` for the contribution workflow.
