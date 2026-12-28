# Account onboarding and reader setup

## Three-path reader setup (December 2026)

Verified readers enter `method`, which now presents a personalized welcome and three paths. The mobile `journey` components and web `ReaderJourney` persist selections by account. Existing drafts already on the legacy pathway, study or rhythm screens can still finish that flow. Deferral retains the current step.

| Path | Authenticated POST | Completion |
| --- | --- | --- |
| Independent | `/exegesis/setup-reading` | Starting passage and preferences; no study session |
| Reading plan | `/reading-plans/start` with `setup` | Existing tier check, enrollment, first unfinished assignment and preferences |
| Guided Lab | `/exegesis/start` with `completeLabSetup` and `setup` | First session and preferences together |

All three submit `expectedUserId`. `/exegesis/setup-status` returns the first Lab session ID or a `readingPath` of `read` or `plan`. Finishing “Read on my own” completes onboarding and opens the Bible on later sign-ins without creating a Lab session. A plan-only choice opens the plan for this visit; Lab setup resumes at the next login unless paused. Starting the guided Lab upgrades the reading record atomically without deleting plan progress or Bible positions. Reading plans use assignment numbers, not chapter counts: one assignment can span several chapters. Mobile schedules device reminders; the web reminder timer operates while the app is open. Notification permissions are requested on opt-in.

Deploy the Prisma migrations `20261228000000_reader_setup_paths` and `20261228010000_starter_readings` and regenerate the Prisma client before releasing the new clients. The second migration only adds missing starter plan IDs, preserving existing published content.

Email verification returns `setupCompleted`. An unfinished reader resumes the draft for that account ID. If there is no draft, a confirmed unfinished status creates one, including on an existing installation. A paused setup waits for the reminder. On web, a conflicting setup submission reconciles against the signed-in account's status before leaving onboarding.

Bible positions and reading-plan reflection drafts are stored locally by account ID. Unscoped drafts are not imported because their owner cannot be determined. Quiz grading uses `/reading-plans/submit-answer`; assignment previews do not contain the answer key.

## Historical reference: previous four-step design and port notes

This document records the onboarding behavior now implemented in `app/` and
`backend/`, and the plan for porting the same journey to `web/`. The web flow
is available at `/onboarding`, with `/register` as its account entry point.
Study reminder preferences are saved locally; the web app does not schedule
study notifications.

Sources of truth:

- `../../app/docs/onboarding/ONBOARDING_LAB_IMPLEMENTATION_PLAN.md` — approved
  journey and acceptance criteria.
- `../../app/docs/onboarding/ONBOARDING_LAB_FLOW_DIAGRAM.md` — current/target
  flow and gap matrix.
- `../../app/docs/onboarding/five short onboarding screens .pdf`,
  `Exegesis lab workflow .pdf`, and the five reference screenshots — visual and
  content direction.
- The shipped app/backend code and regression tests listed in §3 and §6.

Terminology used here:

- **Account onboarding** — the five signup/verification steps (`join` screen).
- **Lab onboarding** — the four study-setup steps (`method`, `pathway`, `study`,
  `rhythm`) that follow account verification/sign-in.

---

## 1. What changed in the app

### 1.1 Account onboarding

1. **One resumable state machine.** `ONBOARDING_SCREENS` is
   `join → method → pathway → study → rhythm`; `ACCOUNT_STEPS` is
   `details → email → photo → password → verify`. The five account steps are:

   | Step | Decision | Behavior |
   | --- | --- | --- |
   | `details` | Name, email, terms/privacy acknowledgement | Email availability is checked only; no account is created and no code is sent. |
   | `email` | Review the address | No code is sent at this step. |
   | `photo` | Choose or skip a profile picture | Optional; kept in private app files until verification. |
   | `password` | Password and confirmation | Account is created and the verification code is sent here. |
   | `verify` | Enter the code, sign-in fallback | On success the saved photo is uploaded. |

2. **Passwords and verification codes are never persisted.** Cold start
   restores the active step and non-secret fields only.

3. **Account-keyed drafts and completion.** Drafts are stored per backend
   account ID (`@auth:lab-setup:v2:<id>:draft`), completion/first-session ID in
   `@auth:lab-setup:v2:<id>:session`, with an email-keyed legacy completion
   cache (`@auth:onboarding-completed:v1:<email>`) and the old global draft key
   (`@auth:onboarding:v1`) retained only for migration. A legacy draft is
   migrated only when its owner email matches the signed-in account and it is
   not already completed.

4. **Sanitization on load.** `sanitizeOnboardingState()` treats persisted data
   as untrusted: it validates screen names, registration steps, MIME type,
   pathway/frequency/depth enums, reminder day/time ranges, passage
   book/chapter/verse values, and rebuilds the passage `reference` string.
   Updates are serialized through a queue so a step cannot overwrite choices
   saved by another step.

5. **Backend reconciliation at sign-in and launch.**
   `syncOnboardingCompletion()` posts to `POST /exegesis/setup-status` with the
   *current login's* token and `expectedUserId`. A `200` with a matching
   `userId` and a first-session ID marks setup complete; `firstSessionId: null`
   clears the cache; a timeout, older server, or account switch leaves the
   local cache intact. `useLogin.getDestination()` runs this before choosing
   the destination, so a completed account is never reopened at Welcome.

6. **Resume guards.** `shouldResumeOnboarding()` /
   `shouldResumeOnboardingAtLaunch()` reopen an unfinished draft only for the
   same account; a signed-in account never reopens the email verification
   screen. Deferred Lab drafts resume through the reminder rather than at cold
   start. Signing out no longer wipes completion caches; account switching
   cannot load another account's draft.

7. **Deferral and reminder.** Every Lab step can be skipped after account verification (`LAB_SETUP_PAUSE_MS` =
   10 minutes). A mounted `LabSetupReminder` watches navigation/AppState and
   automatically resumes the saved step after the pause and a 15-second countdown
   (`LAB_SETUP_RESUME_MS`). It never prompts on Welcome, pathway help, reminder
   settings, Lab, or the study screen.

### 1.2 Lab onboarding

1. **Method** explains Look → Listen → Learn → Abide → Apply.
2. **Pathway** offers Reading Plan, Book by Book, Topical Study, and Bible
   Survey, plus an optional "Help me choose" screen
   (`pathwayHelp/*`) backed by localized copy and a service.
3. **Study** is API-backed: `POST /exegesis/catalog` supplies seeded studies
   with `pathway`, `title`, `purpose`, `scope`, `firstPassage`, sessions and
   completion/in-progress positions. Three bundled Book by Book starters are a
   fallback when the API is unavailable. A custom book → chapter → verse/range
   picker (`LabCustomPassagePicker`) is also available.
4. **Rhythm** collects frequency (three days / five days / daily / own
   schedule), depth (brief / standard / deeper), reminder days/minutes, and a
   "skip reminders" choice. `reminderPreferences.ts` derives days from
   frequency (`three-days` → Mon/Wed/Fri, `five-days` → weekdays, `daily` →
   every day; `own-schedule` → none) and validates persisted drafts.
5. **Completion is only recorded after the first session starts.** `completeOnboarding()`
   writes the `firstSessionId`, clears the registration/photo/defer fields,
   stamps `completedAt`, and caches completion by account ID. A guest/exit
   route does not mark setup complete.
6. **First session routing.** `useLogin` and the signup flow route a completed
   account to the Bible/app; beginning onboarding opens the exact chosen
   passage in Lab **Look**, not a generic picker or an unrelated active
   session.
7. **Lab reminders** are opt-in and device-local; permission is requested only
   when a schedule is applied. Reminders can be changed or turned off in
   `Lab Home → Lab study reminders` without resetting progress.

### 1.3 Related Lab, Ledger and access changes

- All five stages persist their artifacts (including intentional empty values)
  through stage/draft endpoints; Abide is no longer terminal. The client
  requests completion only after Apply saves successfully, and a queued offline
  acknowledgment is never shown as confirmed completion.
- The Lab session archive (`src/features/lab/sessionArchive/*`) renders saved
  work; card previews no longer show a raw `Selected Verse:` label, fall back
  through stage notes and `abideTruth`, and detail sections use "Study session"
  rather than "Journal entry".
- Backend `ledgerArtifacts` renders structured Lab fields as prose
  (`jsonValue`, `artifactText`, `lookAnswersText`, `highlightText`,
  `selectionText`) — raw JSON is never shown in a Ledger entry. Ledger saves
  stay private by default and use `sourceSessionId` for idempotency.
- Subscription truth is the linked Stripe customer/subscription metadata, not
  the login email. The backend reconciles a linked customer at sign-in,
  restores entitlement (`legacy_sower_monthly`, expiry), returns
  `already_subscribed` / `billing_action_required` conflict reasons, and ignores
  cancellation of old unlinked subscriptions. Lab and Ledger are free for
  signed-in accounts; guests keep Bible reading. The app gate and
  `useSubscription` use expiry-aware `hasSubscriptionAccess`.

---

## 2. Backend contract used by onboarding

| Endpoint | Purpose | Request / response notes |
| --- | --- | --- |
| `POST /auth/check-email-availability` | Step 1 availability | Email trimmed/lowercased; no account created. |
| `POST /auth/register` (+ code send) | Step 4 account creation | Password/code never cached on device. |
| `POST /auth/verify-account` | Step 5 verification | Establishes the session for the optional photo upload. |
| `POST /exegesis/catalog` | Pathway catalog | Returns ready studies with `firstPassage` and progress positions. |
| `POST /exegesis/start` | Create first session | Rejects a mismatched `expectedUserId` (409); explicit new vs. exact-passage continue. |
| `POST /exegesis/setup-status` | Reconcile completion | Body `{ expectedUserId }`; returns `{ userId, firstSessionId }` (`null` when not set); `409` if the signed-in account changed. |
| `POST /exegesis/s1/progress` etc. | Stage drafts | Persist every stage artifact, including intentional clears. |
| `POST /exegesis/s1/complete` | Explicit completion | Only after Apply persistence succeeds. |
| `POST /exegesis/s1/ledger` | Optional Ledger save | Private by default, `sourceSessionId` idempotency. |

Only signed-in accounts may call Lab/Ledger endpoints; ownership is enforced
server-side. The `setup-status` guard uses the authenticated user ID, never a
client-supplied identity without comparison.

---

## 3. File map of the changes

### App

- `src/features/auth/onboarding/types.ts` — state contract and enums.
- `src/features/auth/onboarding/services/onboardingService.ts` — storage keys,
  sanitization, resume rules, backend reconciliation, completion.
- `src/features/auth/onboarding/hooks/useOnboarding.ts`, `useOnboardingAccount.ts`
  — step transitions, registration, verification, Lab setup, deferral.
- `src/features/auth/onboarding/screens/OnboardingScreen.tsx`,
  `screens/OnboardingSteps.tsx`, `components/OnboardingComponents.tsx`,
  `theme.ts`, `data.ts` — five screens, shell, progress indicator, styles, copy.
- `src/features/auth/onboarding/pathwayHelp/*` — optional help screen.
- `src/features/auth/onboarding/components/LabSetupReminder.tsx` — deferred
  resume prompt.
- `src/features/auth/hooks/useLogin.ts`, `src/component/navigations/AppNavigation.tsx`
  — sign-in routing, setup-status check, reminder mount, logout behavior.
- `src/features/lab/reminderSettings/*` — reminder preferences, UI, service.
- `src/features/lab/sessionArchive/*`, `src/features/ledger/components/LedgerEntryCard.tsx`
  — archived sessions and prose Ledger rendering.
- `src/features/lab/components/LabCustomPassagePicker.tsx`,
  `src/features/lab/LabFlowScreen/*` — custom passage and five-stage flow.
- `src/common/AppContext.tsx`, `src/hooks/useSubscription.ts`,
  `src/reusable/SubscriptionGate/SubscriptionGate.tsx`,
  `src/features/subscription/hooks/useSowerScreen.ts` — entitlement state.
- `src/reusable/KeyboardAwareScroll.tsx`, `src/hooks/useKeyboardInset.ts` —
  keyboard-aware scrolling used by the forms above.

### Backend

- `src/modules/exegesis/service.js`, `controller.js`, `route.js`, `catalog.js`
  — setup status, account guards, catalog, stage lifecycle, prose artifacts.
- `src/modules/subscriptions/controller.js`, `webhook.js` — Stripe
  reconciliation and conflict handling.
- `src/middlewares/gating.middleware.js` — signed-in Lab/Ledger access.
- Regression tests under `src/modules/exegesis/__tests__/` and
  `src/modules/subscriptions/`.

---

## 4. Current web state and gaps

The web app is Vite 5 + React 18 + TypeScript 5.8, `react-router-dom` 7,
axios, Firebase/Supabase, Tailwind/shadcn, Vitest (jsdom) and Playwright. State
is React context plus feature hooks — there is no Redux/Zustand store.

### Existing auth and routing

- `src/App.tsx` — provider order and `AppRoutes`; routes are keyed by
  `userInfo?.token || (isGuest ? 'guest' : 'anonymous')` so identity changes
  remount the tree. `RoleAwareRoot` sends guests to `/bible-reader`,
  anonymous visitors to `Landing`, forced-password users to
  `/force-change-password`, admins to the admin dashboard, and everyone else to
  `UserDashboard`.
- `src/components/Routes/routes.ts` — central route config (`isProtected`,
  `adminOnly`, `allowGuest`, layout flags). Lab routes are protected and not
  guest-allowed: `/lab-home`, `/bible-study`, `/lab-review`. Session IDs and
  passage references travel in router state.
- `src/components/ProtectedRoute.tsx` — guest/admin/forced-password guard.
- `src/contexts/AuthContext.tsx`, `src/contexts/authContextStore.ts` —
  `AuthProvider` with `userInfo`, `isGuest`, `subscriptionTier`,
  `accessExpiresAt`, `fetchSubscriptionStatus`, `logout`, `startGuest`.
  Storage: `localStorage.auth_token`, `localStorage.user_data`,
  `localStorage.subscription_data`, `sessionStorage.exegesis-guest-session`.
- Auth pages/hooks under `src/features/Auth/pages/` and
  `src/features/Auth/hooks/`: `Login`, `Register`, `GoogleRegister`,
  `VerifyAccount`, `ForgotPassword`, `ForceChangePassword`. Web registration is
  four steps (`registration.ts`: Your profile → Account details → Secure
  account → Verify email) and has no email availability check.
- `src/features/Auth/registration.ts` — `finishRegistration()` persists the
  returned user/token and uploads the photo; a photo failure does not roll back
  account creation.

### Existing Lab setup

- `src/features/Lab/components/LabHomeOnboarding.tsx` — a three-card modal
  with dots and skip/next controls; not a state machine.
- `src/features/Lab/hooks/useLabHome.ts` — `showOnboarding` is true unless
  `localStorage["lab_onboarding_dismissed"]` is set; `dismissOnboarding()`
  writes that flag.
- `src/features/Lab/constants.ts` — `STAGE_ORDER` has five stages,
  `STAGE_META` only four, `ONBOARDING_STEPS` has three cards but says
  "4-step"; Lab copy elsewhere says "4-stage" vs "5-stage".
- `src/features/Lab/pages/LabHome.tsx` — tutorial sits inside
  `LabHomeWorkspace`, which wraps children in `Gate` (default tier
  `legacy_sower`), even though backend Lab routes require authentication only.
- `src/features/Lab/pages/LabFlow.tsx` / `hooks/useLabFlow.ts` — session and
  stage actions, but `startSession` omits `createNew`, `expectedUserId`,
  `labStudyId`, and `labStudyPosition`.
- `src/services/exegesisApi.ts` — newer session API (`start`, `current`,
  `history`, `:id`, `:id/:stage`, `:id/progress`, `:id/abandon`).
- `src/features/Lab/services/get-session.ts` — stale calls to
  `exegesis/get-active-session`, `get-sessions`, `get-session`, none of which
  are routed in the backend.
- `src/services/api.ts` — `getBaseURL()`, axios instance, `sendPostRequest`,
  `sendGetRequest`, normalized `returnCode/returnData`, 401 `session-expired`
  and 403 subscription-expired events; `src/services/guestSession.ts`
  short-circuits private Bible reads for guests.

### Concrete gaps to close

1. No web equivalent of `OnboardingState`, its storage keys, sanitization,
   resume guards, `setup-status` reconciliation or `completeOnboarding()`.
2. No Method → Pathway → Study → Rhythm route or screens; no catalog browser,
   custom passage picker or reminder decision.
3. Register/Google/Verify hand off to `/` or `/admin` instead of Lab setup.
4. Web never calls `POST /exegesis/setup-status`; no `firstSessionId` is
   persisted, so completed setup can be reopened.
5. Lab home uses unrouted session endpoints and inconsistent route names
   (`/lab/flow`, `/lab/review` vs. registered `/bible-study`,
   `/lab-review`; E2E uses `/lab`, which is not registered).
6. Stage counts/copy conflict; web must adopt the five-stage Lab contract.
7. Lab/Ledger are gated by paid tier on web while the backend and RN contract
   make them free for signed-in accounts.
8. `useVerifyAccount.ts` calls unrouted `auth/verify-email` and resends without
   an email; `useVerifyAccountPage.ts` is the working implementation.
9. Web settings call unrouted `user/get-profile`, `user/update-extended-profile`,
   `user/get-voice-settings`, `user/update-voice-settings` — relevant if the
   photo/profile steps must persist server-side.
10. `ExegesisSession` is duplicated with different shapes in
    `src/features/Lab/types.ts` and `src/services/exegesisApi.ts`; no
    `ReadyStudy`/`StudyPassage`/pathway/frequency/depth types exist.
11. No web tests for onboarding state, setup status, catalog, first-session
    routing, reminder opt-in, or free signed-in Lab access.

---

## 5. Web port plan

The web app should reuse the same state contract and API endpoints rather than
inventing a parallel journey. Keep account onboarding separate from
`firstLaunch` and from subscription state.

### Phase 0 — contracts and routing decisions

- Adopt `OnboardingState` (§1.1) verbatim in the web type layer, including
  `version: 1`, all enums, `labDeferredUntil`, `firstSessionId`, and
  `completedAt`.
- Define one onboarding route group (Join → Method → Pathway → Study → Rhythm)
  in `src/components/Routes/routes.ts`, with a guard in
  `src/components/ProtectedRoute.tsx` that redirects unfinished drafts to their
  saved step and completed accounts away from it. Normalize the Lab routes to
  the registered `/lab-home`, `/bible-study` and `/lab-review` names
  (and update `e2e/gating.spec.ts`, which still uses `/lab`).
- Decide how guest access maps to the web app and which routes stay public
  (Bible reading) versus signed-in only (Lab, Ledger); reuse
  `src/services/guestSession.ts` rather than duplicating guest checks.
- Extend `src/services/api.ts` / `src/services/exegesisApi.ts` with typed
  request/response models for the endpoints in §2, and reconcile the two
  `ExegesisSession` shapes into one canonical type.

### Phase 1 — resumable state persistence

- In a new `src/features/Onboarding/` feature, replace
  `localStorage["lab_onboarding_dismissed"]` and browser-local "first launch"
  flags with account-keyed storage: `lab-setup:v2:<accountId>:draft`,
  `lab-setup:v2:<accountId>:session`, plus an email-keyed legacy completion key
  for migration only.
- Port `sanitizeOnboardingState()`, `load/save/updateOnboardingState()`,
  `completeOnboarding()`, `shouldResumeOnboarding()` and the serialized update
  queue. Never persist passwords or verification codes.
- Port `syncOnboardingCompletion()` using the *current* auth token and
  `expectedUserId`; call it from `src/contexts/AuthContext.tsx` on login and
  app bootstrap, and from `useLoginPage`. On `409`, timeout, or server error,
  keep the cache and do not redirect to Welcome.
- Clear completion caches only on explicit account deletion, never on
  `AuthContext.logout()`.

### Phase 2 — account onboarding screens

- Adapt `src/features/Auth/pages/Register.tsx` and `useRegisterPage.ts` (plus
  the components in `src/features/Auth/components/` and
  `RegisterStepIndicator.tsx`) to the five account steps with one decision per
  screen, a single numbered progress indicator, back/resume, and localized copy
  from `src/components/languages/` with English fallback.
- Add the email availability call (`auth/check-email-availability`) before
  account creation; keep the existing `auth/register`,
  `auth/verify-account`, `auth/upload-profile-photo` call order from
  `registration.ts`. Verification success must hand off to Lab setup rather
  than `/`. Fix/remove the stale `useVerifyAccount.ts` `auth/verify-email`
  call.
- Keyboard/scroll behavior: inputs must stay visible above the on-screen
  keyboard, submit actions must scroll into view, and no bottom gap should
  remain once the keyboard closes (mirror `KeyboardAwareScroll` in CSS with
  `visualViewport` / `env(keyboard-inset-height)` where supported).

### Phase 3 — Lab onboarding screens

- Add the four screens under `src/features/Onboarding/pages/` and use the
  existing Tailwind/shadcn auth layout primitives. Retire the three-card
  `src/features/Lab/components/LabHomeOnboarding.tsx` modal as the onboarding
  entry point.
- Method: five-stage explanation with short accurate descriptions; Listen is
  hearing/comparing translations, not prayer. Reconcile `STAGE_ORDER`,
  `STAGE_META` and `ONBOARDING_STEPS` in `src/features/Lab/constants.ts` and the
  "4-stage"/"5-stage" copy in Lab components.
- Pathway: four equal cards plus "Help me choose"; show only ready catalog
  content and state readiness explicitly.
- Study: render `POST /exegesis/catalog` results with purpose, scope, sessions,
  and first passage; distinguish Reading Plan assigned reading from the deeper
  Lab passage; add a custom book/chapter/verse picker.
- Rhythm: frequency, depth, reminder days/time, "Skip reminders", "Study at my
  own pace", study summary, and "Begin My First Study" opening the exact
  passage in Lab Look.
- Port `reminderPreferences` day derivation and the defer/resume prompt;
  reminder permission is opt-in and must never block study start. Reuse
  `src/features/NotificationSettings/` and `src/services/pushService.ts` for
  delivery rather than adding a second notification system.

### Phase 4 — first session, completion and home

- Start the selected first session through `src/services/exegesisApi.ts` with
  `createNew: true`, `expectedUserId`, `labStudyId`/`labStudyPosition`; persist
  the returned `firstSessionId` only after a confirmed response.
- Wire the web Lab shell to the same stage/draft/complete/Ledger endpoints;
  completion only after Apply persistence, Ledger private by default with
  `sourceSessionId`. Remove the stale calls in
  `src/features/Lab/services/get-session.ts` in favour of `current`, `history`
  and `:id`.
- Update `src/features/Lab/hooks/useLabHome.ts` so returning home prioritizes
  Continue My Study, then primary study/progress, Ledger, Explore Studies,
  bookmarks, and Study Settings.
- Apply the same expiry-aware subscription gate as the app: remove the default
  `Gate` wrapper from `LabHomeWorkspace.tsx` and `LabFlowLayout.tsx` (backend
  Lab routes require authentication only) and keep subscription conflicts
  scoped to paid features such as Reading Plans.

### Phase 5 — verification

- Add Vitest tests beside the new feature (mirroring
  `src/features/Auth/registration.test.ts` and
  `src/features/Auth/hooks/registrationFlows.test.tsx`) for account isolation,
  `setup-status` reconciliation, stale-account response rejection, resume
  guards, sanitization and enum validation, catalog fallback, reminder
  derivation, defer/resume, and first-session routing.
- Add Playwright coverage in `e2e/` (alongside `gating.spec.ts`) for: new member
  completes all five + four steps and lands in Look; reload and sign out/in does
  not reopen Welcome; account switch cannot reuse another account's draft;
  guest cannot enter Lab; reminders can be skipped/changed; signed-in free user
  can enter Lab.
- Accessibility: one decision per screen, keyboard/scroll behavior, RTL,
  dynamic type, contrast, screen-reader labels, and visible focus states.

---

## 6. Acceptance criteria

- A new member completes account onboarding and Lab onboarding, chooses only
  ready content, sets or skips a rhythm/reminder, and arrives at the selected
  first session in Look.
- Drafts and completion are account-scoped; restart, sign-in, verification and
  logout never reopen completed onboarding or mix accounts.
- `setup-status` reconciliation uses the current account and never trusts a
  mismatched `expectedUserId`.
- No unapproved trial, credit-card, or time-estimate promise appears; signed-in
  members can enter Lab without a payment screen.
- Stage work, completion, and Ledger behavior match the app contract, including
  private-by-default Ledger saves and no false completion from queued writes.

## 7. Verification and open decisions

- App/backend commits that produced this behavior: app `b2f557fb`, `7920cd85`,
  `f520afa5`; backend `f6aae3a`, `09ae99b`.
- Focused app tests passed: onboarding, login navigation, Lab stages/catalog/
  reminders/session presentation, subscription conflicts. Backend tests passed
  for exegesis and subscription gating. `tsc --noEmit` is clean.
- Known unrelated failures at the time of writing: app `fileSizeConvention`
  reports two pre-existing oversized files (`OnboardingSteps.tsx`,
  `useLabFlow.ts`); one backend auth email-availability test asserts an older
  `queryRaw` mock shape in unchanged code.
- Product decisions still open (from the source plan): guest/new-member
  entitlement, verification-before-study, trial/legal copy, which pathway
  catalogs are ready at launch, multiple active sessions, reminder channel/time
  zone, and final public-sharing scope for Ledger entries.
