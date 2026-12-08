# FormBriefly â€” Product Requirements Document

| Document information | Value |
|---|---|
| Version | 1.1 â€” Paid MVP / launch readiness |
| Updated | December 8, 2026 |
| Status | Proposed requirements; implementation and pricing validation pending |
| Supersedes | Version 1.0 (original remains unchanged) |
| Product category | AI-powered client questionnaire generator |

> This document is the centralized product and technical requirements reference for FormBriefly. It describes intended behavior, not verified implementation status. Reconcile it with the existing application and Supabase migrations before making implementation changes.

## 1. Product overview

### 1.1 Problem

Freelancers, agencies and consultants spend unnecessary time determining what questions to ask clients, manually creating questionnaires and organizing responses. This delays client discovery and reduces time available for delivering services.

### 1.2 Vision and value proposition

**One prompt. Client-ready questionnaires.**

Create tailored client questionnaires with AI, share a link, and collect answers without manually building a form.

FormBriefly should make the following workflow accessible to nontechnical users:

**Describe â†’ Purchase credits when needed â†’ Generate â†’ Review â†’ Share â†’ Collect**

Every MVP feature must directly support this workflow or protect its security, reliability or operating economics. Favor simple, maintainable solutions over unnecessary architectural sophistication.

### 1.3 Target users

- Freelancers and independent consultants.
- Marketing agencies, web developers and designers.
- Service-based businesses gathering information from existing or prospective clients.
- Users without technical knowledge or experience with form builders.

### 1.4 Product objectives

- Reduce the manual effort required to create a relevant client discovery questionnaire.
- Produce usable, editable forms from a single natural-language prompt.
- Provide a low-friction client submission experience without mandatory client accounts.
- Keep collected responses private, durable and easy for owners to retrieve and export.
- Fund AI usage through prepaid credits and maintain predictable operating costs.

No numerical product performance or conversion targets have been approved. Establish baselines after controlled testing rather than treating estimates as measured outcomes.

### 1.5 Version 1.1 changes

- Introduce prepaid questionnaire credits and Stripe Checkout without recurring subscriptions.
- Add server-side credit accounting, verified payment processing, AI cost controls and usage monitoring.
- Retain Resend submission notifications, starting with the free tier and quota-aware delivery.
- Preserve the single-prompt questionnaire workflow and original functionality.
- Continue to exclude Markdown import and AI analysis of client responses.

## 2. MVP scope and decision conventions

### 2.1 Included capabilities

| Capability | Owner-facing outcome |
|---|---|
| Authentication | Register, sign in, recover access and manage private questionnaires |
| Prepaid credits | Purchase credits, view balance and purchase history |
| AI generation | Generate or explicitly regenerate a questionnaire from one prompt |
| Form creation and editing | Preview and customize structured questions without AI charges for manual edits |
| Publishing | Publish a valid questionnaire, copy a share link and enable or disable access |
| Client submissions | Receive validated responses from unauthenticated clients |
| Response management | View, copy and export individual submissions |
| Email notifications | Receive submission alerts when delivery is available |
| Dashboard | Create, duplicate, manage and delete questionnaires |
| Operational controls | Enforce authorization, idempotency, rate limits, cost limits and recovery rules |

### 2.2 Out of scope

- Markdown questionnaire import.
- AI analysis of client responses, business needs assessments or service recommendations.
- Automated proposal generation and lead scoring.
- CRM integrations and marketing funnels.
- Advanced drag-and-drop form builders and conditional question logic.
- Advanced branding, customization and custom domains.
- Team collaboration.
- Recurring subscriptions, automatic credit replenishment, multiple pricing tiers and advanced billing management.
- Client file attachments and dedicated file storage.
- Advanced reporting and analytics.

These exclusions are not commitments to future delivery. The architecture may accommodate future additions without implementing them prematurely.

### 2.3 How to interpret this document

- **Requirement:** Intended v1.1 behavior inherited from the original PRD or an explicit clarification needed to make that behavior consistent. It is not proof that the feature is implemented.
- **Provisional:** A proposed price, limit, model or policy that requires validation before launch.
- **Recommendation:** A suggested implementation or architecture decision; verify compatibility with the existing code and obtain approval where it materially changes behavior, scope or cost.
- **Open decision:** A missing business or technical decision that must not be silently treated as settled.

Requirement identifiers are stable references for implementation, tests and issue tracking. The physical database schema, routes, SDK choices and existing repository conventions take precedence over illustrative names where they satisfy the requirements. Report conflicts rather than silently replacing existing functionality.

## 3. Actors and end-to-end workflow

| Actor | Responsibilities and access |
|---|---|
| Questionnaire owner | Authenticated user who purchases credits, creates forms, publishes links and manages their own responses |
| Client/respondent | Unauthenticated visitor who can view and submit an active published questionnaire via its share link |
| Application server | Authorizes requests, validates data, coordinates providers, enforces limits and performs trusted state transitions |
| Operator | Configures approved prices, limits, provider credentials and operational recovery; no new administrative UI is required |
| External providers | Supabase, OpenAI, Stripe, Resend and hosting services, each limited to its required role |

### 3.1 Primary owner and client journey

1. The owner registers or signs in and opens the dashboard.
2. The owner describes the client, their own capabilities and the project objectives in one prompt.
3. The application validates the prompt and checks eligibility. If no credit is available, it offers checkout and preserves the prompt.
4. The owner purchases credits if needed. The application waits for trusted payment confirmation rather than relying on the browser redirect.
5. The owner initiates generation. The server reserves one credit and the necessary AI spending capacity before a provider request.
6. AI returns a structured questionnaire; the server validates and durably saves it before consuming the credit.
7. The owner previews, edits and publishes the questionnaire, receiving a shareable link.
8. A client opens the link, completes the form and submits without registering.
9. The application validates and durably stores the submission, confirms success to the client and records notification work.
10. The owner receives an email alert when possible and can view, copy or export the response regardless of email delivery.

```mermaid
flowchart TD
    A[Sign in] --> B[Describe client and objectives]
    B --> C{Prompt valid?}
    C -- No --> B
    C -- Yes --> D{Credit available?}
    D -- No --> E[Stripe Checkout]
    E --> F{Verified payment?}
    F -- Pending --> G[Show pending and preserve prompt]
    G --> F
    F -- Failed or canceled --> E
    F -- Yes --> D
    D -- Yes --> H[Reserve credit and AI budget]
    H --> I[Generate and validate questionnaire]
    I --> J{Valid result saved?}
    J -- No --> K[Reconcile failure and release credit]
    K --> B
    J -- Yes --> L[Consume credit and show draft]
    L --> M[Review and edit]
    M --> N[Publish and share]
    N --> O[Client completes form]
    O --> P[Validate and store submission]
    P --> Q[Confirm to client]
    P --> R[Queue owner notification]
    P --> S[Owner views or exports response]
```

The diagram abstracts recovery and budget-limit branches. The authoritative behavior for those cases is defined in Sections 5â€“8.

## 4. System architecture

### 4.1 Architectural approach

**Recommendation:** Retain the existing Next.js application as a modular full-stack application backed by Supabase. Prefer clear internal module boundaries and transactional database operations over new independently deployed services. No microservices, separate message broker or new database are required by this PRD.

This is a logical architecture, not a claim about the existing repository structure or a mandate to rewrite it. Confirm current components, migrations and provider setup before implementing gaps.

```mermaid
flowchart LR
    Owner[Authenticated owner] --> App[Next.js application]
    Client[Public respondent] --> App
    App --> Auth[Supabase Auth]
    App --> Form[Questionnaire and response logic]
    App --> Gen[Generation and validation logic]
    App --> Billing[Payment and credit logic]
    Form --> DB[(Supabase PostgreSQL)]
    Gen --> DB
    Billing --> DB
    Gen --> AI[OpenAI via AI SDK]
    Billing --> Stripe[Stripe Checkout and API]
    Stripe --> Hook[Verified webhook handler]
    Hook --> Billing
    DB --> Notify[Notification and recovery processing]
    Notify --> Resend[Resend]
    Notify --> DB
```

### 4.2 Component responsibilities

| Logical component | Responsibility | Boundary |
|---|---|---|
| Owner interface | Prompt entry, checkout initiation, editor, publishing, dashboard and exports | Never decides prices, balances, authorization or provider cost limits |
| Public form interface | Render an active published version, collect answers, display validation and confirmation | No access to private drafts, other submissions, billing or AI generation |
| Authentication and authorization | Establish identity and enforce resource ownership | Every protected operation independently verifies authorization |
| Questionnaire service | Draft validation, editing, duplication, publication and versioning | Does not mutate historical published definitions |
| Submission service | Validate against the exact published version, store answers and deduplicate retries | Does not call AI; delivery failures do not roll back valid responses |
| Generation service | Validate prompts, orchestrate AI, validate output and record outcomes | Cannot bypass credit or spending gates |
| Billing and credit service | Create trusted checkout sessions, verify payments, manage wallet and ledger | No direct browser writes to financial records |
| AI budget service | Reserve worst-case cost, settle actual/estimated usage and enforce ceilings | Includes in-flight and failed attempts; separate from customer credits |
| Notification service | Deliver alerts, track quota and retry eligible failures | Does not include private response answers in messages |
| Recovery and reconciliation | Resolve pending payments, uncertain generations and notification work | Uses durable records and bounded, idempotent processing |

### 4.3 Integration and technology stack

| Technology | Role |
|---|---|
| Next.js, React, TypeScript | Full-stack application and typed UI |
| Tailwind CSS, shadcn/ui | Responsive user interface and reusable components |
| Zod | Structured input and output validation |
| React Hook Form | Form state and client-side validation |
| Supabase Auth | Registration, login and account recovery |
| Supabase PostgreSQL | Relational persistence, JSON questionnaire definitions, transactions and access policies |
| OpenAI API | Generate questionnaire definitions with structured outputs |
| Vercel AI SDK | AI request handling and provider flexibility |
| Stripe Checkout and webhooks | One-time payments, trusted payment verification and refund/dispute reconciliation |
| Resend | Transactional submission notifications |
| Vercel | Application hosting and deployment |
| Vitest, Playwright | Unit/integration and browser-based end-to-end testing |

The stack above is retained from the existing PRD. Specific versions and current deployment configuration must be verified in the repository. Use Stripe-hosted Checkout; never store card numbers or security codes.

### 4.4 Trust boundaries and API contracts

The following are logical operations, not prescribed route names or HTTP methods. Reuse suitable existing handlers.

| Operation | Caller | Required server-side checks and behavior |
|---|---|---|
| Create/read/update/duplicate/delete draft | Owner | Authenticate, authorize ownership, validate data and preserve history as applicable |
| Start generation | Owner | Validate prompt, eligibility, credit balance, idempotency, concurrency and AI budget |
| Get generation status | Owner | Verify ownership; return safe status/result without exposing provider secrets |
| Create checkout | Owner | Resolve active package and price on server; persist payment binding |
| Payment webhook | Stripe | Verify authenticity, event identity and payment facts; apply transaction idempotently |
| Read wallet or purchase history | Owner | Verify ownership; return safe, read-only financial information |
| Publish or disable | Owner | Validate draft and ownership; apply publication and link state consistently |
| Read public form | Link holder | Verify token and active state; return only published form data |
| Submit answers | Link holder | Validate active link, exact version, payload, rate limits and retry identity |
| Read/export response | Owner | Verify ownership through questionnaire/version relationships |
| Process deferred work | Trusted server process | Authenticate internal invocation and enforce retry, quota and recovery rules |

**Recommended:** Standardize safe error categories (validation, authentication, unavailable resource, insufficient credits, pending, rate limit, service unavailable and retryable failure). Do not expose raw provider messages, secrets or information about another account. For repeated requests, distinguish a retry of the same intent from a new operation.

## 5. Functional requirements

### FR-01 â€” Authentication and private dashboard

- Users can register, sign in, recover passwords and access their private dashboard through Supabase Auth.
- Display helpful errors for invalid credentials, existing accounts and authentication service failures without unnecessarily exposing account existence to unauthenticated callers.
- The dashboard provides questionnaire creation, editing, duplication, publication status, enable/disable controls, response access, deletion, credit balance, generation usage, purchase history and credit purchasing.
- Display clear empty states when no questionnaires or responses exist.
- Require confirmation before permanently deleting a questionnaire and associated responses. Financial and AI accounting history must not be cascade-deleted.
- Duplicating an existing questionnaire creates an independently editable copy without an AI request or credit charge. **Recommended:** copy the form definition only, not its submissions, active links or payment history; the exact source (draft versus published version) should be explicit in the UI.

### FR-02 â€” Prompt entry and AI generation

The owner describes the client, professional capabilities and objectives in a single natural-language prompt. Example:

> I'm a marketing agency trying to help an online clothing store generate more leads and increase sales.

AI must prioritize relevant, actionable discovery questions, align them with the stated capabilities when supplied, organize questions into sensible sections and select supported input types.

- Validate nonempty prompts and configured length limits before any billable call. Request clarification when essential information is missing; preserve the original prompt and any draft.
- Check account eligibility, rate limits, available credits and budget capacity before dispatch. Reserve one credit atomically for each new generation intent.
- Return structured data, not executable code. Validate it on the server, including field types, options, identifiers, limits and overall structure.
- If a provider returns invalid output, permit at most one additional provider request per generation, within the same credit reservation and cost controls. A correction is not a separate customer purchase.
- Durably save a usable, validated result before finalizing credit consumption. A successful generation must consume exactly one credit.
- Explicit regeneration is a new billable generation and must not mutate any published version. It may create a new draft or update the existing draft; the intended behavior must be explicit to prevent accidental overwrites.
- Manual editing never invokes AI. Preserve the prompt on checkout cancellation, payment delay, provider failure or rate/budget restriction.
- A permanently failed generation releases its reserved credit exactly once after uncertain outcomes have been resolved. No usable questionnaire means no consumed credit.
- Duplicate requests must return or resume the existing generation record rather than dispatch another request or consume a second credit.
- Display generation progress/status, actionable errors and updated available balance. Allow an eligible user to try again after a terminal failure.

**Recommendation:** Keep clarification non-billable through deterministic checks or an ordinary user prompt revision. If AI-assisted clarification is later approved, explicitly define its budget and credit accounting before enabling it; it must never provide unrestricted unpaid AI access.

### FR-03 â€” Structured questionnaire creation

Use a shared validated questionnaire definition to render forms, edit drafts, validate answers and generate exports. AI may select only supported field types. Do not interpret generated content as application code, HTML scripts or database instructions.

| Supported component | Expected response | Validation considerations |
|---|---|---|
| Short text | String | Requiredness and configured length |
| Long text | String | Requiredness and configured length |
| Single choice | One option | Must match a defined option |
| Multiple selections | Collection of options | Every selection must be defined; enforce configured limits |
| Dropdown | One option | Must match a defined option |
| Yes/no | Boolean or canonical yes/no value | False/no is a valid answer, not a missing answer |
| Number | Finite numeric value | Configured range if applicable; zero is valid |
| Email | String | Email format and length |
| URL | String | Valid allowed URL format; do not fetch supplied URLs automatically |
| Date | Date-only value | Valid date and configured constraints |
| Rating scale | Numeric or enumerated scale value | Must fall within the defined scale |
| Section heading and description | None | Presentation-only; not a required answer field |

**Recommended logical schema:** questionnaire title, description and ordered sections; each answerable question has a stable identifier, label, field type, required flag and type-specific configuration. Choice fields have defined options with stable identifiers where appropriate. Rating scales have explicit permitted values or bounds. Sections have optional descriptions. Keep presentation-only elements distinct from response fields.

Example (illustrative, not a replacement for the existing Zod schema):

```json
{
  "title": "Client Discovery",
  "description": "Tell us about your business and marketing goals.",
  "sections": [
    {
      "id": "s1",
      "title": "Business Goals",
      "questions": [
        {"id": "q1", "type": "long_text", "label": "What are your primary business goals?", "required": true},
        {"id": "q2", "type": "single_choice", "label": "What is your main sales channel?", "required": true,
         "options": [{"id": "o1", "label": "Online"}, {"id": "o2", "label": "In-store"}, {"id": "o3", "label": "Both"}]}
      ]
    }
  ]
}
```

Validate uniqueness of identifiers, meaningful labels, supported types, complete choice options and valid type-specific configuration. Invalid definitions cannot be published. The generated-question maximum is initially 20; a separate manual editor/publication limit, if required for operating costs, must be approved and communicated rather than inferred automatically from the AI limit.

### FR-04 â€” Preview and editing

Owners can preview forms and modify title, description, question labels, question order, input type, answer options and required/optional settings, and add or remove questions. Preserve drafts and unsaved changes when possible; report failed saves and permit retry.

- Server-side validation governs publication even when client-side validation is present.
- Invalid or incomplete drafts may remain editable if supported by the current data model; they cannot become published forms.
- Changes to a draft must never alter historical submissions or the definitions used to interpret them.
- **Recommended:** Prevent stale edits from silently overwriting newer changes through a version/revision check or equivalent existing mechanism. On conflicts, preserve local changes where practical and offer reload/retry.

### FR-05 â€” Publication and share links

Publishing a valid questionnaire provides a unique URL that can be copied and shared through email, messaging or other channels. A published version is immutable and remains linked to its historical submissions. The owner can enable or disable access. Unpublished drafts are private.

- A public request must resolve to a specific published version and reveal only the fields necessary for rendering.
- Anyone with an active share link can view its published form. Treat the link as a bearer capability; it is not a guarantee of respondent identity or confidentiality from other link holders.
- Invalid, disabled or unavailable links display a clear unavailable message and cannot accept new submissions.
- Failed publication preserves the draft and must not create partially published state.
- **Recommended:** Use opaque, high-entropy tokens. Store a secure token hash rather than raw token where compatible with the current sharing design. If owners must copy existing URLs after reload, the implementation needs a safe retrieval strategy (e.g., protected token storage or an approved link design); a hash alone cannot reconstruct a URL. Never log raw share tokens.
- **Open decision:** Whether republishing produces a new URL, updates an existing URL to a new immutable version, or retains prior version links. Define enable/disable semantics, stale-form handling and existing URL behavior before changing the existing implementation. All options must preserve historical version association and block submissions to disabled resources.

### FR-06 â€” Client submission and durable response collection

Clients complete questionnaires without accounts. Public forms must work on mobile and desktop, be accessible and provide clear field-level validation and a submission confirmation.

- Validate public link status, version, payload size, submission rate and every answer on the server against the exact published definition. Do not trust browser-supplied ownership or questionnaire metadata.
- Reject unknown question identifiers, malformed answers and invalid options; accept valid false, zero and other legitimate values for required fields.
- Store submitted answers, questionnaire version, share link, submission timestamp and retry identifier.
- Acknowledge success only after durable persistence. If storage fails, keep answers while the form remains open and allow retry.
- Deduplicate repeated clicks or network retries. An identical retry of an already saved submission returns the prior successful outcome rather than creating another response or notification.
- **Recommended:** Bind a submission idempotency key to the relevant link/version and request payload. Reject reuse with materially different answers, or require a new submission intent. Recheck publication state within the acceptance transaction to avoid disable/submit races. A previously accepted identical retry may acknowledge that saved result without accepting new answers.
- Do not call AI when loading a public form or accepting a submission. Clients cannot see other submissions or owner account data.

### FR-07 â€” Response access and export

- Owners can view their completed responses from the dashboard, including original questions, answers and submission date.
- Export individual completed questionnaires as Markdown or JSON, or copy responses to the clipboard. Exports use the original published version rather than the latest draft.
- Preserve valid answer values, option labels and meaningful question order in exports; distinguish unanswered optional fields from valid empty-like values such as zero or false.
- Provide clear empty states and export failure messages. Authorize access at every retrieval/export operation; never expose another owner's submissions.

### FR-08 â€” Email notifications

Notify the questionnaire owner after a client response is durably saved. Include questionnaire name, submission date and a link to authenticated response access; never include private answers.

- Use Resend transactional email with a verified sending domain and server-side API key. A separate mailbox is not required for sending.
- Start on the free tier, subject to validation of current quotas. Reserve capacity for other mail sent using the same Resend account.
- Maintain one durable notification record for each submission and notification type; deduplicate retries.
- Provider outage, exhausted quota or delivery failure must never prevent storing or confirming a valid submission.
- Defer eligible transient or quota-limited deliveries and retry within bounded limits. Record failure reasons, attempts, next retry time and provider message reference when available.
- Permanent failures must be marked failed, not delivered. Provider acceptance is not proof of inbox delivery; represent status accurately.
- Never automatically upgrade the plan or enable paid overages without operator approval.
- **Recommended:** Create notification work in the same transaction as the submission (transactional outbox pattern using the existing database), then send independently through a trusted worker or scheduled recovery mechanism. Use provider idempotency when available and reconcile uncertain sends before retrying. Exact delivery-once guarantees cannot be made without appropriate provider support.

### FR-09 â€” Prepaid credits and purchases

New users start with zero credits. Offer one initial package, provisionally $5 USD for 20 generations. No subscription, automatic replenishment or multiple pricing tiers are required.

One credit covers one successful generation or explicit regeneration. Manual edits, previews, publishing, sharing, submissions, viewing responses, exports and duplication do not consume credits. Unused purchased credits carry forward under a published policy; they must not silently expire.

Owners can see available balance, generation usage and purchase history, and purchase additional credits via Stripe-hosted Checkout. If a prompt is awaiting credits, preserve it across checkout and payment confirmation. Do not automatically start a billable generation without a clear existing user intent; exact resume UX should be consistent with the current implementation.

Payment, credit accounting, refund and failure behavior are specified in Section 6.

### FR-10 â€” Operational limits and availability

AI generation must be blocked when account limits, provider quota or the application spending ceiling prevents an eligible request. Existing questionnaires and responses remain accessible and ordinary management continues with zero credits, subject to documented abuse, storage and infrastructure limits.

Public links and notification work must have finite, server-enforced resource limits. Communicate restrictions clearly. Do not promise unlimited lifetime service for a one-time payment. Operational controls are specified in Section 8.

## 6. Payments, credits and transactional consistency

### 6.1 Checkout and payment confirmation

1. Authenticate the owner and resolve the approved active package and Stripe price ID on the server. Ignore browser-supplied price and credit quantity.
2. Persist a pending payment record with owner, package snapshot, amount and currency. Bind the Stripe Checkout session and payment identifiers to this record.
3. Redirect the owner to Stripe-hosted Checkout. Preserve the generation prompt.
4. On return, display pending, confirmed or failed status according to server records; a success URL is not payment proof.
5. Verify the Stripe webhook signature and relevant event/payment data. Validate successful payment, expected amount, currency, product/package binding and owner association against the pending record. Do not grant credits for unpaid events.
6. In one database transaction, grant the package exactly once through the credit ledger, update the wallet and mark the payment confirmed. Return webhook success only after durable processing or safe recognition of a previously completed event.
7. Refresh the displayed balance and allow the owner to proceed. Delayed confirmation stays pending; reconcile stalled payments using Stripe's authenticated API.

```mermaid
sequenceDiagram
    actor Owner
    participant App as Application server
    participant DB as Supabase PostgreSQL
    participant Stripe
    Owner->>App: Select credit package
    App->>DB: Create pending payment with package snapshot
    App->>Stripe: Create hosted Checkout session
    Stripe-->>App: Session reference and URL
    App->>DB: Bind session to payment
    App-->>Owner: Redirect to Checkout
    Owner->>Stripe: Complete payment
    Stripe-->>Owner: Return to application
    Note over Owner,App: Redirect is not payment confirmation
    Stripe->>App: Signed payment event
    App->>App: Verify signature and payment binding
    App->>DB: Atomic grant, ledger entry and payment update
    DB-->>App: Committed or already processed
    App-->>Stripe: Acknowledge
    Owner->>App: Refresh payment and wallet status
    App-->>Owner: Confirmed credits or pending status
```

The diagram shows the normal path; webhook arrival may precede or follow the browser return. Design the payment binding to tolerate either order. Session creation failures, lost responses and repeated checkout requests require recovery or safe retry; the same checkout creation intent should not create untracked payments.

### 6.2 Payment states and invariants

| Logical state | Meaning and allowed effects |
|---|---|
| Pending | Checkout created or payment awaiting trusted confirmation; no credit grant |
| Confirmed | Successful payment verified and purchase ledger entry applied exactly once |
| Canceled / failed | No confirmed payment; no credits granted |
| Partially / fully refunded | Refund facts reconciled against the original purchase, with audited reversals under the approved policy |
| Disputed | Track chargeback/dispute status and required credit adjustments; reconcile resolution without double reversal |

These are logical states; use existing schema values when equivalent. Payment, refund and dispute status may need independent fields rather than a single enum. Do not assume webhook delivery order. Use provider facts and idempotent reconciliation rather than blindly replacing newer state with older events.

### 6.3 Credit ledger and wallet rules

| Operation | Available credits | Reserved credits | Conditions |
|---|---:|---:|---|
| Purchase | Increase (after any approved deficit settlement) | Unchanged | Verified payment; one grant per purchase |
| Reserve | âˆ’1 | +1 | Eligible new generation, no blocking deficit, sufficient balance |
| Consume | Unchanged | âˆ’1 | Valid questionnaire durably saved; once per generation |
| Release | +1, or settle applicable deficit according to policy | âˆ’1 | Terminal failure after reconciliation; once per reservation |
| Reversal | Reduce usable balance; track any deficit explicitly | Do not silently invalidate an active reservation | Verified refund/dispute, correct original-purchase accounting |
| Adjustment | According to approved operation | According to approved operation | Audited, authorized correction only; no arbitrary browser access |

- Wallet available and reserved quantities are nonnegative integers. Deficits are tracked separately and block new paid generation until resolved.
- A reservation has at most one terminal outcome: consume or release. Every mutation is auditable and uniquely tied to its business event.
- Wallet and ledger mutations occur in database transactions with appropriate locking or equivalent atomic conditional updates and uniqueness constraints. Never rely on a browser balance or a read-then-write check outside a transaction.
- Duplicate webhook event IDs, different events referring to the same payment, concurrent requests and retrying generation finalization must not double-grant or double-consume credits.
- A questionnaire deletion must not remove financial history, AI spend history or purchase/reversal associations. Minimize retained personal content in these records.
- Credits and AI budget reservations are distinct: failed provider calls can incur costs without consuming a customer's credit.

### 6.4 Refunds, disputes and outstanding obligations

Reconcile refunds and chargebacks against the original purchase. Reverse appropriate credits using audited entries, suspend new generation if already-spent credits create a deficit, and preserve existing work and historical responses. No surprise charges or deletion of responses as a billing penalty.

**Open decisions (launch blockers):** Define refund eligibility, partial refund-to-credit mapping and rounding, treatment of active reservations during reversals, deficit settlement order, dispute resolution/reinstatement, tax treatment, credit carry-forward terms and disclosures before checkout. The policy must address overlapping refunds and disputes without reversing the same economic amount twice. Technical handlers must use the approved policy, not invent one.

## 7. Generation lifecycle and consistency

### 7.1 Generation states

```mermaid
stateDiagram-v2
    [*] --> Requested
    Requested --> Rejected: Invalid or ineligible
    Requested --> Reserved: Credit and budget admission
    Reserved --> Running: Provider attempt dispatched
    Running --> Validated: Valid output
    Running --> Running: One permitted correction or retry
    Running --> Reconciling: Outcome uncertain
    Running --> Failed: Definitive failure
    Validated --> Succeeded: Persist result and consume credit
    Validated --> Reconciling: Persistence outcome uncertain
    Reconciling --> Succeeded: Confirm committed result
    Reconciling --> Failed: Resolve terminal failure
    Failed --> Released: Release reservation once
    Rejected --> [*]
    Succeeded --> [*]
    Released --> [*]
```

State names are illustrative. The essential guarantees are durable request identity, bounded attempts, one credit outcome and recoverable uncertain states.

### 7.2 Server execution sequence

1. Authenticate, validate prompt and resolve the generation idempotency key. If the intent already exists, return its safe status or result.
2. In an atomic admission operation, enforce one concurrent generation per owner, eligibility and available credits; reserve one credit and initial attempt budget before any billable provider call. Roll back or release unused reservations if admission fails.
3. Persist an attempt record before dispatching the approved model with configured token limits and structured output. Do not enable unnecessary paid tools.
4. Record provider response, outcome and actual usage when reported. Validate generated data. If eligible for one correction/retry, reserve additional attempt budget before dispatch.
5. On success, save the validated questionnaire and finalize credit consumption idempotently. **Recommended:** perform result persistence, successful generation status and ledger finalization in the same database transaction where feasible; this avoids a saved result without credit settlement or a consumed credit without a result.
6. On terminal failure, release the credit once and preserve the prompt. Record charges incurred by failed attempts separately.
7. On timeout or uncertain result, keep a durable recoverable state. Reconcile committed application data and available provider records before allowing another attempt, releasing reservations or declaring failure. Never assume a network timeout means no provider charge.

External calls cannot participate in a PostgreSQL transaction. Do not hold database locks across network requests. Use short transactions, persisted intent/attempt states, idempotent transitions and recovery procedures. If a provider cannot confirm an uncertain outcome, apply a documented conservative resolution policy (open decision); do not indefinitely lock the user out or silently undercount possible charges.

### 7.3 AI output safety and quality

Treat prompts and generated strings as untrusted data. Prompt instructions cannot override authorization, billing, schema restrictions or system limits. Render labels/descriptions safely; do not execute arbitrary generated code, follow generated commands, expose secrets or grant the AI tools to access account records. Do not send submitted client answers to the AI provider. Inform owners that generation prompts are processed by an AI service and avoid unnecessarily sensitive information.

Use representative test prompts across target industries and verify question relevance, actionable wording, section coherence, suitable input types and absence of needless repetition. Automated schema checks are necessary but not sufficient for content quality; sample outputs must also be reviewed before model approval.

## 8. Non-functional requirements and operating controls

### 8.1 AI usage and spending limits

Use a dedicated server-side OpenAI project/key and initially evaluate `gpt-5.4-mini` for structured output and question quality. The model and prices are provisional and must be confirmed before launch.

| Control | Proposed initial setting |
|---|---|
| Prompt length | 2,000 characters |
| AI input budget | 3,000 tokens per attempt, including instructions and schema |
| AI output budget | 4,000 tokens per attempt, including billed reasoning tokens where applicable |
| Generated questions | Maximum 20 |
| Concurrent generations | One per owner |
| Automatic retries/corrections | At most one additional provider request per generation |
| Application AI spending ceiling | $10/month initially, operator-adjustable |
| Credit requirement | One reservation before any billable generation |
| Spending alerts | 80% and 95% of configured budget |

- Enforce model allowlists, prompt size, effective input token budget, provider output limits, retry counts and concurrency server-side. Character limits alone are not token limits. Account for all billable input/output and schema overhead.
- Before each attempt, atomically reserve the worst-case permitted request cost in the application budget, accounting for settled usage and all in-flight reservations. Use appropriate fixed-precision units (e.g., integer microdollars) rather than floating-point currency arithmetic.
- Never dispatch when the required reservation would exceed the ceiling. Maintain conservative reservations for uncertain charges until reconciled. Define the budget period and rollover treatment for in-flight requests before launch; do not lose outstanding exposure at a month boundary.
- Record actual model, input/output tokens (or unknown when not reported), attempt count, timestamps, estimated costs, failure reasons and outcomes. Reconcile with observed provider usage and billing. Do not report estimated costs as actual invoices.
- Configure provider-side hard enforcement if available, plus alerts at 80% and 95%. Provider controls and reporting can lag and are not an instantaneous application-level guarantee.
- Restrict keys to the intended service/project, disable unnecessary paid tools and never use AI on public forms or submitted answers.
- Stop new requests when provider quota or application budget is exhausted. Preserve prompts, release unused customer reservations safely and keep ordinary questionnaire management available. Log failed provider calls because they can still incur charges.
- Notify the operator as spending approaches limits. Do not bypass cost controls or grant unrestricted unpaid AI requests.

### 8.2 Security and authorization

| Resource | Required access policy |
|---|---|
| Owner profile, drafts, questionnaire management | Authenticated owner only |
| Published form definition | Active share link holders, with a limited public projection |
| Responses and exports | Authenticated owner only |
| Wallet, ledger, payment and AI generation records | Owner may read safe own-account information; trusted server performs protected mutations |
| AI budget, webhook payloads and recovery records | Trusted server/operator only; no public access |
| Provider credentials and privileged database keys | Server-side only |

- Apply Supabase row-level security (RLS) and narrowly scoped server privileges. Check ownership on every protected operation, including indirect access through questionnaire versions, links, submissions and exports.
- Do not grant anonymous clients direct unrestricted read/write access to submission or questionnaire tables. Public submission must use an authorized, validated and narrowly scoped server operation.
- Never expose service-role keys, Stripe secrets, webhook signing secrets, Resend keys or OpenAI API keys in browser code, logs or client error responses.
- Verify webhook signatures using the provider-required request representation. Reject untrusted events without granting credits.
- Validate all untrusted input on the server, use safe rendering, enforce payload limits and protect endpoints against automated abuse and cross-account access. **Recommended:** include CSRF defenses appropriate to cookie-based mutations, origin checks where relevant and safe handling of URLs and output exports.
- Apply finite per-owner and per-link rate limits for AI generation and public submissions. Exact rate-limit values and implementation must be approved before production; anonymous rate limiting should not rely exclusively on a single untrusted client-supplied identifier.
- Keep test and production credentials separate. Never enable `FORMBRIEFLY_E2E_MOCK=1` in production.

### 8.3 Privacy and data lifecycle

- Prompts may be sent to the AI provider; disclose this clearly to questionnaire owners. Submitted answers are never sent to AI during the MVP.
- Owners can access only their own collected responses. Notifications disclose only necessary delivery data, questionnaire name, submission date and an authenticated response link, not private answers.
- Public form access must not reveal private prompts, unpublished drafts, owner account details or other clients' submissions.
- Avoid placing prompts, private answers, credentials, raw share tokens or raw payment payloads in operational logs. Retain only the metadata necessary for debugging, billing and recovery.
- Confirm deletion of questionnaires and related responses before performing it. Deletion must prevent further public submissions and preserve required financial and usage audit records.
- **Open decisions:** Retention periods for drafts, versions, responses, notifications and financial records; handling account deletion; backups and restoration; privacy notice and respondent disclosure; permitted data categories; treatment of personal data in AI prompts and provider retention. Establish these before launch, including any legally required record retention and deletion exceptions. No unsupported compliance certification is implied.

### 8.4 Reliability and recovery

- Keep the database authoritative for published definitions, submissions, financial state and generation outcomes. The browser is not a durable source of truth.
- Use bounded retry policies, idempotency and durable recovery records for external operations. Separate provider failures from successful application persistence.
- Recover stalled payment events, interrupted generation finalization, expired/uncertain attempts and eligible notification work. The exact scheduling mechanism is a recommendation to be selected against current deployment capabilities; do not assume background work after an HTTP response will reliably complete.
- **Recommended:** use a trusted scheduled recovery process backed by existing database records rather than introducing separate queue infrastructure. Define a recovery interval, maximum attempts, timeout policy and manual escalation path before production.
- Keep the dashboard and historical responses available during AI and email outages where the application/database itself remains available. Surface service errors accurately instead of claiming success.
- Establish and test database backup and recovery procedures before production. No recovery time or recovery point target has yet been approved.

### 8.5 Performance, accessibility and resource constraints

- Owner and public form interfaces must be responsive on mobile and desktop, with accessible labels, keyboard navigation, focus behavior, validation messages and meaningful loading/empty/error states.
- Avoid unnecessary provider calls during ordinary navigation and manual editing. Do not expose long-running generation as a permanently blocked interface; support safe recovery by persisted generation identity.
- Keep public form responses limited to the fields necessary for rendering. Use appropriate indexes and pagination/limited queries for questionnaire and response lists as volume grows.
- Define finite per-account/per-link submission allowances, payload and answer-size limits, storage/retention policies and notification quotas before public launch. Reconcile them with provider and hosting costs and disclose them to users. Do not assume unlimited submissions, storage, email or indefinite service.
- Numeric latency, throughput and availability targets are not established. Measure representative form loads, draft saves, submission persistence and generation durations in a controlled environment; approve launch thresholds based on observed behavior and user expectations.

### 8.6 Observability and operator controls

Capture sufficient non-sensitive operational metadata to investigate failures and reconcile usage:

| Area | Signals |
|---|---|
| Generation | Status, model, attempts, token usage, estimated/observed cost, duration, failure category and unresolved reservations |
| Billing | Pending/confirmed payments, duplicate events, verified refunds/disputes, wallet discrepancies and deficits |
| AI budget | Configured ceiling, reserved versus settled usage, remaining capacity and threshold alerts |
| Submissions | Successful and failed saves, duplicate retries, validation/rate-limit failures |
| Notifications | Pending, deferred, accepted/delivered when confirmed, failed and quota-limited work |
| Infrastructure | Application errors, database/storage usage, provider quotas and recovery failures |

No advanced analytics dashboard or admin product feature is required. Use existing provider dashboards, logs and secure operator procedures. Alert the operator when AI, database, hosting or email limits approach exhaustion. Protect operational data from unauthorized access.

## 9. Logical data model

Use a relational database with validated structured JSON fields for flexible questionnaire definitions and answers. Reconcile this logical model with the existing Supabase schema and migration history; it is not an instruction to replace existing tables or create all tables under these exact names.

| Entity | Required logical data |
|---|---|
| Users / profiles | User ID (linked to auth identity), name, email, account creation date |
| Questionnaires | ID, owner ID, title, description, original prompt, draft structure, status, timestamps |
| Questionnaire versions | ID, questionnaire ID, immutable published questions, input types, options, validation rules, publication date |
| Share links | ID, questionnaire version ID, secure token hash or approved equivalent, active status, creation date |
| Submissions | ID, questionnaire version ID, share link ID, answers, submitted date, retry identifier |
| AI generations | ID, owner ID, questionnaire reference, idempotency key, status, reserved credit reference, model, attempt count, input/output token totals, estimated cost, failure reason, timestamps |
| AI generation attempts | ID, generation ID, model, reserved cost, actual token usage when known, estimated cost, status, provider request reference, timestamps |
| Credit wallets | Owner ID, available and reserved credit quantities, explicit deficit, timestamps |
| Credit transactions | Ledger ID, owner ID, operation (purchase/reserve/consume/release/reversal/adjustment), quantity, payment/generation reference, unique idempotency key, timestamp |
| Credit packages | ID, approved Stripe price ID, credit quantity, amount in minor currency units, currency, active status |
| Payments | ID, owner ID, package snapshot, Stripe Checkout/payment identifiers, amount, currency, payment/refund/dispute status, timestamps |
| Payment webhook events | Unique Stripe event ID, processing status, related payment, timestamps, only necessary retained metadata |
| AI budget usage | Budget period, reserved and reconciled cost, configured ceiling, timestamps |
| Notifications | ID, unique submission/type reference, recipient, status, provider message ID, attempt count, failure reason, next retry time, timestamps |

### 9.1 Core relationships

```mermaid
erDiagram
    USER ||--o{ QUESTIONNAIRE : owns
    QUESTIONNAIRE ||--o{ QUESTIONNAIRE_VERSION : has
    QUESTIONNAIRE_VERSION ||--o{ SHARE_LINK : exposes
    QUESTIONNAIRE_VERSION ||--o{ SUBMISSION : defines
    SHARE_LINK ||--o{ SUBMISSION : receives
    SUBMISSION ||--o{ NOTIFICATION : triggers
    USER ||--|| CREDIT_WALLET : holds
    USER ||--o{ CREDIT_TRANSACTION : records
    USER ||--o{ PAYMENT : purchases
    CREDIT_PACKAGE ||--o{ PAYMENT : describes
    PAYMENT ||--o{ CREDIT_TRANSACTION : funds
    PAYMENT ||--o{ PAYMENT_WEBHOOK_EVENT : reconciles
    USER ||--o{ AI_GENERATION : requests
    QUESTIONNAIRE o|--o{ AI_GENERATION : relates_to
    AI_GENERATION ||--o{ AI_GENERATION_ATTEMPT : includes
    AI_GENERATION ||--o{ CREDIT_TRANSACTION : accounts_for
    AI_BUDGET_USAGE ||--o{ AI_GENERATION_ATTEMPT : tracks
```

The diagram shows logical relationships, not exact foreign-key nullability or deletion rules. A generation may exist before a questionnaire is created. Ledger adjustments may have no payment or generation reference, and unmatched webhook events may need reconciliation. Payment package snapshots preserve purchase terms even if the current package changes.

### 9.2 Integrity constraints

- Enforce ownership and foreign-key relationships so links, versions and submissions cannot refer to inconsistent questionnaires.
- Maintain immutable published definitions and preserve all information necessary to interpret historical answers, including option labels and validation rules.
- Require unique generation idempotency per owner, unique payment/session identifiers where present, unique webhook event identifiers, unique business-operation ledger keys and unique notification submission/type keys.
- Enforce submission retry uniqueness within the appropriate link/version scope, with payload binding if adopted.
- Keep nonnegative integer available/reserved credit values and explicit deficits. Update wallet and ledger atomically and reconcile them regularly.
- Store money in minor currency units where appropriate; store sub-cent AI cost estimates in a precise representation. Persist currency and model rate assumptions where needed to reproduce calculations.
- Preserve financial and AI accounting history independently of questionnaire deletion. Design deletion and anonymization policies around audit and privacy requirements.
- **Recommended indexes:** owner/date for dashboard lists, questionnaire/version for history and submissions, token lookup, provider payment references, generation status/owner, and pending work status/next retry time. Adapt to actual query plans and existing schema rather than blindly adding indexes.

## 10. Pricing and operating economics

### 10.1 Planning assumptions

The following values are retained from the supplied v1.1 PRD, which reported a provider price check on December 8, 2026. They have not been independently reverified in this architecture revision. Treat them as planning inputs, not current verified quotes, actual usage or finalized customer pricing. Recheck official rates and applicable terms before launch.

| Item | Provisional assumption |
|---|---|
| Initial credit package | $5 USD for 20 credits ($0.25 per successful generation) |
| GPT-5.4 mini input | $0.75 per million tokens |
| GPT-5.4 mini output | $4.50 per million tokens |
| Example AI request | 1,500 input + 2,000 output tokens = $0.010125 |
| Conservative AI cost allowance | $0.05 per successful generation, including variability and retries |
| Stripe standard US domestic card fee | 2.9% + $0.30 per successful transaction |
| Resend Free | $0; 3,000 emails/month; 100/day |
| Resend Pro | $20/month for 50,000 emails; evaluate only if necessary |
| Supabase and Vercel | Existing stack; verify commercial eligibility, production plans, quotas and costs |

### 10.2 Package economics

| Calculation | Amount |
|---|---:|
| Gross package revenue | $5.00 |
| Estimated domestic processing fee (unrounded: $0.445) | ~$0.45 |
| AI allowance for 20 generations at $0.05 | $1.00 |
| Estimated remaining contribution | ~$3.55 |
| Estimated contribution percentage | ~71% |

This contribution is before fixed costs, infrastructure, extra provider fees, support, email/storage overages, taxes, refunds, disputes and acquisition costs. It is not net profit.

At the supplied model rates:

- Example request: `(1,500 Ã— 0.75 + 2,000 Ã— 4.50) / 1,000,000 = $0.010125`.
- Maximum configured attempt: `(3,000 Ã— 0.75 + 4,000 Ã— 4.50) / 1,000,000 = $0.02025`.
- Two maximum configured attempts: `$0.04050`, excluding paid tools, which are disabled.

Failed generations, uncertain requests, approved clarification calls, changes in model prices and abuse can increase effective cost per successful questionnaire. Measure cost per successful generation across all associated and unsuccessful attempts; do not use only successful provider responses when estimating margins.

### 10.3 Financial sustainability

Prepaid credits reduce unpaid AI exposure, but cannot guarantee zero out-of-pocket expense. Provider billing may need advance funding, Stripe payouts can be delayed, and infrastructure, email, refunds or disputes may create costs. Maintain a small operating reserve and account for unused purchased credits as outstanding service commitments.

The AI spending ceiling is an operational cap, not a revenue target. A customer with paid credits may temporarily be unable to generate if the cap or provider quota is reached; disclose this behavior and define a customer support/refund policy. Review limits and price before accepting paid demand that cannot reasonably be serviced.

Use a pre-generated demonstration to show the experience without billable AI calls. Do not offer unlimited free AI generation. Avoid automatic paid plan upgrades or overages without operator approval.

### 10.4 Official provider references

- [OpenAI API pricing](https://developers.openai.com/api/docs/pricing)
- [OpenAI project management and spend limits](https://help.openai.com/en/articles/9186755-managing-projects-in-the-api-platform)
- [OpenAI prepaid billing](https://help.openai.com/en/articles/8264644-setting-up-and-managing-prepaid-api-billing)
- [Stripe US pricing](https://stripe.com/pricing)
- [Resend pricing](https://resend.com/pricing)

## 11. Infrastructure and deployment

### 11.1 Environment separation

Maintain separate test and production configuration for OpenAI, Supabase, Stripe and Resend as supported by the existing stack. Use Stripe test mode and a controlled AI/email budget for integration testing. Protect live credentials and avoid test data mixing with production. Never enable `FORMBRIEFLY_E2E_MOCK=1` in production.

Before deployment, confirm:

- Existing Supabase schema and migrations, RLS policies and transaction support match the requirements.
- Required application environment variables, Stripe price ID/webhook endpoint, verified Resend domain and AI model/project/key are configured securely.
- Hosting and database plans permit the intended paid commercial use and have sufficient quotas; verify production costs, function execution limits, scheduling/recovery support and provider timeouts.
- Provider webhook and recovery handlers can safely process repeated events and interrupted work.
- The public base URL and authentication callback URLs are correct for the deployed environment.
- Operational limits, alerts, refund terms, privacy notice and support procedures are configured before public sales.

### 11.2 Implementation sequencing (recommendation)

This sequence is a dependency-based recommendation, not a claim that these items are unimplemented. First compare the current repository and deployed behavior with this PRD, then implement only missing or incorrect behavior.

| Stage | Scope | Exit condition |
|---|---|---|
| 1. Existing-system reconciliation | Inspect schema, migrations, routes, existing features, tests and deployment assumptions | Current behavior and discrepancies identified; no unnecessary rewrites |
| 2. Domain integrity | Validate questionnaire schema, ownership, immutable versions, submission idempotency and deletion rules | Existing form workflow and security acceptance tests pass |
| 3. Financial core | Wallet, ledger, packages, payment records, verified Checkout/webhooks and reconciliation | Test-mode purchases, duplicate events and reversal cases pass |
| 4. AI admission and lifecycle | Credit/budget reservations, provider limits, validated persistence and recovery | Generation cannot overspend or double-charge; failed requests recover safely |
| 5. Notification and operational controls | Durable notification records, quotas, bounded recovery, logging and limits | Submission remains independent of email; retry and quota tests pass |
| 6. Launch validation | End-to-end tests, provider integration, policy decisions and environment checks | All mandatory release gates resolved and verified |

Keep the existing application usable throughout implementation. Prefer additive, compatible database migrations and explicitly verify data migration/backfill behavior if changing a populated schema. No application code or migrations are modified by this document revision.

## 12. Testing and acceptance criteria

All checkboxes describe required verification, not completed work. Record test evidence against the existing implementation. Use Vitest for domain logic/schema validation and suitable integration tests against an isolated database for real transactional and RLS behavior. Use Playwright for owner/client journeys and failure states. Mocked provider tests are useful for deterministic faults but do not replace controlled real integration tests.

### 12.1 Authentication and dashboard (FR-01)

- [ ] New users can register and existing users can sign in and access their dashboard.
- [ ] Password recovery works; invalid credentials and provider failures display helpful errors.
- [ ] Empty questionnaire and response lists have helpful empty states.
- [ ] Owners can create, duplicate, manage and delete questionnaires with confirmation before permanent deletion.
- [ ] Duplication does not consume credits or expose historical client answers to unintended recipients.

### 12.2 Generation, structured forms and editing (FR-02â€“04)

- [ ] An eligible user can generate an interactive questionnaire from one prompt.
- [ ] Representative generated questions reflect the client's business, objectives and the owner's capabilities when supplied; appropriate field types and sections are selected.
- [ ] Empty, excessive or insufficient prompts receive helpful validation or clarification; failed requests preserve prompts.
- [ ] All supported field types render and validate correctly, including required false/no and zero values.
- [ ] Owners can preview, add, edit, remove and reorder questions; edit titles/descriptions, field types, options and requiredness.
- [ ] Invalid field definitions, missing labels/options and invalid generated lengths are rejected or flagged before publication.
- [ ] Failed saves preserve drafts/unsaved changes where possible and permit retry.
- [ ] Manual editing does not invoke AI or consume credits.

### 12.3 Publication and submission (FR-05â€“06)

- [ ] Owners can publish valid forms, copy unique URLs and enable/disable public access.
- [ ] Unpublished drafts and invalid/disabled links cannot be accessed or used for new submissions.
- [ ] Clients can open and submit active forms without logging in on desktop and mobile.
- [ ] Keyboard navigation, accessible labels, required-field errors and responsive layouts work.
- [ ] Invalid answers, unknown fields and oversized payloads are rejected by server validation.
- [ ] Confirmation appears only after durable storage. Failed submissions preserve answers while the form remains open and allow retry.
- [ ] Duplicate clicks, network retries and concurrent identical requests do not create duplicate submissions or notification work.
- [ ] Editing or republishing does not change the question definitions or answers associated with historical submissions.
- [ ] Concurrent disable/submit and stale-form scenarios behave according to the approved publication policy.

### 12.4 Responses and notifications (FR-07â€“08)

- [ ] Owners can view their completed responses, original questions and dates.
- [ ] Individual responses can be copied and exported as Markdown and JSON with correct historical question labels and answer values.
- [ ] No-response and export errors are handled gracefully.
- [ ] Successful submissions trigger an owner notification containing questionnaire name, submission date and authenticated response link, with no private answers.
- [ ] Resend quota exhaustion or outage never blocks saving or confirming a submission.
- [ ] Transient notification failures are durably recorded and retried within approved quota and retry limits; repeated submissions do not create duplicate alerts.
- [ ] Permanent and uncertain send outcomes are recorded accurately; provider acceptance is not falsely represented as confirmed delivery.
- [ ] No automatic email plan upgrade or paid overage occurs without operator approval.

### 12.5 Credits and payments (FR-09; Section 6)

- [ ] New accounts have zero credits; generation without credits makes no OpenAI request and offers checkout while retaining the prompt.
- [ ] A $5 test-mode purchase grants exactly 20 credits after a verified successful payment event under the proposed package.
- [ ] Cancelled, failed, unpaid or fabricated checkout results and invalid webhook signatures grant no credits.
- [ ] Tampered browser price, currency, quantity and account values cannot determine a purchase or grant.
- [ ] Delayed confirmation remains pending and is recoverable via authenticated provider reconciliation.
- [ ] Duplicate/concurrent events, multiple event types for one purchase and out-of-order events do not double-grant or regress confirmed state.
- [ ] One successful generation consumes exactly one credit; explicit regeneration consumes one additional credit.
- [ ] Invalid/failed generations release reserved credits once after reconciliation; duplicate generation requests do not deduct twice.
- [ ] Concurrent generation requests cannot overspend the wallet or bypass the one-active-generation limit.
- [ ] Failure between result persistence and credit finalization is recoverable without double consumption or lost valid results.
- [ ] Refund and dispute events reverse the correct credits once according to the approved policy; deficits block new paid generation without deleting historical work.
- [ ] Owners can view their own balance, generation usage and purchase history; other accounts cannot access or modify them.
- [ ] Editing, publishing, sharing, client submissions and exports remain usable at zero credits within documented limits.
- [ ] Questionnaire deletion does not erase financial or AI cost audit records.

### 12.6 AI cost controls and operational reliability (FR-10; Sections 7â€“8)

- [ ] Provider calls obey configured prompt, input/output, model, concurrency and retry limits; at most two provider attempts per generation.
- [ ] Cost and model/token usage metadata are recorded for successful and failed attempts; missing usage is represented as unknown rather than zero.
- [ ] The application blocks new requests if the global spending gate lacks capacity, including concurrent reservations and retry costs.
- [ ] Exhausted AI quota or budget does not consume a customer credit for a failed generation and does not block ordinary questionnaire management.
- [ ] Timeouts, interrupted requests and uncertain provider outcomes are reconciled before retries or reservation release; a recovery policy prevents indefinite lockout.
- [ ] Budget-period rollover does not lose in-flight cost exposure.
- [ ] Approved rate, payload, submission, storage and notification limits are enforced; operator alerts and bounded recovery are verified.
- [ ] Logs contain no sensitive client answers, raw share tokens or provider secrets.

### 12.7 Security and deployment

- [ ] Unauthorized users cannot access private questionnaires, responses, exports, financial records or generation history, including through indirect identifiers.
- [ ] Anonymous visitors receive only the public form projection and cannot read other responses, private prompts, drafts or owner account data.
- [ ] RLS and protected server operations prevent direct browser mutation of wallet, ledger, payment and AI budget records.
- [ ] AI-generated content cannot execute arbitrary code or bypass business rules; no submitted answers are sent to AI.
- [ ] AI generation and public submission endpoints enforce server-side rate limits; credentials never reach the browser.
- [ ] Real Stripe, OpenAI, Supabase and Resend integration tests pass in a controlled environment before public launch.
- [ ] Production uses the correct live/test separation and has no mock generation enabled.
- [ ] Deployment configuration, recovery scheduling, backups and approved policies are verified before accepting public payments.

## 13. Open decisions and launch readiness

The following items require validation or approval. They are not newly approved product features. Resolve them before implementation where they affect persistent behavior, and before public launch where they affect payments, security or operating costs.

| ID | Decision / gap | Required resolution |
|---|---|---|
| D-01 | Existing implementation unknown | Reconcile requirements with current repository, Supabase migrations and deployed features before choosing changes. |
| D-02 | Pricing and provider economics | Verify current model availability/pricing, Stripe fees, Resend quotas, hosting/database commercial plans and actual per-generation cost. Approve package price and reserve. |
| D-03 | Refund and credit policy | Approve carry-forward, partial refund rounding, dispute handling, active reservations, deficit settlement, reinstatement and customer disclosures. |
| D-04 | Publish/republication behavior | Confirm link reuse or rotation, disable/enable scope, stale-form submissions and safe link recovery. |
| D-05 | Regeneration and duplication UX | Confirm whether regeneration creates or replaces a draft and which definition duplication uses; never change published history. |
| D-06 | AI clarification and uncertain outcomes | Approve clarification approach, timeout/reconciliation policy, recovery escalation and maximum hold duration. |
| D-07 | AI budget period | Confirm monthly reset boundary, handling in-flight attempts across periods, cost precision, provider pricing updates and alert delivery. |
| D-08 | Public usage and retention | Approve per-account/per-link limits, answer/payload sizes, manual form limits if needed, storage and data retention, account deletion and backup policy. |
| D-09 | Recovery and notification execution | Choose deployment-compatible scheduling, retry intervals/caps, send idempotency and quota policy, including other email traffic. |
| D-10 | Privacy, terms and taxes | Approve notices for owners/respondents, AI prompt handling, purchased-credit terms, refund policy, tax treatment and required records. |
| D-11 | Performance and launch thresholds | Measure baseline latency, quality and operational load; set acceptance thresholds and support/escalation procedures. |

### 13.1 Public launch gates

Public paid launch is not ready merely because the primary user journey works. At minimum:

1. Resolve the launch-critical decisions above and reconcile them with implementation.
2. Verify the proposed package economics and provider plans; configure live payment, AI and notification credentials securely.
3. Pass mandatory functional, transactional, concurrency, privacy, security and provider integration acceptance tests in Section 12.
4. Verify that durable recovery works for failed/uncertain payments, AI operations and email notifications.
5. Publish clear terms, refund/credit policy, privacy notices and applicable usage limits; maintain an operator support path and financial reserve.
6. Confirm production deployment, backups, monitoring, rate limits, spending controls and absence of mock generation.

## 14. Guidance for developers and AI coding agents

- Read the relevant functional requirement, its linked domain rules, data constraints and acceptance criteria before modifying implementation.
- Inspect the actual repository and migrations; reuse existing modules, schema conventions and tests where possible.
- Treat the server and transactional database as the authority for permissions, money, credits, cost and publication state. Never substitute UI-only checks for server enforcement.
- Keep external calls outside database transactions and preserve idempotent, recoverable operation boundaries.
- Preserve published versions and response compatibility during schema or form-editor changes.
- Do not assume open decisions are approved or estimates are verified. Flag conflicts and obtain approval for material changes to product behavior, cost, scope or architecture.
- Favor the smallest implementation that meets the requirements; do not add services, features or abstractions solely for hypothetical future scale.
- Extend tests for normal behavior, failure paths and concurrency when changing payment, generation, submission or notification logic.
- Maintain this PRD as one coherent source of truth. When a decision changes, update the affected requirements, related rules and acceptance criteria in this same document rather than leaving contradictory instructions.

---

**Product guiding principle:** One prompt. Client-ready questionnaires. Keep FormBriefly focused on describing, generating, reviewing, sharing and collecting, with prepaid credits and safeguards that sustain the service. Version 1.1 remains a proposed requirements revision, not a declaration of implementation or launch readiness.