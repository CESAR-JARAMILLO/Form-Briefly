# FormBriefly PRD

**Version:** 1.0 — MVP  
**Product category:** AI-powered client questionnaire generator

## Problem

Freelancers, agencies and consultants spend unnecessary time determining what questions to ask clients, manually creating questionnaires and organizing responses. This delays client discovery and reduces the time available for delivering valuable services.

## Users

FormBriefly is designed for freelancers, marketing agencies, website developers, designers, consultants and service-based businesses that need to gather information from clients or prospective customers.

The application is intended for users without technical knowledge or experience with form builders.

## First version (MVP)

1. The user creates an account or logs in.
2. The user describes their client, professional capabilities and objectives in a single prompt.
3. AI generates relevant questions and converts them into an interactive questionnaire.
4. The user previews and edits the questionnaire.
5. The user publishes the questionnaire and receives a unique shareable link.
6. The user sends the link to their client.
7. The client completes and submits the questionnaire without creating an account.
8. The user receives an email notification when the questionnaire is submitted.
9. The user views, copies or exports the completed responses.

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

**When something goes wrong:**

- If the prompt is empty, request a description.
- If essential information is missing, request clarification.
- If AI generates invalid content, validate the output and attempt a limited correction.
- If no usable questions are generated, preserve the prompt and allow regeneration.
- If the generation limit is reached, explain the restriction.
- If the AI service is unavailable, preserve the prompt and allow the user to retry.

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

The email includes the questionnaire name, submission date and a link to view the responses.

**When something goes wrong:** If email delivery fails, the submission remains available in the dashboard. Notification failures do not affect response collection.

### 9. Response export

**Normal behavior:** Users can export individual completed questionnaires as Markdown or JSON, or copy responses to their clipboard.

Exports include the original questions and their corresponding answers.

**When something goes wrong:** Display an appropriate message when no responses are available or an export fails.

### 10. User dashboard

**Normal behavior:** Users can:

- Create new questionnaires.
- View existing questionnaires.
- Edit draft questionnaires.
- Duplicate questionnaires.
- View publication status.
- Access submitted responses.
- Enable or disable questionnaires.
- Delete questionnaires.

**When something goes wrong:** Display helpful empty states when no questionnaires or responses exist. Request confirmation before permanently deleting questionnaires and associated responses.

## Data

The application uses a relational database with structured JSON fields to accommodate different questionnaire definitions and response types.

| Table | Data stored |
|---|---|
| Users | User ID, name, email, account creation date |
| Questionnaires | Questionnaire ID, owner ID, title, description, original prompt, draft structure, status, timestamps |
| Questionnaire versions | Version ID, questionnaire ID, published questions, input types, answer options, validation rules, publication date |
| Share links | Link ID, questionnaire version ID, secure token hash, active status, creation date |
| Submissions | Submission ID, questionnaire version ID, share link ID, submitted answers, submission date, retry identifier |
| AI generations | Generation ID, user ID, questionnaire ID, generation status, timestamp |
| Notifications | Notification ID, submission ID, recipient, delivery status, timestamps |

Each submission remains associated with the exact questionnaire version completed by the client.

## Integrations

| Service | Purpose |
|---|---|
| OpenAI API | Generate client questionnaires using structured outputs. |
| Vercel AI SDK | Manage AI requests and provide flexibility for future AI providers. |
| Supabase PostgreSQL | Store questionnaires, published versions, share links and responses. |
| Supabase Auth | Manage authentication, registration and account recovery. |
| Resend | Send email notifications after client submissions. |
| Vercel | Host and deploy the application. |

Payments and dedicated file storage are not required for the MVP.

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
- No payments or paid subscriptions are required for the first version.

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
- Payments and subscriptions.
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

### Security

- [ ] Unauthorized users cannot access private questionnaires.
- [ ] Unauthorized users cannot access client responses.
- [ ] AI generation and submission endpoints enforce rate limits.
- [ ] AI credentials are never exposed to the browser.

## Product guiding principle

Keep FormBriefly focused on a single workflow:

**Describe → Generate → Review → Share → Collect**

Every feature included in the first version must directly support this workflow.

## Value proposition

**One prompt. Client-ready questionnaires.**

Create tailored client questionnaires with AI, share a link, and collect answers without manually building a form.
