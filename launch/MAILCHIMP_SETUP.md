# Mailchimp setup for the Exegesis Project launch

The [Coming Soon brief](https://docs.google.com/document/d/10TXB4lwFnHZZWQMaWYxO56jLgJwclQzAqpE9xQoSqjc/edit?tab=t.d8txcvz8eot1) asks for a launch waitlist. A visitor submits their email on `exegesisproject.org`, the website adds them to a Mailchimp audience, and Mailchimp sends a welcome email. The actual announcement is a separate campaign you send when the app launches. This does not use the app’s verification email or require Mailchimp Transactional.

## 1. Prepare Mailchimp

1. In **Audience**, choose or create a dedicated audience named **Exegesis Project Launch Updates**. Use a new or empty audience for this setup, not an unrelated contact list. Check that **Email Address** is the only required field: the site does not collect a name or phone number. If your plan does not allow an additional audience, use an appropriate empty audience or decide on a tag-based setup before connecting the site; the current code targets an entire dedicated audience.
2. In that audience’s settings, copy its [Audience ID](https://mailchimp.com/help/find-audience-id/). This is the ID of the list, not its name or the ID of a signup form.
3. Set the sender name to **The Exegesis Project** and choose a real mailbox your team controls, such as `updates@exegesisproject.org` if it exists. Verify the address, then go to **Account & billing → Domains** and [authenticate the sending domain](https://mailchimp.com/help/set-up-email-domain-authentication/). Use the DNS values Mailchimp gives you and check for an existing DMARC record before making changes. Add the organization’s mailing address and keep Mailchimp’s unsubscribe link in the footer.
4. In **Profile → Extras → API keys**, [create a Marketing API key](https://mailchimp.com/help/about-api-keys/) named **Exegesis Launch Website**. Store it only in the host’s secret settings. Keep the full value, including its `-us…` suffix. Do not paste it into the Google Doc, HTML, or a message. If a login password is still in the source document, remove it from the document and rotate it.

## 2. Choose when a signup is confirmed

| Mode | What the visitor sees | Email sequence |
| --- | --- | --- |
| `single` (recommended for the current brief) | “You’re on the list!” once Mailchimp accepts the address | Send the welcome email after signup. |
| `double` | “Check your inbox to confirm your signup.” | Mailchimp sends an opt-in request first; the welcome email follows only after confirmation. |

Set `LAUNCH_OPT_IN` on the website server and align Mailchimp’s audience [signup preferences](https://mailchimp.com/help/set-signup-preferences/) with your choice. The site’s API explicitly requests `subscribed` or `pending`; changing only the Mailchimp form setting does not change which status the website requests.

## 3. Set up the welcome email

In **Automations**, create a flow for the launch audience with the [**Signs up for email** trigger](https://mailchimp.com/help/all-the-starting-points/), followed by a **Send email** action with no delay. If the trigger offers an option to include other signup methods, enable it for API signups. Confirm that your Mailchimp plan supports this flow. Activate it before testing with a fresh email address through the website; an editor’s test send alone does not verify the trigger.

**Subject:** You’re on the Exegesis Project launch list

> Thanks for signing up for Exegesis Project launch updates. We’re building a Bible study app where you can slow down, spend time in God’s Word, and reflect on what you’re learning.
>
> We’ll email you when the app is ready and show you how to get started.
>
> The Exegesis Project Team

When the app launches, create a separate regular Mailchimp campaign to the subscribed members of this audience.

## 4. Connect the website

For SiteGround, follow the [deployment instructions](README.md). Create `launch-private/.env` alongside the domain’s `public_html` and put these values there:

```dotenv
LAUNCH_ORIGIN=https://exegesisproject.org
LAUNCH_MAILCHIMP_AUDIENCE_ID=<launch audience ID>
LAUNCH_MAILCHIMP_API_KEY=<Marketing API key>
LAUNCH_OPT_IN=single
```

Upload `signup.php` with the page. SiteGround’s PHP runtime processes the form on demand. Keep `.env` out of `public_html`; there is no server command to run on your computer.

## 5. Verify before sharing the page

- The local Vite preview uses a mock; it never adds a Mailchimp contact or sends mail.
- Submit a fresh email you control on the connected website. Check the expected status in the launch audience and verify that the welcome email arrives. For double opt-in, verify the email arrives only after the opt-in link is clicked.
- Submit the same address again. Confirm there is no duplicate contact or second welcome email. Check that the Privacy Policy and unsubscribe links work.
- If signup shows a retry error, check the API route on the website host, then check the key, audience ID and required fields. If the contact appears but the welcome email does not, check whether the flow is active and includes API signups, then check sender authentication and the spam folder.
