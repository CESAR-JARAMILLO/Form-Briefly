# Screen specs — MVP core loop

Layouts are structural specs for Engineering, not pixel-perfect Figma. Follow [01-visual-direction.md](./01-visual-direction.md) for tokens. States that affect these screens are in [04-states.md](./04-states.md).

---

## IA / routes (suggested)

| Route | Audience | Purpose |
|---|---|---|
| `/` | Mixed | Redirect: signed-in → dashboard; else → sign in (auth entry is enough for MVP — no marketing polish) |
| `/sign-in` | Owner | Sign in |
| `/sign-up` | Owner | Create account |
| `/recover` | Owner | Password recovery request + confirmation |
| `/dashboard` | Owner | Questionnaire list |
| `/questionnaires/new` | Owner | Prompt → generate |
| `/questionnaires/[id]/edit` | Owner | Editor + preview |
| `/questionnaires/[id]/share` | Owner | Publish / copy link / enable-disable |
| `/questionnaires/[id]/responses` | Owner | Response list |
| `/questionnaires/[id]/responses/[submissionId]` | Owner | Response detail + export |
| `/q/[token]` | Client | Public form |
| `/q/[token]/thanks` | Client | Optional confirmation route **or** same URL in-place swap |

---

## 1. Auth — Sign up

**Job:** Create an account so the owner can reach the dashboard.

**Layout (desktop & mobile):** Full-viewport wash background. Centered column 400px.

1. Brand block (hero): icon 48px + **FormBriefly** (display) + tagline one line beneath.
2. Heading: “Create your account”
3. Fields: Name, Email, Password (show/hide toggle)
4. Primary CTA: “Create account”
5. Secondary: “Already have an account? Sign in”
6. Footnote (small): “Questionnaire prompts are processed by an AI provider.” (PRD rule — show at least once before first generate; also fine here)

**Mobile:** Same stack; 24px side padding; brand stays above the form (do not collapse brand to nav-only).

---

## 2. Auth — Sign in

Same shell as sign up.

1. Brand block
2. Heading: “Welcome back”
3. Fields: Email, Password
4. Primary: “Sign in”
5. Links: “Forgot password?” → recover; “Need an account? Sign up”

---

## 3. Auth — Recover

1. Brand block
2. Heading: “Reset your password”
3. Helper: “Enter your email and we’ll send a reset link.”
4. Field: Email
5. Primary: “Send reset link”
6. After submit (success state on same page): “Check your email for a reset link.” + “Back to sign in”
7. Do not reveal whether the email exists (generic success copy).

---

## 4. Dashboard — list

**Job:** Find, create, and manage questionnaires.

**Top bar:** Icon + FormBriefly | user menu.

**Page header row**

- Title: “Questionnaires”
- Primary CTA (right): “New questionnaire”

**List**

Each row / block is an interactive container (bordered surface — this *is* a card because it is the interaction target):

| Element | Notes |
|---|---|
| Title | Strong |
| Status chip | Draft / Live / Disabled |
| Meta | Updated date · response count (“3 responses” / “No responses yet”) |
| Overflow menu | Edit · Duplicate · View responses · Share · Enable/Disable · Delete |

Row click → Edit if draft, else Share or Responses — prefer **Edit** for Draft, **Responses** if Live with responses, else **Share**. Overflow always available.

**Sort:** Newest updated first (MVP default; no sort UI required).

---

## 5. Dashboard — empty

When there are zero questionnaires:

- Centered composition (not a table skeleton)
- Brand icon + “Create your first questionnaire”
- Supporting: “Describe a client in one prompt. We’ll draft the questions.”
- Primary CTA: “New questionnaire”
- No secondary marketing modules

---

## 6. Prompt → Generate (`/questionnaires/new`)

**Job:** Capture one prompt and start generation.

**Header:** Back to dashboard (text button) · “New questionnaire”

**Main (max 720px)**

1. Label: “Describe your client and what you need”
2. Helper: “Include your services and the client’s business when you can.”
3. Large textarea (min 8 rows). Placeholder example:

   > I’m a marketing agency helping an online clothing store get more leads and sales.

4. AI disclosure (caption under field): “Your prompt is sent to an AI provider to generate questions. Client answers are not.”
5. Primary: “Generate questionnaire” (disabled while empty / generating)
6. Optional secondary later: none in MVP

**Generating state:** See [04-states.md](./04-states.md). On success → navigate to editor with draft loaded.

---

## 7. Questionnaire editor + preview

**Job:** Review and refine before share.

### Layout

**Desktop (≥960px):** Two panes.

- Left (~60%): Editor
- Right (~40%): Live preview (sticky)

**Mobile:** Tabs — **Edit** | **Preview**. Default Edit. Sticky bottom bar: “Preview” / “Share” depending on tab.

### Editor chrome

- Back → dashboard
- Editable title (inline)
- Editable description (optional short paragraph)
- Status chip
- Actions: Save (if dirty) · Preview (mobile) · **Continue to share** (primary)

Show original prompt in a collapsed `<details>` “Prompt used” — read-only.

### Question list

Vertical stack. Each question block:

1. Drag handle (reorder) — simple up/down buttons acceptable if DnD slips; PRD excludes “advanced DnD” so **up/down + delete** is enough
2. Section heading OR question fields:
   - Label input
   - Type select
   - Required toggle
   - Options editor when type needs options
   - Helper/description optional one-liner
3. Actions: Duplicate question · Delete

**Add controls (bottom of list)**

- “Add question”
- “Add section”

**Validation before share/publish:** Missing labels, empty option lists, or invalid configs block navigation with inline errors (see states doc).

### Preview pane

Renders the client form chrome in miniature/full width of pane: title, description, fields (non-submittable). Banner: “Preview — answers aren’t saved.”

---

## 8. Publish / share

**Job:** Make a link the owner can send.

**Header:** Back to editor · Title

**States**

### A. Unpublished draft

1. Short explanation: “Publishing creates a link your client can open without an account.”
2. Primary: “Publish & get link”
3. Note: Publishing freezes this version for respondents; later edits create a new version for new respondents (owner-facing wording: “Clients who already opened an older link keep that version.”)

### B. Published

1. Status: Live + Enable/Disable toggle
2. Link field (read-only URL) + **Copy link** (primary secondary)
3. Helper: “Send this link by email or message.”
4. “Edit questionnaire” text button → editor (warn that new publishes update what new clients see)
5. “View responses”

**Disabled:** Toggle off → public link shows unavailable message; copy still allowed so owner can keep the URL.

---

## 9. Public client form — desktop

**Job:** Complete and submit without an account.

**Chrome:** Minimal top: FormBriefly wordmark small (trust) — not owner dashboard. No sign-in.

**Body (560px column, centered on wash)**

1. Questionnaire title (h1)
2. Description
3. Progress optional for MVP: simple “Question X of Y” **or** omit if sections make it noisy — prefer **section headings as progress** and skip numeric progress in v1
4. Fields stacked with 24px gaps (see field interactions)
5. Sticky or end **Submit** button: “Submit answers”
6. Caption: “Your answers go only to the person who sent this form.”

**Success:** Replace form with confirmation:

- “Thanks — your answers were sent.”
- Supporting: “You can close this page.”
- No edit-after-submit in MVP

---

## 10. Public client form — mobile

- 16–20px side padding
- Title 1.5rem
- Inputs 44px tall; choice rows full-width tap targets
- Submit full-width, sticky bottom safe-area with paper background + top border
- Date / select use native controls where they improve mobile UX
- No horizontal scroll; long option labels wrap

---

## 11. Response list

Path: `/questionnaires/[id]/responses`

- Header: Questionnaire title · “Responses”
- Meta: Live/Disabled · Open share
- List of submissions: date/time · optional truncated first answer preview
- Empty: “No responses yet” + Copy share link CTA
- Row → detail

---

## 12. Response detail + export

- Back to responses
- Submitted timestamp
- Read-only Q → A list matching published version order (include section headings as non-answer separators)
- Export bar (top or bottom):
  - **Copy** (clipboard, plain text or Markdown — default Markdown)
  - **Export Markdown** (download `.md`)
  - **Export JSON** (download `.json`)
- If export fails: toast/banner per states doc

---

## Copy deck (preferred strings)

| Place | Copy |
|---|---|
| Tagline | One prompt. Client-ready questionnaires. |
| Generate CTA | Generate questionnaire |
| Publishing | Publish & get link |
| Copy | Copy link |
| Copied | Copied |
| Client submit | Submit answers |
| Client thanks | Thanks — your answers were sent. |
| Delete confirm | Delete this questionnaire and all of its responses? This can’t be undone. |

---

## Ownership chrome vs client chrome

| | Owner app | Client form |
|---|---|---|
| Background | App paper + light wash | Wash, more open |
| Nav | Top bar + user menu | Wordmark only |
| Density | Compact lists | Spacious fields |
| Primary color usage | Actions | Submit + focus only |
