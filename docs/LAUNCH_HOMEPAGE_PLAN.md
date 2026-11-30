# Exegesis Project launch homepage — approval plan

**Status:** Implemented locally. The SiteGround deployment now uses the bundled `signup.php`; see the [deployment instructions](../launch/README.md) for the public and private file layout. Live signup, email automation, analytics, and publication still require production configuration and verification. The Node setup below is an alternative for deployments without PHP.

**Target:** Replace the “Kingdom Study Tools Coming Soon…” placeholder at `https://exegesisproject.org/` with a standalone launch page at the same URL.

**Sources:** The [Coming Soon page updates tab](https://docs.google.com/document/d/10TXB4lwFnHZZWQMaWYxO56jLgJwclQzAqpE9xQoSqjc/edit?tab=t.d8txcvz8eot1#heading=h.edvf9njmvxl2) is the source for copy, sections, and signup behavior. The existing `https://app.exegesisproject.org/` landing page and its local preview at `http://localhost:8080/` are the visual reference.

## 1. Build approach

- Build `web/launch/index.html` with scoped CSS and a small script for the signup form. Preview it locally at `http://localhost:8080/launch/` with mocked signup responses. The folder can be served independently, without the app, parent assets, or a build step; see [standalone deployment](../launch/README.md). Serve the page at `https://exegesisproject.org/` with a separately configured signup handler. Keep `Landing.tsx` and the app subdomain’s routes unchanged.
- Use `web/src/features/Auth/components/landing/` as the source for styling and layout. Reuse the existing logo (`exegesis_bg_rm.webp`), open-Bible background (`hero-bg.webp` with JPEG fallback), dark overlay, and John 3:16 app preview from `HeroSection.tsx`. Reuse the Lucide icons and the visual treatments from `FeaturesSection.tsx`, `StudyApproachSection.tsx`, and `CTASection.tsx`. Bundle the assets and icons locally. Recreate the preview with HTML and CSS; use a rendered image only for social sharing.
- Keep only the sections in the brief: logo-only header, hero, six features, five-step approach, closing CTA, and minimal footer. Leave the reference homepage’s menus, account CTAs, extra sections, and plan comparison on the app subdomain.
- Use semantic HTML with live text. At narrow widths, stack the hero in this order: headline, body, form, preview. Stack feature cards and study steps on mobile; allow two feature columns on tablets and use three on desktop. Keep the preview and form in normal flow so they cannot overlap. Support keyboard focus, visible form labels and status messages, and reduced motion.
- Both privacy links must point to the same approved policy. `https://app.exegesisproject.org/privacy` responds successfully; `https://exegesisproject.org/privacy` currently returns 404. The existing app policy covers account and service email but does not explicitly describe the public launch waitlist. Before going live, approve an update to that policy or publish an apex launch privacy notice covering the email address, Mailchimp, retention or deletion, unsubscribe, and any analytics used.

## 2. Page content from the brief

### Hero

- **Eyebrow:** COMING SOON
- **H1:** A Bible Study App to Read, Understand, and Apply Scripture
- **Body:** The Exegesis Project is a sanctuary for time in God’s Word. Slow down with a passage, explore what it means, and make space for prayer and reflection. Read Scripture, follow a Bible reading plan, and keep track of what you’re learning as you go.
- **Form prompt:** Enter your email to find out when the app launches.
- **Field:** Email address
- **Button:** Notify Me at Launch
- **Microcopy:** We’ll email you about the Exegesis Project launch. You can unsubscribe anytime. [Privacy Policy]
- Give the form the anchor `#launch-updates`.

### App features

**H2:** Explore Scripture With Bible Study Tools in One Place

Read a passage, explore its meaning, and record what you’re learning as you reflect on God’s Word.

| Feature | Description |
| --- | --- |
| Bible Reading | Read Scripture by passage and make time for God’s Word in your daily routine. |
| Verse Explanations & Word Studies | Explore the meaning and context of selected verses, including Greek and Hebrew word studies. |
| Bible Reading Plans | Follow a plan focused on a book of the Bible, a person, or a theme. |
| Daily Verses & Devotionals | Pause with a daily verse or devotional and consider how it applies to your life. |
| Journaling & Reflection | Save study notes, prayers, and questions as you reflect on what you’re reading. |
| Bible Trivia | Test your knowledge of Bible people, events, books, and themes. |

### The Exegesis study approach

**Eyebrow:** FROM READING TO RESPONSE

**H2:** Look, Listen, Learn, Abide, and Apply

Take your time with a passage. Notice what it says, explore what it means, and consider how to respond in prayer and daily life.

| Step | Description |
| --- | --- |
| Look | Begin with the passage and pay attention to its words, people, and setting. |
| Listen | Slow down and give your full attention to what you’re reading. |
| Learn | Use verse explanations and study resources to explore meaning and context. |
| Abide | Reflect on the passage and bring your response before God in prayer. |
| Apply | Consider how the passage can shape your choices, relationships, and daily life. |

### Closing section and footer

**H2:** Make Space for God’s Word

Sign up to hear when the Exegesis Project app is ready. We’ll email you at launch so you can begin exploring Scripture.

**Notify Me at Launch** links back to `#launch-updates`. The footer shows the logo, copyright, and Privacy Policy.

## 3. Mailchimp and form behavior

1. Use `POST /api/launch-signup` on the apex origin. If the host is static-only, proxy that single path to a managed server-side handler. Confirm that routing before integration; the HTML preview can be built and tested with a stub meanwhile. Configure the Mailchimp audience or launch segment, sender, and API credentials on the server. The source brief contains account credentials: keep them out of all deliverables and rotate them before live setup.
2. Validate the one email field in the browser and on the server. Preserve input on retry, prevent repeated submits while a request is in flight, and rate-limit the public endpoint. Do not put emails in URLs, analytics payloads, or routine request logs. Announce submitting, success, and error states accessibly.
3. Use Mailchimp’s create operation and handle the existing-member response as a duplicate so retries and concurrent requests do not send a second email or count a second lead. Use a neutral response for an existing address without disclosing its status. Never resubscribe an unsubscribed or cleaned contact by submitting the form. For timeouts and provider errors, show a retry message, not success.
4. **Recommended baseline for approval: single opt-in**, which matches the brief’s immediate “You’re on the list!” response. If the audience requires double opt-in, show “Check your inbox to confirm your signup” for a pending address. The confirmation automation must wait for activation in either mode, and the tracking plan changes as noted below.
5. Trigger the Mailchimp welcome email once when a new subscriber joins the launch audience or enters the launch segment as subscribed. Set up and verify the sender before enabling the automation. Preserve Mailchimp’s unsubscribe footer. Use the brief’s copy:
   - **On-page:** You’re on the list! We’ll send you an email when the Exegesis Project app is ready.
   - **Subject:** You’re on the Exegesis Project launch list
   - **Body:**
     > Thanks for signing up for Exegesis Project launch updates. We’re building a Bible study app where you can slow down, spend time in God’s Word, and reflect on what you’re learning.
     >
     > We’ll email you when the app is ready and show you how to get started.
     >
     > The Exegesis Project Team

## 4. Analytics, search, and sharing

- Confirm the GA4 property, GTM container, consent behavior, and Search Console owner. The web app’s Firebase measurement ID is not evidence that it should be reused for the apex site. Use the approved GA4 destination through GTM and avoid installing a second page-view tag for the same property.
- For single opt-in, emit `generate_lead` only when the server returns a newly accepted subscription and analytics consent permits it. No email address, raw Mailchimp data, duplicate event, or event from a failed submit. For double opt-in, record the lead only on confirmed subscription, with a dedicated, deduplicated confirmation path that respects consent. Do not approximate confirmed leads with pending form submits.
- Verify ownership in Search Console for the apex domain, preferably through a DNS TXT record if the owner has DNS access. Check indexing after production release. Staging and the `/launch/` preview must not be indexable.

- **SEO title:** Bible Study App Coming Soon | Exegesis Project
- **Meta description:** Read, understand, and apply Scripture with the Exegesis Project Bible study app. Sign up to be notified when it launches.
- **Canonical URL:** `https://exegesisproject.org/`
- **Social share image:** Compose the open-Bible photo and app preview into a 1200 × 630 image. Use a public absolute image URL with alt text and set Open Graph and social-card metadata.

## 5. Acceptance and release

- **Build:** Confirm all copy matches the brief, all assets load without the React app, the call to action focuses the email field, and the page has one H1. Provide an explicit fallback if the browser cannot submit the form.
- Compare the rendered page with the current landing page at phone, tablet, and desktop widths. Check that the app preview never covers the form, that the closing CTA reaches the form, and that labels, focus, and keyboard submission work.
- Use a test audience or segment on staging. Verify invalid input, a successful signup, a duplicate, a previously unsubscribed address, a double-click, and a provider failure. Test Mailchimp delivery and unsubscribe on mobile, and check GA4 DebugView for exactly one lead on a new consented subscription. Verify that a pending subscription or denied analytics consent does not generate a lead. Check both Privacy Policy links and the sharing image over HTTPS.
- Read-only checks show both domains resolve to the same IP and respond behind nginx with different homepages. That does not identify the apex deploy directory or server configuration. Confirm the apex virtual host and its deployment owner. Back up the placeholder and its configuration, deploy the approved artifact and signup route to the apex host only, then verify both hostnames, their TLS, and the app’s public entry points. Rollback restores the placeholder and disables the new signup route; it does not undo valid Mailchimp subscriptions already received.

## Approval decisions

- Confirm the standalone HTML page replaces only `exegesisproject.org/`, with the app homepage used as the visual reference.
- Confirm the Mailchimp list or segment, sender, and opt-in mode. Confirm the apex deploy owner and route, the launch Privacy Policy, and the GA4/GTM/Search Console settings before going live. These are integration and release prerequisites, not blockers for a local preview using mock responses.
- Review the local or staging preview before authorizing production publication.

## Run and configure

| Command (from `web/`) | Result |
| --- | --- |
| `npm run dev` | Open `http://localhost:8080/launch/`. The form uses an in-memory mock and sends no email. Use an address ending in `@failure.example` to preview a signup failure. |
| `npm run build:launch` | Optional: produces a bundled copy in `dist-launch/`, including the social image. It defaults to `noindex`. |
| `npm run start:launch-signup` | Starts the production signup handler, with no mock fallback. |
| `npx playwright test e2e/launch-homepage.spec.ts` | Checks the local preview on port 8080. |
| `node --test launch/signup-server.test.mjs` | Tests the signup handler and Mailchimp requests without a live audience. |

Set `VITE_LAUNCH_PRIVACY_URL` to the approved HTTPS privacy notice. Set `VITE_LAUNCH_GTM_ID` only after approving the apex container and consent configuration. Set `VITE_LAUNCH_PUBLIC=1` only when building the indexable production artifact.

Supply `LAUNCH_MAILCHIMP_API_KEY` and `LAUNCH_MAILCHIMP_AUDIENCE_ID` as runtime secrets on the handler host. The handler accepts `LAUNCH_OPT_IN=single` (default) or `double`, `LAUNCH_ORIGIN` (defaults to `https://exegesisproject.org`), `LAUNCH_PORT` (4176), and `LAUNCH_BIND` (`127.0.0.1`). The handler uses a dedicated audience so existing contacts in other audiences do not get picked up or modified. If using a segment within a shared audience instead, review the membership and consent workflow before wiring it.

Serve `dist-launch/` as the apex document root and proxy `/api/launch-signup` to the handler. If setting `LAUNCH_TRUST_PROXY=1`, the proxy must overwrite `X-Real-IP` with the verified client address and the handler must be unreachable directly. Keep the proxy request-size cap at 2 KB. The built-in rate limiter is per instance; use a shared or edge limit if running multiple instances. No production hosting change is included here.

Configure the welcome email in Mailchimp with the copy above and test it before enabling live acquisition. For double opt-in, the current handler returns the pending state and the page intentionally sends no lead. Confirmed-signup tracking for double opt-in requires an additional consent-aware confirmation integration before that mode is used with lead reporting. Search Console ownership and the GA4/GTM workspace are configured outside this repository.

## Implementation check against the brief

| Requirement | Current status |
| --- | --- |
| COMING SOON eyebrow | Visible above the hero headline in the standalone preview at `/launch/`. It is not a new heading or a change to the app homepage at `/`. |
| Logo-only header, hero image and app preview | Implemented using the app’s logo and open-Bible images, with a dark overlay and the John 3:16 preview. The form precedes the preview on mobile. |
| Six feature cards and five study steps | Implemented as live text; the study steps are numbered like the app reference. |
| Closing CTA and footer | The CTA returns to and focuses the email field. Both Privacy Policy links use the same destination. The preview links to the app policy until a launch-specific policy is approved. |
| Signup and confirmation | Local signup handles success, duplicate and failure states with a mock. The Mailchimp handler is implemented; a live audience, sender and welcome automation still need to be configured and tested. |
| SEO and social sharing | Metadata and a share image are bundled. The preview is `noindex`; production indexing is enabled explicitly in the release build after approving the privacy URL. |
| GA4, GTM and Search Console | The consent and single-opt-in lead event hooks are implemented. Live account setup and verification are pending. |
| Replace the apex placeholder | Pending publication. `localhost:8080/` and the app subdomain continue to serve the app homepage; only the standalone artifact is intended for the apex deployment. |
