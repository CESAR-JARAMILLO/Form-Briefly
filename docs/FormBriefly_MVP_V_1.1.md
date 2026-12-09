# FormBriefly â€” MVP

**Version:** 1.1 â€” Paid MVP / Launch Readiness  
**Updated:** December 8, 2026  
**Status:** Proposed scope; implementation, pricing and operating limits require validation.  
**Reference:** `FormBriefly_PRD.md` (v1.1)

**Product objective:** Help freelancers, agencies and service-based businesses generate tailored client questionnaires from a single AI prompt, share them through a link and collect completed responses, while using prepaid credits to support sustainable AI generation costs.

This document defines the MVP scope and completion criteria at a high level. The PRD remains the authoritative reference for detailed requirements, architecture, business rules and acceptance tests. Neither document establishes that the proposed features are already implemented.

## 1. MVP features

| Feature | Description |
|---|---|
| User authentication | Create an account, log in, recover a password and access a private dashboard. |
| Prepaid generation credits | Start with zero credits, purchase credits, view the available balance and review generation usage and purchase history. |
| One-time payments | Purchase credits through Stripe Checkout. Grant credits only after verified successful payment, without duplicate grants. No subscription required. |
| AI questionnaire generation | Generate relevant client questions from a single natural-language prompt describing the client, objectives and optionally the user's professional capabilities. |
| Automatic form creation | Generate validated structured questionnaire data and assign appropriate interactive input types. |
| Questionnaire editing | Add, edit, remove and reorder questions; change input types, answer options and required-field settings. |
| Questionnaire preview | Preview the client-facing questionnaire before publishing. |
| Questionnaire publishing and sharing | Publish an immutable questionnaire version, generate a unique shareable link and manage its availability. |
| Client submission | Allow clients to complete and submit active questionnaires without an account, with server-side validation and duplicate-retry protection. |
| Response collection | Store and display completed questionnaires, preserving the exact published version answered by each client. |
| Email notifications | Notify owners of successful submissions through Resend when delivery is available. Email failure does not prevent response collection. |
| Response export | Export individual responses as Markdown or JSON, or copy them to the clipboard, including original questions and corresponding answers. |
| Questionnaire management | Create, edit, duplicate, enable, disable and delete questionnaires from the dashboard. |
| Security and cost controls | Enforce ownership, server-side credit accounting, AI spending limits, usage monitoring, rate limits and recoverable failure handling. |

## 2. Supported form components

- Short text
- Long text
- Single choice (radio buttons)
- Multiple selections (checkboxes)
- Dropdown menus
- Yes/no questions
- Number inputs
- Email inputs
- URL inputs
- Date selection
- Rating scales
- Section headings and descriptions

AI produces structured data, not executable code. The application validates and renders the supported components. Invalid questionnaires cannot be published, and client answers must be validated against the corresponding published version.

## 3. Application workflow

1. **Sign in:** Create an account or access the private dashboard.
2. **Describe:** Describe the client and desired objectives in a single prompt.
3. **Purchase (when needed):** If no credits are available, purchase a prepaid package through Stripe Checkout. Preserve the prompt and wait for verified payment confirmation.
4. **Generate:** Reserve one credit and the required AI spending capacity. Generate, validate and save the questionnaire before consuming the credit.
5. **Review:** Preview and edit the questionnaire. Manual editing does not consume credits.
6. **Share:** Publish the questionnaire and send its unique link to the client.
7. **Submit:** The client completes the questionnaire without an account and receives confirmation only after the response is stored.
8. **Collect:** Receive an email notification when available, view saved responses and copy or export answers.

```mermaid
flowchart TD
    A[Sign in and describe client] --> B{Credit available?}
    B -->|No| C[Purchase credits]
    C --> D[Verified payment and credit grant]
    D --> B
    B -->|Yes| E[Reserve credit and AI budget]
    E --> F[Generate and validate]
    F --> G{Valid questionnaire saved?}
    G -->|No| H[Reconcile failure and release credit]
    H --> A
    G -->|Yes| I[Consume credit]
    I --> J[Preview and edit]
    J --> K[Publish and share]
    K --> L[Client submits answers]
    L --> M[Validate and store response]
    M --> N[Confirm submission]
    M --> O[Notify owner when available]
    M --> P[View and export responses]
```

The diagram shows the primary workflow. Detailed pending-payment, timeout, retry and recovery behavior is defined in the PRD.

## 4. Business model and operating limits

### 4.1 Prepaid credits

| Item | Proposed launch configuration |
|---|---|
| Initial account balance | 0 credits |
| Credit package | $5 USD for 20 generations |
| Effective price | $0.25 per successful generation |
| Payment model | One-time purchase; no recurring subscription |
| Successful generation or explicit regeneration | 1 credit |
| Permanently failed generation | 0 credits after reconciliation |
| Manual editing, preview, publishing, sharing, submissions, duplication and exports | 0 credits |

Unused purchased credits carry forward under the published credit/refund policy and must not silently expire. Clients never pay to submit questionnaires. Existing questionnaires and responses remain usable with zero credits, subject to documented usage limits.

Credit and payment operations must be server-controlled and transactional. Checkout redirects alone cannot grant credits. Refunds and disputes must be reconciled without duplicate reversals; applicable credit deficits block new generations without deleting existing work.

### 4.2 Initial AI and notification controls

| Control | Proposed initial setting |
|---|---|
| AI model | Evaluate `gpt-5.4-mini` |
| Prompt length | Maximum 2,000 characters |
| Input token budget | 3,000 per attempt, including instructions and schema |
| Output token budget | 4,000 per attempt, including billed reasoning where applicable |
| Generated questionnaire length | Maximum 20 questions |
| Concurrent generations | One per account |
| Automatic correction or retry | At most one additional provider attempt |
| Global AI spending ceiling | $10/month initially; operator-adjustable |
| AI budget alerts | 80% and 95% |
| Submission notifications | Resend Free initially; proposed allowance of 3,000/month and 100/day, subject to verification |

Reserve sufficient AI budget before each billable attempt, account for in-flight and failed requests, and block new requests when the budget is exhausted. Preserve prompts and reconcile uncertain outcomes before retrying or releasing reservations. Email retries must be bounded and quota-aware. No automatic paid email upgrade or overage activation without operator approval.

### 4.3 Estimated package economics

| Item | Planning estimate |
|---|---:|
| Package revenue | $5.00 |
| Stripe domestic card processing fee | ~$0.45 |
| AI cost allowance for 20 generations at $0.05 each | $1.00 |
| Remaining contribution before other costs | ~$3.55 (71%) |

These estimates are inherited from the v1.1 PRD, not independently verified prices or measured profit. Hosting, storage, email, failed requests beyond the allowance, support, refunds, disputes and taxes may reduce contribution. Prepaid credits reduce unpaid AI usage but do not eliminate the need for an operating reserve.

Confirm pricing, provider plans, refund terms and sustainable submission, storage and retention limits before public launch. Use a pre-generated demonstration instead of offering unlimited free AI generation.

## 5. Recommended technology stack and system design

| Technology | Purpose |
|---|---|
| Next.js | Full-stack application framework |
| TypeScript | Type-safe development |
| React | User interface |
| Tailwind CSS | Styling |
| shadcn/ui | UI components |
| OpenAI API | Structured AI questionnaire generation |
| Vercel AI SDK | AI integration |
| Zod | Schema and runtime data validation |
| React Hook Form | Dynamic form management |
| Supabase PostgreSQL | Database, questionnaire versions, responses, credits, payments and operational records |
| Supabase Auth | Authentication and account recovery |
| Stripe Checkout and webhooks | Hosted one-time payments and verified financial events |
| Resend | Transactional email notifications |
| Vercel | Hosting and deployment |
| Vitest and Playwright | Unit, integration and end-to-end testing, as appropriate |

**Recommended architecture:** A single Next.js application with clear internal responsibilities for questionnaires, responses, AI generation, billing and notifications. Use managed external services and PostgreSQL transactions rather than introducing microservices or unnecessary infrastructure.

Keep sensitive credentials and financial mutations server-side. Enforce ownership and Supabase Row Level Security. Separate immutable published versions from editable drafts, and persist notification records so email delivery can be recovered independently of client submissions. Reconcile these requirements with the existing repository and database migrations before changing working functionality.

## 6. Outside the MVP

- Markdown questionnaire import.
- AI analysis of client responses, AI business assessments or service recommendations.
- Automated proposals, lead scoring, CRM integrations and marketing funnels.
- Advanced drag-and-drop builders or conditional question logic.
- Advanced branding, customization and custom domains.
- Team collaboration.
- Recurring subscriptions, automatic credit replenishment, multiple pricing tiers and advanced billing management.
- Client file attachments and dedicated file storage.
- Advanced reporting and analytics.

These exclusions are not commitments to future development.

## 7. MVP completion and paid launch criteria

The functional MVP is complete when a user can purchase credits, generate a relevant questionnaire from a single prompt, review and publish it, share it with a client and successfully receive the client's answers.

### 7.1 Functional completion

- [ ] Account creation, sign-in, password recovery and private dashboard work.
- [ ] Verified one-time payments grant the correct number of credits exactly once.
- [ ] Generation requires an available credit and respects configured AI limits.
- [ ] A successful saved generation consumes exactly one credit; failed generations release reservations after reconciliation.
- [ ] All supported form types can be rendered, validated and edited.
- [ ] Users can preview, publish, share, duplicate, enable, disable and delete questionnaires.
- [ ] Clients can submit valid answers without accounts on desktop and mobile.
- [ ] Submission confirmation occurs only after storage succeeds; retries do not create duplicates.
- [ ] Historical responses remain tied to their published versions.
- [ ] Owners can view, copy and export private responses even when email delivery fails or their credit balance is zero.
- [ ] Notifications are recorded and delivered when available, with bounded retries and quota handling.

### 7.2 Paid launch readiness

- [ ] Confirm pricing, model selection, refund/credit policy and provider costs.
- [ ] Define public submission limits, payload limits, storage and retention policies, and recovery behavior for uncertain requests.
- [ ] Resolve questionnaire republication/share-link behavior and regeneration behavior.
- [ ] Verify authorization, RLS, payment signatures, transactional accounting, concurrency, idempotency and spending controls.
- [ ] Verify reliable recovery for stalled payments, generation reservations and deferred notifications.
- [ ] Publish applicable privacy notices, commercial terms and usage limits.
- [ ] Confirm commercial hosting, backups, monitoring, verified sending domain and an operating reserve.
- [ ] Pass controlled real integration tests for Stripe, OpenAI, Supabase and Resend, and the applicable acceptance criteria in the PRD.
- [ ] Separate test and production credentials and ensure `FORMBRIEFLY_E2E_MOCK=1` is never enabled in production.

Functional completion alone does not authorize public paid launch. Launch-critical decisions and tests in the PRD must be resolved first.

## 8. Product positioning

**One prompt. Client-ready questionnaires.**

Create tailored client questionnaires with AI, share a link, and collect answers without manually building a form.

**Core workflow:** Describe â†’ Purchase credits when needed â†’ Generate â†’ Review â†’ Share â†’ Collect.

Keep the product focused on this workflow. Prioritize simplicity, reliability, privacy and sustainable operating costs rather than expanding into a general-purpose form builder or business automation platform.