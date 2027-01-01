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

1. Verify the seller, terms, privacy, tax and refund policy. Provision secure
   authentication, an HTTPS backend, a restricted database and sandbox secrets.
   No financial profile data in payment metadata. No checkout in this build.
2. App subscription: USD 299 cents for month one, then 499 cents monthly until
   canceled. Use a monthly price and first-invoice discount for eligible buyers.
   Require explicit renewal consent, display next charge and date before payment,
   provide self-service cancellation, and prevent duplicate subscriptions.
   Never convert previous one-time purchases into recurring charges.
3. Bundle: separate one-time USD 2499-cent order for the English PDF and XLSX.
   No app access. Store files outside Pages and Git. Issue short-lived private
   download links only after verified payment and order ownership checks.
4. Verify signed webhook events against provider records, matching account,
   environment, price, discount, currency, tax, amount, customer and order.
   Deduplicate event and payment IDs atomically. Authorize app features on
   the server using verified paid invoice periods and revocation status.
5. Sandbox-test first charge, renewal, failed payment, cancellation at period end,
   duplicate events, refund, dispute, invalid signatures, expired links and
   cross-account access before launch approval. Never push to main for testing.

No contact link, lead form, analytics or data transfer. Keep referrals off
pending Sam and carrier review of localized disclosures, applicable licensing,
privacy, retention and separate affirmative consent. Approved role would be
licensed life insurance agent only, not investment advisor.

Educational references: [CFPB debt worksheet](https://files.consumerfinance.gov/f/documents/cfpb_ymyg_a-financial-empowerment-toolkit_large-print.pdf#page=313)
and [NAIC life insurance](https://content.naic.org/insurance-topics/life-insurance).
