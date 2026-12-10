# Google sign-in setup: production and localhost

## Current flow (no popup, no login-form callback)

The app uses the same Firebase REST redirect flow in development and production:

1. Login requests `accounts:createAuthUri` from Firebase.
2. The same tab opens Google's account-listing page.
3. Google returns to **`/auth/google/callback`**, not `/login`.
4. That page displays **Completing Google sign-in…**, validates the original
   tab session/state, and exchanges the code through `accounts:signInWithIdp`.
5. Google's `oauthIdToken` is submitted to backend `auth/google-login`.
6. Only after backend success does the app establish its session and navigate
   into the app. New accounts may need registration/onboarding.

The callback page is not the final destination. Do not bypass verification by
redirecting Google straight to a protected dashboard.

## Exact console values

Firebase project: `exegesis-bd116`.

Google Web client ID:

```text
683836491679-eqdr1gr26k496p42u6rcs0sc0gqcu8jq.apps.googleusercontent.com
```

| Field | Production | Development |
| --- | --- | --- |
| Firebase authorized domain: hostname only, no scheme/path | `app.exegesisproject.org` | `localhost` |
| Google JavaScript origin: scheme + host + optional port, no path | `https://app.exegesisproject.org` | `http://localhost:8080` |
| Google redirect URI: full URL including path | `https://app.exegesisproject.org/auth/google/callback` | `http://localhost:8080/auth/google/callback` |

Do not enter the long accountchooser URL or its temporary `state` parameter into
console settings. Do not replace the Web client with an Android/iOS client.

## Step 1: Firebase

1. Open [Authentication settings](https://console.firebase.google.com/project/exegesis-bd116/authentication/settings).
2. Select **Settings → Authorized domains**.
3. Verify `app.exegesisproject.org` and `localhost` are listed.
4. Under **Sign-in method**, verify Google is enabled.

**Verified December 10, 2026:** both domains were already present and Google
was enabled. The JSON containing `projectId` and `authorizedDomains` is normal
Firebase configuration data, not an error response.

## Step 2: Google OAuth

1. Open [Google Cloud credentials](https://console.cloud.google.com/apis/credentials?project=exegesis-bd116)
   (or **Google Auth Platform → Clients**).
2. Open the **Web application** client matching the ID above.
3. Under **Authorized JavaScript origins**, add the two origins from the table.
4. Under **Authorized redirect URIs**, add the two callback URLs from the table.
5. Save and allow changes to propagate. Preserve existing entries used by other
   builds/clients, including the Firebase-hosted handler and older `/login` callback.
6. Reopen the client and verify the entries persisted.

These settings do not deploy the web code. A deployed build still using
Firebase's SDK redirect must be rebuilt before it uses the new callback.

## Step 3: Backend

Verify in the deployed backend environment:

```dotenv
CLIENT_URL=https://app.exegesisproject.org
GOOGLE_WEB_CLIENT_ID=683836491679-eqdr1gr26k496p42u6rcs0sc0gqcu8jq.apps.googleusercontent.com
```

The backend merges `GOOGLE_WEB_CLIENT_ID`, `GOOGLE_CLIENT_ID`, and the
comma-separated `GOOGLE_OAUTH_CLIENT_IDS` into its accepted audiences. Preserve
mobile client IDs. Production CORS already permits the app origin.

No client secret is needed in the frontend or this ID-token verification flow.
Never expose JWT secrets, service-account keys or OAuth secrets in `VITE_*`.
Local environment values do not prove deployed backend variables are correct.

## Step 4: Build and deploy the web app

From `web/`:

```bash
npm run build
```

Deploy the new `dist/` using the existing hosting process. On Docker/Vercel,
deploy a fresh build. Ensure the SPA fallback serves `/auth/google/callback`
without redirecting it to `/login` or dropping its query string.

The current direct REST flow does **not** require a `/__/auth/*` reverse proxy,
`VITE_FIREBASE_AUTH_DOMAIN`, or an HTTPS certificate for HTTP localhost.
The earlier proxy-based instructions applied to the SDK redirect flow and are
superseded for this Login implementation. Retained proxy/config support can
still be used by other Firebase SDK flows.

Use HTTPS for production. Authentication callbacks are network-only in the
service worker; do not cache the callback URL with its authorization code.

## Step 5: Test a fresh login

1. Open `https://app.exegesisproject.org/login` (or `http://localhost:8080/login`).
2. Open DevTools → Network → **Preserve log**.
3. Click **Continue with Google**. No popup should open.
4. On Google's chooser, inspect `redirect_uri`. It must match the corresponding
   `/auth/google/callback` URL above.
5. Choose your account and complete any Google consent steps.
6. The callback briefly displays the processing screen, never the login form.
7. Confirm Firebase `signInWithIdp` succeeds, followed by backend `google-login`
   with a successful `returnCode: 200`. The request may have an `/api/` prefix.
8. Confirm the signed-in session/destination. New accounts may correctly go to
   registration or onboarding.
9. Repeat with third-party cookies disabled. The REST flow does not rely on
   Firebase's cross-site storage iframe.

State is tab-bound, single-use, and expires after 15 minutes. Start a new attempt
after a deployment change; do not reuse an old chooser tab.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| JSON lists authorized domains | Normal Firebase response, not an error |
| Chooser uses `firebaseapp.com/__/auth/handler` | Old web build or another sign-in flow is still active |
| Chooser uses `/login` | Older direct-redirect build; deploy the dedicated callback version |
| `redirect_uri_mismatch` | Correct Web client, exact callback, saved/propagated console settings |
| Callback shows the login form | New callback route not deployed or host redirects it to `/login` |
| Session expired/mismatched | Same tab/origin, storage available, start a new login |
| Firebase exchange fails | Exact callback, original session ID, Firebase error message |
| Backend rejects ID token | Matching Web audience; send Google's `oauthIdToken`, not Firebase's `idToken` |
| Registration required | Expected for a new account |

The live site must be deployed before production end-to-end verification can
prove this implementation works there. Passing local tests alone is not proof
of a deployed production fix.
