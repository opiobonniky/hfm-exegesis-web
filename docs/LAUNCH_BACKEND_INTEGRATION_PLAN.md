# Launch waitlist: SiteGround and the existing backend

**Status:** Proposed. No API, hosting, or Mailchimp settings have been changed.

## Recommended setup

Use SiteGround to serve the standalone page at `https://exegesisproject.org/`. Add one public signup endpoint to the existing Express backend, then have the page submit straight to its HTTPS URL. Mailchimp stores the launch list and sends the welcome email. The test app at `https://app.exegesisproject.org/` does not need to move or change.

```text
SiteGround launch page → existing Express API → Mailchimp launch audience
                                                             ↓
                                                     Welcome email
```

The backend is optional: the standalone `signup-server.mjs` can run on its own Node host, and a Mailchimp-hosted signup page can avoid a custom backend entirely. Reusing `backend/` is the simpler option if we want to keep the current inline form and already operate that backend. It also avoids needing SiteGround to run Node or reverse-proxy `/api/launch-signup`.

## Implementation

1. **Add `POST /landing/launch-signup` in `backend/`.** Use the existing `/landing` API namespace. Register this route before the large global body parsers so it can enforce a 2 KB limit. Accept the existing form’s JSON request and a URL-encoded submission for visitors without JavaScript. The route requires no account or bearer token. Use a dedicated signup rate limit and return `Cache-Control: no-store`. The global CORS allowlist already includes the apex domain; also check the request’s exact `Origin` for this route, since the backend allowlist covers other clients as well. Allow a local or staging origin only when explicitly configured.
2. **Reuse the existing Mailchimp behavior.** Move the provider logic from `web/launch/signup-server.mjs` into the backend implementation. Create contacts in the dedicated launch audience; do not update or resubscribe an existing contact. Preserve the frontend response contract: `subscribed` for a new active signup, `pending` for double opt-in, `received` for a duplicate, and `invalid`, `limited`, or `retry` for errors. Use a bounded provider timeout and avoid logging email addresses, credentials, or upstream response bodies. Do not create app accounts or add a database table or migration.
3. **Configure the backend privately.** Set `LAUNCH_MAILCHIMP_AUDIENCE_ID`, `LAUNCH_MAILCHIMP_API_KEY`, `LAUNCH_OPT_IN`, and `LAUNCH_ORIGIN` on the deployed backend. For local backend testing, use its private `.env`; add blank examples to `backend/.env.example`, not real values. If launch configuration is absent, return an unavailable/retry response on the signup route without disrupting the rest of the API. SiteGround gets only public launch files.
4. **Update the launch form target.** Use the confirmed public backend origin plus `/landing/launch-signup` in the deployed form’s `action`. Keep the local `/launch/` preview on its existing mock endpoint through local preview configuration. For the cross-origin fetch, explicitly omit cookies and do not send credentials or app tokens. Keep the existing inline messages and lead tracking: count only a new confirmed signup with analytics consent; do not count a pending double opt-in. For a native form submission, show a result with a fixed link back to `https://exegesisproject.org/#launch-updates`.
5. **Set up the email in Mailchimp.** Keep the dedicated audience email-only, authenticate the sender, and activate the welcome automation with the copy in the [Mailchimp guide](../launch/MAILCHIMP_SETUP.md). The implementation’s single opt-in default matches the brief’s immediate “You’re on the list!” message. The app launch announcement remains a separate Mailchimp campaign.

## Verification and rollout

- Unit- and route-test valid, invalid, oversized, duplicate, unsubscribed, pending, provider-failure, and rate-limited requests. Test the permitted apex origin and rejected origins, including preflights and native form submissions.
- In a staging browser, verify that the static page posts to the HTTPS API without credentials, displays the right result, and never sends an email address to analytics. Confirm signup and welcome delivery with a fresh test address in the selected audience, then repeat the address to check deduplication.
- Deploy the backend endpoint and verify it before uploading the revised public launch files to the **apex** SiteGround directory. Verify both domain homepages separately. Keep the previous apex `index.html` for rollback.

**Before implementation approval:** confirm which public backend URL the launch page should call and whether to use single opt-in. The audience ID and API key can be supplied privately at deployment; they are not needed for mock tests.
