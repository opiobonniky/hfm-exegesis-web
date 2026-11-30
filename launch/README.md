# Standalone Exegesis Project launch page

Copy this folder by itself. The page uses no React app, Vite runtime, `node_modules`, or files from the parent website. Serve `index.html`, `styles.css`, `signup.js`, `signup-messages.js`, and `assets/` over HTTP(S), with `index.html` as the directory index. Serve `.js` as JavaScript. Open the URL through a web server rather than double-clicking the HTML file, since browsers can block modules under `file://`.

All artwork and fonts are included. To launch on a different domain or path, update the canonical and Open Graph URLs in `index.html`, including the absolute URL to `assets/launch-social.jpg`. Replace both Privacy Policy links with the approved URL. The page starts with `noindex, nofollow`; enable indexing only for the approved public release. Leave `launch-gtm-id` empty unless you have a configured GTM container.

## Deploy the page and signup together on SiteGround

See [Mailchimp setup](MAILCHIMP_SETUP.md) for audience, sender, API key, and welcome-email instructions based on the Coming Soon brief.

In SiteGround File Manager, use the **`exegesisproject.org`** domain folder:

```text
exegesisproject.org/
├── launch-private/
│   └── .env                 # Private, filled with your Mailchimp settings
└── public_html/
    ├── assets/
    ├── index.html
    ├── signup.js
    ├── signup-messages.js
    ├── signup.php           # SiteGround executes this per form submission
    └── styles.css
```

1. Create `launch-private` beside `public_html`, not inside it. Create `.env` there using the settings in the Mailchimp guide. Keep the directory private and writable by the account running PHP; the handler writes its rate-limit state there. Use the most restrictive permissions that allow that account to read the configuration and write the state (typically `700` for the directory and `600` for `.env`).
2. Upload the public files above to a preview subfolder in the apex `public_html` first. Use PHP 8.1+ with cURL enabled in SiteGround. The relative `./signup.php` also works in a preview subfolder. After verifying, back up the current homepage and copy the public files to the apex `public_html`, replacing `index.html` last. Do not touch the separate app domain.
3. Enable and test the Mailchimp welcome automation. SiteGround runs PHP on request; no Node.js process, reverse proxy, existing app backend, or local server is needed for production.

Vite still serves a mock signup at `http://localhost:8080/launch/`. If deploying without PHP, the standalone Node handler is an alternative: point the HTML form back to `/api/launch-signup` and route that path to `signup-server.mjs` on a Node host. A [proposed Express integration](../docs/LAUNCH_BACKEND_INTEGRATION_PLAN.md) is another option, not needed for SiteGround.
