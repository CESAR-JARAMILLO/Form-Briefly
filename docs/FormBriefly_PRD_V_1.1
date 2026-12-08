# FormBriefly PRD

**Version:** 1.1 â€” Paid MVP / launch readiness  
**Updated:** December 8, 2026  
**Status:** Proposed requirements; implementation and pricing validation pending.  
**Supersedes:** Version 1.0 (original remains unchanged).  
**Product category:** AI-powered client questionnaire generator

## Version 1.1 changes

- Introduce prepaid questionnaire credits and Stripe Checkout; no subscription required.
- Add server-side credit accounting, payment verification, generation cost controls and usage monitoring.
- Retain Resend submission notifications, starting on the free tier with quota-aware delivery.
- Preserve the original single-prompt questionnaire workflow and existing functionality; no Markdown import or AI response analysis.

## Problem

Freelancers, agencies and consultants spend unnecessary time determining what questions to ask clients, manually creating questionnaires and organizing responses. This delays client discovery and reduces the time available for delivering valuable services.

## Users

FormBriefly is designed for freelancers, marketing agencies, website developers, designers, consultants and service-based businesses that need to gather information from clients or prospective customers.

The application is intended for users without technical knowledge or experience with form builders.

## First version (MVP)

1. The user creates an account or logs in.
2. The user describes their client, professional capabilities and objectives in a single prompt.
3. If the user has no available credits, they purchase a prepaid credit package through Stripe Checkout; their prompt is preserved.
4. The application verifies payment and available credits, reserves one credit, and AI generates an interactive questionnaire.
5. The user previews and edits the questionnaire.
6. The user publishes the questionnaire and receives a unique shareable link.
7. The user sends the link to their client.
8. The client completes and submits the questionnaire without creating an account.
9. The user receives an email notification when delivery is available; the saved response is always accessible in the dashboard.
10. The user views, copies or exports the completed responses.

## How each feature behaves

### 1. User authentication

**Normal behavior:** Users create an account, log in and access their private dashboard.

**When something goes wrong:** Display clear error messages for invalid credentials, existing accounts or authentication service failures. Allow users to recover their passwords.

### 2. AI questionnaire generation

**Normal behavior:** The user enters a natural-language prompt describing their client and what they want to accomplish. The prompt may also include information about the user's services, skills or professional capabilities.

AI generates strategically relevant questions, organizes them into sections and assigns appropriate input types using predefined rules.

Example prompt:

> I'm a marketing agency trying to help an online clothing store generate more leads and increase sales.

AI should prioritize relevant, actionable questions that help the user understand their client's business needs.

Before any AI request, the server validates the prompt, checks account eligibility, applies rate and budget limits, and atomically reserves one available credit. A successful, validated questionnaire must be saved durably before the reserved credit is finalized as consumed. The user sees the remaining balance. Explicit regeneration costs one additional credit and creates a new draft or updates the draft without altering published versions. Manual editing never invokes AI.

**When something goes wrong:**

- If the prompt is empty, request a description.
- If essential information is missing, request clarification.
- If AI generates invalid content, validate the output and attempt a limited correction.
- If no usable questions are generated, preserve the prompt and allow regeneration.
- If the user has no available credits, preserve the prompt, offer checkout, and do not call OpenAI.
- If the generation or spending limit is reached, explain the restriction without deducting a credit.
- If the AI service is unavailable or the generation fails permanently, preserve the prompt and release the reservation exactly once. Allow a new attempt subject to rate and cost limits.
- Limit automatic correction/retries to one additional provider request per generation; account for both attempts in the cost budget. Never retry indefinitely or charge twice for the same successful generation.
- If a request times out or its outcome is uncertain, reconcile the generation record before retrying or releasing the reservation. A duplicate request must return or resume the existing generation instead of starting a second one.

### 3. Automatic form creation

**Normal behavior:** AI generates a structured questionnaire definition. The application validates that definition and renders the corresponding interactive form components.

Supported components:

- Short text
- Long text
- Single choice
- Multiple selections
- Dropdown menus
- Yes/no questions
- Number inputs
- Email inputs
- URL inputs
- Date selection
- Rating scales
- Section headings and descriptions

AI generates structured data rather than executable application code.

**When something goes wrong:** Unsupported or invalid field configurations are flagged for review. Invalid questionnaires cannot be published.

### 4. Questionnaire editing

**Normal behavior:** Users can preview and customize their questionnaires before publishing.

Editing capabilities include:

- Edit questionnaire titles and descriptions.
- Add, edit or remove questions.
- Reorder questions.
- Change input types.
- Modify answer options.
- Mark questions as required or optional.

**When something goes wrong:** Prevent publishing questionnaires with missing question labels, invalid field configurations or incomplete answer options. Preserve unsaved changes when possible and allow the user to retry failed saves.

### 5. Questionnaire publishing and sharing

**Normal behavior:** Publishing a questionnaire generates a unique URL that the user can copy and share through email, text messages or other communication platforms.

Users can enable or disable published questionnaires.

Published questionnaire versions remain associated with their original submissions, even when the questionnaire is subsequently modified.

**When something goes wrong:** Invalid or disabled links display a clear unavailable message. Failed publishing attempts preserve the questionnaire draft.

### 6. Client submission

**Normal behavior:** Clients open the questionnaire through its shared URL, complete the questions and submit their answers without creating an account.

The questionnaire is accessible and responsive on desktop and mobile devices.

After the submission is successfully stored, the client receives a confirmation message.

**When something goes wrong:**

- Highlight missing required answers.
- Display validation messages for invalid responses.
- Preserve entered answers when a submission fails while the form remains open.
- Allow clients to retry unsuccessful submissions.
- Prevent duplicate submissions caused by repeated clicks or network retries.

### 7. Response collection

**Normal behavior:** Submitted answers are stored in the database and become accessible to the questionnaire owner through their dashboard.

Each submission includes its answers, questionnaire version and submission date.

**When something goes wrong:** If the database fails to save a submission, do not display a successful submission message. Allow the client to retry.

### 8. Email notifications

**Normal behavior:** The questionnaire owner receives an email notification after a client successfully submits a questionnaire.

The email includes the questionnaire name, submission date and a link to view the responses. It does not include the client's private answers. Start with Resend's free transactional plan (3,000 emails per month, up to 100 per day as of December 8, 2026). Configure a verified sending domain and server-side API key. A separate mailbox is not required for sending. Use a durable notification record keyed to the submission to prevent duplicate alerts.

**When something goes wrong:** If email delivery fails, a provider quota is exhausted or the service is unavailable, the submission remains available in the dashboard. Record the delivery status and reason; defer eligible transient or quota-limited notifications until sending is available, using bounded retries and deduplication. Permanent failures are marked failed, not delivered. Notification failures do not affect response collection. Reserve capacity for any other emails sent through the same Resend account. Do not automatically upgrade or enable paid overages without owner approval.

### 9. Response export

**Normal behavior:** Users can export individual completed questionnaires as Markdown or JSON, or copy responses to their clipboard.

Exports include the original questions and their corresponding answers.

**When something goes wrong:** Display an appropriate message when no responses are available or an export fails.

### 10. User dashboard

**Normal behavior:** Users can:

- Create new questionnaires.
- View available credit balance, generation usage and purchase history; purchase additional credits.
- View existing questionnaires.
- Edit draft questionnaires.
- Duplicate questionnaires.
- View publication status.
- Access submitted responses.
- Enable or disable questionnaires.
- Delete questionnaires.

**When something goes wrong:** Display helpful empty states when no questionnaires or responses exist. Request confirmation before permanently deleting questionnaires and associated responses.

### 11. Prepaid credits and payments

**Normal behavior:** New accounts start with zero credits. Offer one initial package: $5 USD for 20 questionnaire generations (proposed launch price, configurable server-side). One credit covers one successful AI-generated questionnaire or explicit regeneration. Manual edits, previews, publishing, sharing, submissions, viewing answers, exports and duplicating existing forms do not consume credits. No recurring subscription or automatic credit purchase is required. Unused purchased credits carry forward, subject to a published credit/refund policy; the app must not silently expire them.

Users select the package, see the price and credit quantity, and complete one-time payment in Stripe-hosted Checkout. Create the Checkout session server-side using the authenticated account, approved Stripe price ID and a pending payment record. The browser never determines the package price or credit quantity. Grant credits only after a verified Stripe webhook establishes successful payment, with the payment amount, currency, product and account binding checked against the pending record. Credit grant and payment status update occur in a single database transaction. A redirect from Checkout alone is not proof of payment. Display pending status until confirmed.

**When something goes wrong:**

- Cancelled, failed or unpaid checkout grants no credits; preserve the user's prompt and permit retry.
- A delayed webhook leaves payment pending; refresh the balance when confirmation arrives. Reconcile stalled payment records using Stripe's authenticated API.
- Duplicate or concurrent webhook deliveries must never grant duplicate credits. Enforce unique provider payment/session identifiers and idempotent credit transactions.
- Refunds and chargebacks are reconciled against the original purchase. Reverse the appropriate credits using audited ledger entries, and suspend new paid generations if already-spent credits create a deficit. Do not delete historical responses or surprise-charge users. Refund eligibility and handling of partial refunds must be defined before public launch; initial checkout must disclose the policy.
- Existing questionnaires and responses remain usable when the balance is zero, subject to documented abuse and infrastructure limits. No credits are required from clients who submit forms.

### 12. AI and infrastructure cost controls

**Normal behavior:** Use a dedicated server-side OpenAI project/key. Start by evaluating `gpt-5.4-mini` for questionnaire quality and structured output. Log actual model, input/output tokens, provider attempts, timestamps, estimated costs and generation outcomes. Use configurable limits and enforce them on the server, not in UI alone.

Proposed initial settings (validate against the existing implementation before launch):

| Control | Initial setting |
|---|---|
| User prompt length | 2,000 characters |
| AI input budget | 3,000 tokens per provider attempt, including instructions and schema |
| AI output budget | 4,000 tokens per provider attempt, including billed reasoning tokens where applicable |
| Questions per generated questionnaire | Maximum 20 |
| Concurrent generations | One per user |
| Automatic retries | At most one additional attempt |
| Project AI spending ceiling | $10/month initially; owner-adjustable |
| Credits required | One reserved before any billable generation |

Implement an application-side global spending gate that atomically reserves the worst-case permitted API cost for each attempt, accounting for in-flight requests, retries and failed attempts. Reconcile with observed usage and provider billing. Configure OpenAI hard spend enforcement if available, plus alerts at 80% and 95% of the budget. Provider controls may have reporting delays; do not depend on them as an instantaneous cap. Restrict requests to approved models, disallow unnecessary paid tools, and use no AI on public forms or submissions.

Set finite per-account and per-link submission rate limits, payload-size limits, storage/retention policies and notification quotas before production. Exact storage and submission allowances are open decisions to be validated against hosting/database costs and communicated to users; do not promise unlimited lifetime service for a one-time payment.

**When something goes wrong:** Stop new AI requests when the application budget or provider quota is reached, and explain that generation is temporarily unavailable without consuming user credits. Reconcile uncertain requests and release unused budget reservations safely. Log failed attempts because they may still incur API charges. Keep ordinary questionnaire management and saved responses available. Alert the operator when usage approaches infrastructure or email limits. Never grant unpaid AI access to bypass a billing or quota error.

## Data

The application uses a relational database with structured JSON fields to accommodate different questionnaire definitions and response types.

| Table | Data stored |
|---|---|
| Users | User ID, name, email, account creation date |
| Questionnaires | Questionnaire ID, owner ID, title, description, original prompt, draft structure, status, timestamps |
| Questionnaire versions | Version ID, questionnaire ID, published questions, input types, answer options, validation rules, publication date |
| Share links | Link ID, questionnaire version ID, secure token hash, active status, creation date |
| Submissions | Submission ID, questionnaire version ID, share link ID, submitted answers, submission date, retry identifier |
| AI generations | Generation ID, user ID, questionnaire ID, idempotency key, generation status, reserved credit reference, model, attempt count, input/output token totals, estimated cost, failure reason, timestamps |
| AI generation attempts | Attempt ID, generation ID, model, reserved cost, actual token usage, estimated cost, status, provider request reference, timestamps |
| Credit wallets | Owner ID, available and reserved credit quantities, any credit deficit, timestamps |
| Credit transactions | Ledger entry ID, owner ID, operation (purchase, reserve, consume, release, reversal or adjustment), quantity, payment/generation reference, unique idempotency key, timestamp |
| Credit packages | Package ID, approved Stripe price ID, credit quantity, amount in minor currency units, currency, active status |
| Payments | Payment ID, owner ID, package snapshot, Stripe Checkout session/payment identifiers, amount, currency, payment/refund/dispute status, timestamps |
| Payment webhook events | Stripe event ID (unique), processing status, related payment, timestamps; only necessary metadata retained |
| AI budget usage | Budget period, reserved and reconciled API costs, configured ceiling, timestamps |
| Notifications | Notification ID, unique submission/type reference, recipient, delivery status, provider message ID, attempt count, failure reason, next retry time, timestamps |

Each submission remains associated with the exact questionnaire version completed by the client. The payment and credit ledger is auditable and server-controlled; financial records must not cascade-delete when a questionnaire is removed. Wallet balances, reservations and ledger entries are updated in database transactions with nonnegative available/reserved balances, uniqueness constraints and explicit deficit handling. Actual migration/table names should be reconciled with the existing Supabase schema; this is a logical data model, not an instruction to replace existing tables.

## Integrations

| Service | Purpose |
|---|---|
| OpenAI API | Generate client questionnaires using structured outputs. |
| Vercel AI SDK | Manage AI requests and provide flexibility for future AI providers. |
| Supabase PostgreSQL | Store questionnaires, published versions, share links and responses. |
| Supabase Auth | Manage authentication, registration and account recovery. |
| Resend | Send transactional email notifications after successful client submissions, starting on the free plan. |
| Stripe Checkout and webhooks | Collect one-time prepaid credit purchases; verify payments, reconcile refunds and disputes, and grant credits exactly once. |
| Vercel | Host and deploy the application. |

One-time payments are included in v1.1. Subscriptions and dedicated file storage remain outside the MVP. Use Stripe-hosted Checkout; do not store card numbers or security codes.

### Recommended development stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Zod
- React Hook Form
- Vitest
- Playwright

## Pricing and operating cost assumptions

The following are planning estimates, not actual measured usage or finalized customer pricing. Provider rates checked December 8, 2026; recheck before launch.

| Item | Starting assumption |
|---|---|
| Paid credit package | $5 USD for 20 credits; $0.25 per generation |
| GPT-5.4 mini input | $0.75 per million tokens |
| GPT-5.4 mini output | $4.50 per million tokens |
| Example AI request | 1,500 input + 2,000 output tokens = $0.010125 (about one cent) |
| Conservative AI cost allowance | $0.05 per successful generation, including variability and retries |
| Stripe standard US domestic card fee | 2.9% + $0.30 per successful transaction |
| Resend Free | $0; 3,000 emails/month; 100/day |
| Resend Pro | $20/month for 50,000 emails; evaluate only if needed |
| Supabase / hosting | Existing stack; verify plan limits, commercial hosting requirements and production costs before launch |

At the proposed $5 package price, the domestic card processing fee is approximately $0.45. Reserving $1.00 for 20 AI generations at $0.05 each leaves approximately $3.55 in contribution per package (71% before fixed costs, additional fees, support, email/storage overages, taxes, refunds and acquisition costs). The configured maximum of 3,000 input and 4,000 output tokens is approximately $0.02025 per attempt at the quoted model rates, or $0.04050 for two attempts, excluding any paid tools (disabled). Failed generations, clarification calls if used, provider changes and abuse can raise the effective cost per successful questionnaire. Measure actual usage and adjust pricing or limits accordingly.

Prepaid credits reduce exposure to unpaid AI generation, but do not guarantee zero out-of-pocket expenses: OpenAI requires funded billing, Stripe payouts may be delayed, and hosting, email, refunds and disputes can create costs. Keep a small operating reserve and account for outstanding unused credits. Use a pre-generated demo to show the experience without a billable AI request. Do not offer unlimited free AI generation.

Official references:

- [OpenAI model pricing](https://developers.openai.com/api/docs/pricing)
- [OpenAI project spend limits](https://help.openai.com/en/articles/9186755-managing-projects-in-the-api-platform)
- [OpenAI prepaid billing](https://help.openai.com/en/articles/8264644-setting-up-and-managing-prepaid-api-billing)
- [Stripe US pricing](https://stripe.com/pricing)
- [Resend pricing](https://resend.com/pricing)

## Rules

- Users can only access and manage questionnaires belonging to their accounts.
- Unpublished questionnaires remain private.
- Clients do not need accounts to complete published questionnaires.
- Anyone possessing an active share link can access its published questionnaire.
- Clients cannot access other submissions or the questionnaire owner's dashboard.
- Submitted answers remain private and accessible only to the questionnaire owner.
- Disabled questionnaires cannot accept new submissions.
- Published questionnaire versions remain associated with historical responses.
- Users are informed that questionnaire-generation prompts are processed by an AI provider.
- Submitted client answers are not sent to AI during the MVP.
- AI-generated questionnaire definitions must pass server-side validation.
- Client submissions must pass server-side validation.
- AI-generated content must never execute arbitrary code.
- API keys and sensitive credentials must remain server-side.
- Rate limits must protect AI generation and public submission endpoints from abuse.
- Users must have sufficient purchased credits before any billable AI generation. New users have zero credits; no paid subscription is required.
- Credit prices, balances, payment status and generation costs are authoritative on the server. Clients cannot write wallet, ledger, budget or payment records directly; enforce RLS and narrowly scoped server privileges.
- Only verified successful payments may grant credits; webhook signatures, account binding, amount and currency must be verified. Credit grants and generation requests must be idempotent.
- Reserve one credit before generation and consume it only after a valid questionnaire is saved. Release failed reservations exactly once after resolving uncertain outcomes.
- Authenticated users can view only their own credit balance, payment history and generation activity. Never expose Stripe secrets, payment credentials, or raw provider webhook payloads to users.
- Server-side limits govern request size, concurrency, retries, model choice, spend, submissions and email delivery. No unrestricted free generation endpoint.
- Email notifications contain no submitted answers. Resend receives only necessary delivery data; email quota exhaustion must not prevent response storage.
- Keep payment and AI test keys separate from production; never enable `FORMBRIEFLY_E2E_MOCK=1` in production.

## Not in the first version

- Markdown questionnaire import.
- AI analysis of client responses.
- AI business needs assessments.
- AI service recommendations.
- Automated proposal generation.
- Lead scoring.
- CRM integrations.
- Advanced drag-and-drop form builders.
- Conditional question logic.
- Advanced branding and customization.
- Custom domains.
- Team collaboration.
- Marketing funnels.
- Recurring subscriptions, automatic credit replenishment, multiple pricing tiers and advanced billing management.
- Client file attachments.
- Advanced reporting and analytics.

## How we'll know it works

### Authentication

- [ ] A new user can create an account.
- [ ] An existing user can log in and access their dashboard.
- [ ] Users can recover their passwords.

### Questionnaire generation

- [ ] A user can generate a questionnaire from a single prompt.
- [ ] Generated questions reflect the client's business and stated objectives.
- [ ] Questions align with the user's professional capabilities when provided.
- [ ] AI selects appropriate interactive input types.
- [ ] Empty prompts and failed AI requests display helpful error messages.

### Questionnaire editing

- [ ] Users can preview generated questionnaires.
- [ ] Users can add, edit, remove and reorder questions.
- [ ] Users can change input types and answer options.
- [ ] Users can configure required and optional questions.
- [ ] Invalid questionnaires cannot be published.

### Sharing and submission

- [ ] Users can publish questionnaires and copy their unique URLs.
- [ ] Clients can open questionnaires without logging in.
- [ ] Questionnaires work on desktop and mobile devices.
- [ ] Required fields and invalid answers are properly validated.
- [ ] Clients can successfully submit completed questionnaires.
- [ ] Clients receive confirmation only after their responses are saved.
- [ ] Network retries do not create duplicate submissions.
- [ ] Disabled questionnaires cannot accept new submissions.

### Response management

- [ ] Questionnaire owners can view completed responses.
- [ ] Questionnaire owners receive email notifications upon submission.
- [ ] Failed email notifications do not prevent response collection.
- [ ] Responses can be copied or exported as Markdown and JSON.
- [ ] Editing questionnaires does not corrupt previous submissions.
- [ ] Users can duplicate and delete questionnaires.

### Credits and payments

- [ ] A new account starts with zero available credits; attempting generation makes no OpenAI request and prompts checkout.
- [ ] A $5 test-mode purchase grants exactly 20 credits only after a verified successful payment event.
- [ ] Cancelling checkout, failed payments, a fabricated redirect or an invalid webhook signature grants no credits.
- [ ] Duplicate and concurrent payment events grant the package exactly once.
- [ ] One successful generation consumes one credit; explicit regeneration consumes one additional credit.
- [ ] Invalid or failed generations release the reserved credit after reconciliation; duplicate requests do not deduct twice.
- [ ] Concurrent generation requests cannot overspend a wallet or exceed the per-user concurrency limit.
- [ ] Refund and dispute events reverse the correct credits once; spent-credit deficits block new generation without deleting existing work.
- [ ] Users can view their balance and purchase history; another account cannot access or modify those records.
- [ ] Editing, publishing, sharing, submissions and exports continue to work with zero credits, subject to documented usage limits.

### Cost controls and notifications

- [ ] Excessive prompt size, invalid field configurations and questionnaire lengths beyond the generation limit are rejected or flagged before publishing.
- [ ] AI calls respect configured input/output budgets and retry limits; model and token usage are recorded for successful and failed attempts.
- [ ] The application blocks new AI requests when its global budget is exhausted, including concurrent reservations.
- [ ] The server handles provider quota errors without consuming a credit for a failed generation.
- [ ] Resend free-tier daily/monthly quota exhaustion or provider failure does not block submission storage or client confirmation.
- [ ] Transient notification failures are recorded and retried within quota; repeated submission requests do not generate duplicate emails.
- [ ] No automatic paid email plan upgrade or overage activation occurs without operator approval.
- [ ] Real Stripe, OpenAI, Supabase and Resend integration tests pass in a controlled environment before public launch.
- [ ] Production configuration has no mock generation enabled and uses separate test/live credentials.

### Security

- [ ] Unauthorized users cannot access private questionnaires.
- [ ] Unauthorized users cannot access client responses.
- [ ] AI generation and submission endpoints enforce rate limits.
- [ ] AI credentials are never exposed to the browser.

## Product guiding principle

Keep FormBriefly focused on a single workflow:

**Describe â†’ Purchase credits when needed â†’ Generate â†’ Review â†’ Share â†’ Collect**

Every feature included in the first version must directly support this workflow or protect its operating economics. Pricing, limits, refund terms, retention and production infrastructure are provisional decisions to verify before public launch. Version 1.1 adds requirements to the existing MVP; it does not claim these changes are already implemented.

## Value proposition

**One prompt. Client-ready questionnaires.**

Create tailored client questionnaires with AI, share a link, and collect answers without manually building a form.