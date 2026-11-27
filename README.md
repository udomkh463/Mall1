# DOM MALL

A Khmer storefront and owner administration workspace inspired by the public shopping experience at https://www.mall169.com/cwap/#/.

## Open the application

- `/`: storefront; hash navigation covers the catalog, product detail, cart, checkout, account, addresses, favorites, recently viewed products, coupons, and support.
- `/admin`: owner dashboard for products, inventory, orders, coupons, website copy, and store configuration.
- `/admin#content`: website content editor.
- `/login`: customer Telegram signup/sign-in, with an optional existing ChatGPT sign-in and a safe return to the requested shopping page.
- `/admin/telegram`: owner-only setup for the store’s Telegram Login Client ID.
- `/admin/login`: owner sign-in entry returning to the content editor.
- The Site is publicly accessible. Admin operations require the authenticated email to match the `ADMIN_EMAIL` runtime secret.
- Owners use the Sites platform’s ChatGPT authentication. Customers may use official Telegram Login once the store’s bot is configured; first verified login creates their store account.

## Current operating mode

This version intentionally creates **test orders only**. Orders are saved to D1 with `isTest: true` and `paymentStatus: unpaid`. No payment gateway, delivery carrier, SMS, or email service is connected. Test inventory changes when an order is placed; cancelling an eligible order restores inventory once.

The initial catalog contains 20 sample items with source image and price information from the public reference. Inventory starts at a sample quantity of 30; it is not the reference shop's live inventory. Product images are served locally. The two source promotional banners are displayed on the revised homepage; they retain original branding and are provided as visual references. Product descriptions explain their sample status. Store contact details start blank and can be configured by the owner.

The site is an independent implementation of the visible storefront and a newly designed admin workspace. It does not access, copy, or connect to the reference shop's private backend, customer records, stock, authentication, or payment services.

## Owner workflow

1. Visit the separate `/admin/login` link and sign in with the owner's ChatGPT account.
2. Under **ការកំណត់ហាង**, change the shop name, contact links, promotional text, and example delivery rules.
3. Under **គ្រប់គ្រងទំនិញ**, add or edit products, prices, stock, images, descriptions, and product options. Images may use a local asset path or an HTTPS URL. Hide products instead of permanently deleting them.
4. Create a test checkout in the storefront. Use `WELCOME10` for a 10% test discount with a $5 minimum.
5. In **ការបញ្ជាទិញ**, change pending → confirmed → shipping → completed. Pending and confirmed orders can be cancelled; shipped orders cannot be cancelled through this workflow.

## Edit website text and images

Open **កែអត្ថបទគេហទំព័រ** in Admin. The editor exposes storefront, owner-dashboard, login, and Telegram setup text, plus image URL fields. The field and group counts shown in Admin are calculated from the current registry. Search for the wording already on a page, filter by page/group, or show only modified fields. Edit the value and press **រក្សាទុកអត្ថបទ**. The per-field **លំនាំដើម** control restores the default in the draft; saving applies the reset.

Content is persisted in this Site's D1 `configuration` table, under the independent `content` key. It is shared across devices. Other open pages refresh while visible every 30 seconds and when focused; tabs in the same browser receive updates immediately. Each save includes the revision loaded by that editor. If another device saves first, the stale save is rejected and the current draft remains visible. Review/copy the draft before explicitly loading the latest version. Unsaved drafts are local to the open form and are not retained after a reload.

Named tokens such as `{brand}`, `{count}`, `{name}`, and `{amount}` must remain in edited templates. The editor explains the required tokens and the server checks them. Text is rendered as ordinary escaped text, not executable HTML. Images accept HTTPS URLs or safe local paths such as `/reference/storeLogo.jpg`.

Product names, descriptions, options, prices, stock, and product images are edited under **គ្រប់គ្រងទំនិញ**. The shop name, phone number, Telegram/Facebook destinations, and delivery settings remain under **ការកំណត់ហាង**. Explicit content overrides take precedence for homepage announcements and welcome copy; resetting those fields resumes the Store Settings values. A customized welcome heading/description enables the optional homepage introduction.

Words embedded in an image are changed by replacing its image URL. Customer data, order numbers, calculated prices/counts, browser-native validation messages, unexpected service errors, and external provider sign-in pages are not CMS copy. Essential content-editor save/recovery labels stay fixed so the owner can always find the controls needed to restore the website.

## Sign in across pages and devices

Customers use **គណនី** in the bottom navigation to open their account and sign in, or visit `/login` directly. The storefront has no floating account/login control. Customer pages, their footer, account page, support page, and `/login` have no Admin shortcut or owner-mode switch. Owners use the separate `/admin/login` URL. Opening `/admin` without a verified owner session displays owner sign-in, not the dashboard or its navigation. Customer and owner login keep their respective return destinations, preserve local paths and hash routes, and reject external return URLs and authentication loops. Telegram customers use the same Telegram account on each device; the store creates its account only after cryptographically verified Telegram login. Existing ChatGPT customer sign-in stays available. Owner authentication remains separate and uses ChatGPT. Telegram accounts and ChatGPT accounts are separate identities and are never merged by email, display name, or username. Session state revalidates on focus, visibility changes, and while the page is visible.

Only the verified account matching the existing `ADMIN_EMAIL` runtime secret can read or write management data. A visitor or ordinary customer can open the public storefront and login screen, but cannot save content or manage the shop. Browser flags and editable copy cannot grant Admin permission.

Free-shipping eligibility uses the item subtotal before coupon discount. Amounts are calculated server-side in integer cents. The browser's totals are a preview; the server validates stock, product options, prices, and coupons when an order is submitted. An idempotency key prevents a repeated checkout from creating duplicate orders or deducting stock twice.

Before using this for real commerce, configure verified merchandise, operating policies, contacts, customer access, and a payment/carrier integration. Sample mode cannot be disabled through the current admin form.

## Configure customer Telegram login

Open `/admin/telegram` with the verified owner account. The setup page is also linked from Admin → Store settings. The public storefront and customer login contain no Admin shortcut.

1. Open [BotFather](https://t.me/botfather?startapp), create or select the bot representing this store, then select **Login Widget**.
2. Add both production allowed URLs:
   - `https://dom-mall-169.dom-dom-7592.chatgpt.site`
   - `https://dom-mall-169.dom-dom-7592.chatgpt.site/login`
3. Keep the provider signing algorithm at **RS256**. Copy the **Client ID** into `/admin/telegram`, enable customer Telegram login, and save.
4. Test `/login` using a real Telegram account. The popup handles Telegram authentication; the storefront never asks for a Telegram password or OTP.

This integration uses Telegram’s official JavaScript Login SDK, `https://oauth.telegram.org/js/telegram-login.js?6`, with only the public Client ID and the `profile` scope. It does not require a Bot API token or Client Secret, does not request phone access or bot messaging permission, and does not send messages. Provider setup is documented at [Telegram Login](https://core.telegram.org/bots/telegram-login).

The public Client ID is stored separately from the customer support Telegram link in the `configuration` table. The optional runtime value `TELEGRAM_CLIENT_ID` supplies a default only when no owner configuration has been saved. No provider credentials have been supplied for this Site yet: until the owner configures the bot and allows the URLs, the customer screen honestly shows Telegram as unavailable and retains existing ChatGPT sign-in.

Each sign-in prepares a ten-minute, browser-bound challenge before opening the provider popup. The backend verifies Telegram’s RS256 signature through its fixed JWKS endpoint plus issuer, audience, nonce, and token times. The challenge is consumed once before creating an account. Sessions last up to 30 days; only hashes of opaque cookie tokens are stored in D1. Cookies are host-only, Secure, HttpOnly, and SameSite=Lax. Account writes require same-origin JSON. Logout revokes the current session; disabling Telegram or changing its Client ID revokes the affected sessions/challenges. Existing addresses, favorites, and orders are preserved on repeated login.

Customer identifiers use `telegram:<verified subject>`; provider display names and usernames do not authorize access. Admin operations still require the separately trusted ChatGPT owner identity. Public keys and the Client ID can be public; raw ID tokens, session tokens, and authentication cookies must never be logged or committed.

The automated tests use generated RSA keys and isolated SQLite. A real Telegram popup/approval round trip still requires the owner’s BotFather setup; do not describe fixture verification as a completed production sign-in.

This revision passed 31 focused backend/CMS/auth tests and TypeScript checking. Browser review covered the account-to-login link, the unconfigured Telegram state, the separate owner gate, and a 390px mobile frame with no horizontal overflow. No production Telegram account was created or signed in during that review.

## Source and infrastructure

- Vinext / React application, built for the Sites Cloudflare Worker runtime.
- D1 binding: `DB`.
- Runtime secret: `ADMIN_EMAIL`; never committed to source.
- Eight schema tables in `db/schema.ts`; append-only, schema-only migrations in `drizzle/`, including Telegram challenges and customer sessions.
- Server validation and authorization in `lib/server/`.
- Product assets and bundled Khmer/Latin fonts in `public/`.

## Checks

- `npx tsc --noEmit`: type checking.
- `node --test tests/backend.test.mjs`: seven focused checks using actual order SQL against the generated SQLite schema, including concurrent last-item reservations, idempotency, totals, and cancellation.
- `node --test tests/content.test.mjs tests/auth-paths.test.mjs`: CMS authorization/validation/persistence and safe login return-path checks.
- `node --test tests/telegram-auth.test.mjs`: isolated RSA signature, nonce/replay, customer session/isolation, logout, configuration, and owner-boundary checks; no real Telegram account is used.
- `node tests/backend-http.mjs <local-preview-url>`: optional integration suite; refuses production Sites URLs. Requires a local authenticated test identity and a matching development-only `ADMIN_EMAIL`.

The implementation was visually reviewed on the managed browser in desktop and 390px embedded mobile viewports. Search, product browsing, cart quantity updates, coupons, and anonymous admin protection were checked in the browser. The executor could not reach the browser-isolated preview over HTTP, so the optional HTTP integration suite was not run. Authenticated production checkout and admin writes still require a signed-in owner review.

CMS revision checks: all 21 backend/content/auth-path tests and TypeScript passed. The ten CMS tests call the actual commerce functions through an isolated SQLite-backed D1 adapter; they cover owner checks, origin/body limits, safe images, tokens, resets, competing saves, and real persisted round trips. Storefront regression inspection covered 22 routes plus product details and its option sheet. Browser review covered desktop/mobile login, owner-return links, anonymous Admin protection, and the actual editor component's search/edit/save/conflict/reload UI in an isolated in-memory fixture. That fixture performs no server writes and is excluded from the published source. A production owner save was not performed during this revision.

Local setup, migrations, builds and publication follow the Sites plugin workflow. Do not expose `ADMIN_EMAIL`, local test state, or source credentials in client code. Preserve the existing Site identity in `.openai/hosting.json`.

## Reference layout revision

The storefront now follows the observed mall169 mobile web layout: a 375px centered viewport, red/orange search and category header, exact local reference social icons and promotional banners, two-column product cards, a persistent bottom navigation and cart strip, reference-style category navigation, product details and variant sheet, and the account overview. The existing authenticated customer APIs and administration remain in place.

Reference assets are tracked in `data/reference-assets.json`; all referenced images are served locally. The contact number visible as a visual reference is not wired to the original store; contact actions use the owner's configured phone/Telegram/Facebook, or open the site's support page. Promotional banners and tutorial card are display references, with their purpose explained on the linked pages. Real payments, delivery, reward campaigns, group buying, preorders, loyalty points and a private copy of the original store's backend are not enabled. Test orders are recorded in this site's own database.

Revision checks: TypeScript passes; browser checks confirmed the home layout, product details, both speaker variants, quantity selection, cart updates and WELCOME10 discount calculation. The anonymous checkout correctly requires account sign-in. No live merchant transaction was performed.

### Measured fidelity pass

Matched the public homepage's font stack and measured375px layout:79px header,38px phone strip,89px social row,40px notice,192px banner row,183×172.5px product images and267.5px product cards. Browser measurements confirm the major blocks align with the reference coordinates. Added the /cwap entry and observed original hash aliases, including the PULSE4 gid21510 mapping. The PULSE4 sheet now separates color and Type-C size; its title follows the selected color. This does not constitute a100% copy of private or unobserved commerce systems; full catalog exports, original code/API specifications and merchant integration details are still required for that claim.

## Telegram Mini App automatic customer accounts

The Mini App at `https://t.me/DomkhOrdersBot/mail169bot` must be configured in BotFather to open this storefront's published HTTPS URL: `https://dom-mall-169.dom-dom-7592.chatgpt.site/`. Telegram sends signed `Telegram.WebApp.initData` only to a Mini App opened inside Telegram. Pressing **Start** alone does not securely sign the visitor into an unrelated browser; after **Start → Open**, the Mini App signs in automatically without a registration form.

The root layout loads the Telegram WebApp SDK. If signed launch data exists, it posts to `/api/auth/telegram/miniapp`. The server checks request origin, Telegram's published Ed25519 production signature using the bot ID configured as `TELEGRAM_CLIENT_ID`, a recent `auth_date`, and a valid Telegram user ID. It then creates or resumes the `telegram:<verified-id>` customer record and issues an HttpOnly session cookie; existing orders, profile, and addresses are retained. No Telegram phone number or OTP is requested. Values in `initDataUnsafe` and caller-supplied user IDs must never be trusted for authentication.

The owner dashboard continues to require a distinct ChatGPT owner session. A Telegram customer cannot become an administrator. When opened outside Telegram, the normal public website/login choices remain available. The earlier Telegram Login popup is separate and not needed for the Mini App flow.

**Deployment status:** This GitHub source includes the Mini App automatic sign-in implementation. A new Sites deployment and a real Telegram Start → Open test are still required before marking the live integration as working. In BotFather, make sure `mail169bot` is linked to the actual published store URL; configuring only a Telegram Login Widget Client ID does not configure a Mini App URL.
