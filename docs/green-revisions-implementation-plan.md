# Web implementation plan — current green-background revisions

Updated: December 11, 2026. **Implemented locally and sandbox-tested; not deployed.**

Source: [Internal Revision](https://docs.google.com/document/d/10TXB4lwFnHZZWQMaWYxO56jLgJwclQzAqpE9xQoSqjc/edit?tab=t.o8fr1z10fnx5).
Checked the live tab's authenticated HTML export: green is `#00ff00` (`c5`).
The checked-in `Revisions _ Exegesis Project.docx` is older homepage-tab content,
with no highlights. Use the live green delta, not the earlier completed yellow
revision checklist, to determine scope.

Companion mobile plan: `app/docs/green-revisions-implementation-plan.md` in the
combined workspace. That plan covers `app/src/features/bible/` in detail.

## 1. Exact green requests

| ID | Source request | Target |
| --- | --- | --- |
| G1 | Add a Book Overview tab on chapter selection; stop inserting overview between book and chapter selection | Bible picker/reader |
| G2 | Add yearly signup for each plan with 15% discount | `/plans`, `/sower`, billing contract |
| G3 | “Correct spelling here” on Who We Are, screenshot containing “HimfirstMedia Group” | Approved public copy |

G1 appears under App Revisions; apply the equivalent optional behavior on web
for parity, without assuming identical navigation components. G3 is web-led.
Other colors are outside this plan: no voice audit, video editing, new legal
pages or launch/email work. Do not redo completed plan retirement/monthly work.

## 2. Repository gaps confirmed

### Bible

- `src/features/Bible/hooks/useBibleBookSelectionPage.ts` routes a selected
  book to `/book-overview`, not chapters.
- `useBibleReaderPage.ts` automatically redirects first-time books to overview
  using `hasSeenBookOverview`; changing only the book picker would not remove
  the forced intermediate screen.
- `pages/BibleChapterSelection.tsx`, `components/BibleChapterSelection.tsx`,
  `hooks/useBibleChapterSelectionPage.ts` already provide a standalone picker.
- `pages/BookOverview.tsx`, `components/BookOverviewContent.tsx` and
  `hooks/useBookOverview.ts` already provide overview content.

### Billing

- `src/features/Subscription/components/PlansTierStrip.tsx` is the active
  Individual/Family/Group catalogue used for public/owner flows. It hardcodes
  monthly display values and submits `interval: "month"`.
- `components/StudyPlanMembers.tsx`, `utils/seatPricing.ts` and related
  confirmations use monthly owner totals.
- A `"month" | "year"` type in `hooks/useSowerPage.ts` does not prove annual
  checkout works: backend new-purchase policy currently accepts months only.
- `hooks/usePublicPlanTiers.ts`, `types.ts`, auth landing tier types and legacy
  card helpers must be audited so no secondary surface displays stale pricing.

### Brand text

- `src/features/HimFirstMedia/pages/WhoWeAre.tsx` contains
  **“HimfirstMedia Group”** in Craig's biography and **“Him First Media Group”**
  in Tom's biography. This matches the screenshot's area.
- The green note does not state the replacement spelling explicitly. Proposed
  canonical copy: **Him First Media Group**, subject to owner confirmation.
  Limit edits to approved copy/translations; do not rename code modules.

## 3. Verified Stripe test baseline

Dashboard: [active test products](https://dashboard.stripe.com/acct_1Tp7RYIIs4gajCgJ/test/products?status=active&listId=active).
The dashboard shows sandbox/test mode. Read-only inspection, no writes.

| Product | Product ID | Existing monthly price ID / rate |
| --- | --- | --- |
| Individual | `prod_VmDN1rBa9EdrwF` | `price_1Ukex7IIs4gajCgJGB5iFA0P` — $10 |
| Family | `prod_VmDNMU4Qjbc9vS` | `price_1Ukex9IIs4gajCgJHUBbedJb` — $29 |
| Group | `prod_VmDNOoLFm3uVf9` | `price_1UkexBIIs4gajCgJ7T0Em94q` — $59 |
| Family additional member | `prod_VmDNSYNow5Kf6n` | $4.99/month |
| Group additional member | `prod_VmDNIh7MdTzQ7c` | $2.99/month |

All five products are active. Each inspected base product lists only a monthly
price; no annual base prices were shown. Family has an active test subscriber:
preserve it and use disposable new test accounts for future acceptance.
Stripe product/price IDs are identifiers, not secrets; keep API keys in ignored
environment/deployment settings, not these plans or frontend code.

### Required annual base pricing

Use integer cents: monthly × 12 × 85 / 100, rounded once if necessary.

| Plan | Annual total charged | Monthly equivalent | Annual saving |
| --- | ---: | ---: | ---: |
| Individual | $102.00 (10200 cents) | $8.50 | $18.00 |
| Family | $295.80 (29580 cents) | $24.65 | $52.20 |
| Group | $601.80 (60180 cents) | $50.15 | $106.20 |

Do not advertise these as purchasable until the API verifies real annual prices.
Display “billed yearly” and the full annual charge, not just the equivalent.

### Unresolved policy decisions — blockers to annual checkout, not to G1/G3

1. Does the discount cover additional seats? If yes, per-seat annual prices
   rounded once to cents are $50.90 Family / $30.50 Group. If not, full annual
   equivalents are $59.88 / $35.88. Get approval; do not guess.
2. Keep seat add-ons and the base price on the same cadence in the first slice.
   Do not silently mix existing monthly seat prices into yearly subscriptions.
3. Define cadence-switch effective date, prorations, cancellation/credit copy
   and existing subscriber handling. Recommended initial scope: new annual
   purchases; no forced migration of existing monthly subscribers.
4. Confirm the production Stripe account/mappings separately. Test setup is not
   permission to create live prices or charge live customers.

## 4. Implementation order

### A. Independent Bible and spelling work

1. Lock approved G3 spelling, add a regression test for both biographies, update
   the public copy and translation-source extraction; invalidate/rebuild the
   relevant UI packs so older translated copy does not override the fix.
2. Change `useBibleBookSelectionPage.ts` to open `/bible-chapters?book=…`
   directly. Retain canonical book IDs, version and intended chapter context.
3. Remove the forced first-open overview effect in `useBibleReaderPage.ts`.
   Do not fake every book as “seen”; explicitly remove compulsory navigation.
4. Add **Chapters / Book Overview** tabs under the chapter-picker header.
   Default Chapters. Reuse existing overview data/content through a presenter
   whose navigation is not tied exclusively to `/book-overview`.
5. Fetch/load overview only when requested; preserve current chapter, book,
   translation choice, chapter search, scroll, and reader resume position.
   Switching tabs must not write reading progress or silently start chapter 1.
6. Keep existing `/book-overview` links usable. From the embedded overview,
   **Choose a chapter** returns to the Chapters tab, not another interstitial.
7. Provide keyboard tab interaction, focus/selected states, responsive layouts,
   translated labels, RTL, loading/error/empty states and cached/offline behavior.

### B. Backend contract before annual purchase UI

Coordinate changes in `backend/src/modules/subscriptions/planPolicy.js`,
`monthlyPrice.js`, `controller.js`, `webhook.js`, `seats.js` plus tests:

- Remove the explicit monthly-only new-purchase restriction only for approved
  Individual/Family/Group annual prices, not retired tiers.
- Resolve/verify price by base tier **and interval**, active product, USD amount
  and matching recurring interval/count. Generalize the monthly price verifier;
  no arbitrary client-supplied price IDs, amounts or fallback annual prices.
- Extend `study-plans` and `tiers` with interval-aware base/add-on amounts,
  included seats, currency and availability. Publish actual owner cadence.
- Create new annual prices on the existing test products only after policy
  approval; preserve monthly price IDs and all existing subscriptions.
- Define canonical annual tier/interval handling rather than accidental
  `.replace(/_monthly$/, '')` inference. Audit entitlement order, shared-family/
  group owner checks, account status, admin bypass and cached tier consumers.
- Verify Checkout metadata/idempotency/session reuse include interval and seat
  quantity. Preserve intended return paths and invitation/account protections.
- Update webhooks, Stripe recovery/admin sync and seat changes for annual
  renewals, expiry, payment failure and cancellation. Never grant seats merely
  because a client returned from Checkout.
- Continue supporting old clients and monthly subscriptions; missing interval
  retains existing monthly behavior. Existing historical yearly branches are
  not proof that new annual study plans satisfy this contract.

### C. Interval-aware web UI

1. Extend `StudyPlanCatalogue` and owner/member response types.
2. Make `PlansTierStrip.tsx` read both intervals from the API. Add accessible
   Monthly / Annual selection; default Monthly for prospects.
3. Replace hardcoded monthly amounts with verified catalogue values. Distinguish
   annual charge, equivalent/month, 15% saving and annual seat unit price.
4. Preserve chosen plan/interval through login, Google callback and
   `/sower` continuation. Audit `postLoginPath`/invite links: do not drop the
   annual selection or replace invitations with unsafely trusted return URLs.
5. Send chosen interval in Checkout; never silently downgrade unavailable annual
   selection to monthly or enable annual from locally calculated display values.
6. Update owner totals, seat-delta previews and confirmations using the actual
   subscription cadence. Switching a comparison toggle must not change an
   existing subscription or make its management view appear to be annual.
7. Audit `/admin/subscriptions`, billing portal and account summaries for period
   labels. Keep shared recipients read-only and preserve private journals.
8. Preserve retired-tier rejection, current member/invite controls and Admin
   access. Review secondary/legacy pricing components without resurrecting them.

## 5. Tests and acceptance

From `web/`:

```bash
npx vitest run src/features/Bible/hooks/useBibleSelectionPages.test.tsx src/features/Bible/pages/BookOverview.test.tsx
npx vitest run src/features/Subscription
npm run typecheck
npm run build
```

Add focused tests for:

- Direct Books → Chapters and first-time reader entry without auto-overview.
- Optional tabs, back/forward/deep link, chapter/translation preservation,
  keyboard navigation, small screens, Korean/RTL and overview fetch failure.
- Who We Are approved spelling and translated source behavior.
- Three exact annual base totals, unavailable/mismatched annual prices,
  approved annual add-on arithmetic, and no misleading monthly charge copy.
- Plan/interval/invite preservation across sign-in, including Google callback.
- Owner period-aware seat confirmations; existing monthly subscriber regressions.

Backend/Stripe sandbox acceptance must additionally cover signed webhook replay
and idempotency, successful/failed payments, renewal, cancellation, expiry,
shared entitlements, owner seat changes, invite acceptance/removal, and journal
privacy. Use test clocks/disposable objects only with explicit test execution
authorization; do not edit the existing Family subscription from this audit.

## 6. Delivery and safety

1. Approve G3 spelling, annual seat policy and cadence-switch behavior.
2. Deliver/test Bible and approved spelling independently.
3. Implement/test interval-aware backend and approved sandbox prices.
4. Release compatible web/app UI only once annual availability is verified.
5. Run end-to-end sandbox checks; obtain live/store-specific approval separately.
6. Rollback can disable new annual checkout, but must retain validation and
   entitlements for any already-paid annual subscriptions.

No feature implementation, Stripe writes, purchases, deployment or live rollout
is performed by this planning task. Android size optimization is separately
committed in app as `fd68b391`; emulator runtime acceptance remains pending.

### Execution checklist

- [x] Confirm brand spelling and annual billing policies.
- [x] Implement/test Book Overview as an optional chapter-picker tab.
- [x] Apply approved Who We Are spelling and register translation source copy.
- [x] Implement/test backend cadence support and approved annual test prices.
- [x] Implement/test verified annual web catalogue, checkout and owner totals.
- [ ] Complete sandbox acceptance and approved cross-platform rollout.

### Execution results

The sections above preserve the planning-time inventory. The user subsequently
approved **Him First Media Group**, and 15% off annual additional seats as well
as base plans. Annual purchases are for new subscriptions; existing subscribers
continue through billing management without an automatic migration.

Five annual prices were added to existing products in test account
`acct_1Tp7RYIIs4gajCgJ`:

| Environment key | Test price ID | Annual amount |
| --- | --- | ---: |
| `STRIPE_INDIVIDUAL_YEARLY_PRICE_ID` | `price_1UlMhgIIs4gajCgJc19WIz7e` | $102.00 |
| `STRIPE_FAMILY_YEARLY_PRICE_ID` | `price_1UlMhhIIs4gajCgJoniVIKU4` | $295.80 |
| `STRIPE_GROUP_YEARLY_PRICE_ID` | `price_1UlMhiIIs4gajCgJmulwYrQE` | $601.80 |
| `STRIPE_FAMILY_EXTRA_MEMBER_YEARLY_PRICE_ID` | `price_1UlMhiIIs4gajCgJSq01xPtt` | $50.90 |
| `STRIPE_GROUP_EXTRA_MEMBER_YEARLY_PRICE_ID` | `price_1UlMhjIIs4gajCgJA1NZe2du` | $30.50 |

These historical test mappings were superseded by the new sandbox and live
catalogs. See `backend/docs/stripe-test-live-setup.md` for the current accounts,
pricing, and cutover status. No existing subscriptions were changed or archived.

- Web typecheck and production build passed. **145 focused tests passed** across
  36 Bible, Subscription, Auth and entitlement suites
  (`/tmp/opencode/green-web-tests.log`).
- Browser smoke checks on localhost verified annual cards while an existing
  monthly owner's totals stayed monthly, direct Exodus chapters, optional
  overview content, and returning to/selecting a chapter.
- Backend focused subscription/gating suite: **74 tests passed**.
  `scripts/verify-annual-stripe-test.mjs --run`, with an explicitly configured
  disposable localhost `E2E_DATABASE_URL`, passed actual test-mode Checkout
  total validation ($397.60 for Family plus two seats), successful test payment,
  signed webhook replay/idempotency, annual tier/expiry/capacity persistence,
  inherited member access, prorated seat addition, scheduled cancellation
  preserving access, and final cancellation revoking access.
  Test customer/subscription/Checkout and local test users were cleaned up.
- UI-pack extraction/check passed; added source keys use the established
  translation workflow. Per-language visual/output acceptance remains pending.
- Broader web run: **120 suites passed, 1 failed** (677 tests passed, 1 failed),
  in `src/components/ui/date-picker.test.tsx`.
- Broader backend run: **104 suites passed, 3 failed**; failures in reader-stream
  routes, translation detect limits and invitation-email logo expectations.
  These files were not changed for this feature. Full suites are not claimed
  green.
- Remaining acceptance: annual renewal/failed-payment sandbox scenarios,
  full language/offline/mobile-device checks, store payment compliance, and
  production cutover and live payment validation. No push or deployment was performed.
