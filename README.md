# Our Dasar

Our Dasar is a life-move planning app for checking whether real-life expenses can handle a major decision, such as buying a home, renting or moving, buying a car, or having/adopting a child.

## Run Locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## GitHub Pages

This project is set up for GitHub Pages through GitHub Actions. After pushing to `main`, the workflow in `.github/workflows/pages.yml` builds the app and deploys the `dist/` folder.

In the GitHub repository settings, set **Pages** to deploy from **GitHub Actions**.

## Local family preview

Run `node --test src/planning.test.mjs` and `npm run build`. Open the root
`index.html` after building, or run `npm run dev`. Pages uses the built
`dist/index.html`. Each browser/origin has separate, unencrypted local data.
On first load v2 reads v1, leaving the old key intact. No device sync.
Review previously confirmed housing amounts for utilities already included;
the original figures cannot be reliably split. New confirmations exclude utilities.

Listed debt minimums are additional to existing bills; reduce the old monthly
entry when itemizing. Payoff projections assume the full budget can be funded
even when a shortfall is flagged. The after-payoff column is a monthly
what-if, not a predicted savings balance or a change to the actual household.
Negative or flat balances after interest and payments stop projections when
the debt is not shrinking. Protection uses current balances, not future plans.
Reports contain sensitive figures; downloads are local, not submitted.

## Release blockers: no payment system connected

Preview policy: all tools and text downloads free. Keep snapshot, household
editing and existing report access free after expiry. Before selling, approve
the premium scope and move any paid operations behind an authenticated API.
Static Pages, local storage, a return URL or a client clock cannot grant access.

1. Approve terms, refund/privacy policy, provider and account recovery. Provision
   a separate HTTPS service, authenticated sessions, restricted database,
   sandbox secrets and provider-hosted **one-time** checkout. No subscription,
   stored-card renewal, lifetime option or financial profile in checkout metadata.
2. Server creates an order for the authenticated account, fixed 199 USD cents.
   Verify signed webhook and retrieve successful captured payment from provider.
   Match environment, merchant, order, currency, amount and account. Deduplicate
   event IDs and enforce unique payment ID atomically. Store provider-confirmed
   paid_at UTC, expires_at = paid_at + 2,592,000 seconds and revocation status.
3. Check paid_at <= server_now < expires_at and not revoked on each protected
   request. Return the exact expiry to display locally. Handle refunds/disputes,
   missing events and reconciliation. Only a new explicit checkout after expiry
   grants another period. No checkout or entitlement simulation in this build.
4. Sandbox-test wrong amount/account, invalid signatures, replay, cancellation,
   refund, time boundary just before/at expiry, client tampering and manual
   repurchase before seeking production approval. Never push this branch to
   main for testing: that triggers Pages.

No contact link, lead form, analytics or data transfer. Keep referrals off
pending Sam and carrier review of localized disclosures, applicable licensing,
privacy, retention and separate affirmative consent. Approved role would be
licensed life insurance agent only, not investment advisor.

Educational references: [CFPB debt worksheet](https://files.consumerfinance.gov/f/documents/cfpb_ymyg_a-financial-empowerment-toolkit_large-print.pdf#page=313)
and [NAIC life insurance](https://content.naic.org/insurance-topics/life-insurance).
