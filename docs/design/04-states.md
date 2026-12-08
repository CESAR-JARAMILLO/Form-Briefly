# Error, empty & loading states

Mapped from PRD “When something goes wrong” plus dashboard empties. Prefer **inline, recoverable** messaging over dead-end alerts.

## Patterns

| Pattern | When | UI |
|---|---|---|
| Inline field error | Validation | Danger text under field; keep values |
| Banner (page) | Request/save/publish failure | Soft danger or warning strip under header; Retry |
| Toast | Copy success, non-blocking export fail | 2–3s; don’t rely on toast alone for hard failures |
| Empty state | No data | Centered composition + one CTA |
| Skeleton / progress | Loading lists or generation | Prefer purposeful progress copy over generic spinners |
| Dialog | Destructive confirm | Delete questionnaire |

---

## Authentication

| Case | UX |
|---|---|
| Invalid credentials | Inline banner on form: “Email or password is incorrect.” Clear password; keep email. |
| Email already registered (sign up) | “An account with this email already exists.” + link to sign in |
| Auth service failure | “We couldn’t reach authentication. Try again.” + Retry |
| Recover request | Always show generic success (no account enumeration) |
| Session expired mid-app | Redirect to sign in with banner: “Sign in to continue.” Preserve return URL |

---

## AI generation

| Case | UX |
|---|---|
| Empty prompt | Disable Generate; on attempt: “Describe your client and what you need.” focus textarea |
| Missing essentials (model/clarify path) | Keep prompt; show info banner asking for client + goal; do not navigate away |
| Generating | Disable textarea + CTA; wash pulse; “Generating questions…” ; allow Cancel if API supports abort — else note “This can take a few seconds.” |
| Invalid AI output / auto-correct fails | Banner: “We couldn’t build a valid questionnaire from that prompt.” Actions: **Try again** · **Edit prompt** (prompt preserved) |
| No usable questions | Same as above; never leave user on a blank editor |
| Rate / generation limit | Warning banner: “You’ve hit the generation limit. Try again later.” Prompt preserved |
| AI unavailable | Danger/warning banner: “AI generation is temporarily unavailable.” **Retry** · prompt preserved |

Always disclose AI processing near the prompt (see screens).

---

## Automatic form creation / validation

| Case | UX |
|---|---|
| Unsupported / invalid field in draft | In editor, badge “Needs review” on the question; details inline; **Publish** disabled |
| Invalid questionnaire | Share/publish CTA blocked; summary: “Fix highlighted questions before publishing.” |

---

## Editing & saving

| Case | UX |
|---|---|
| Missing question labels | Inline on question; publish blocked |
| Incomplete options | “Add at least N options” on that block |
| Save failure | Banner: “Couldn’t save changes.” **Retry**; keep local dirty state |
| Unsaved navigation | Browser/`beforeunload` or in-app confirm: “Discard unsaved changes?” |
| Dirty indicator | Subtle “Unsaved changes” near Save |

---

## Publishing & sharing

| Case | UX |
|---|---|
| Publish failure | Banner on share page; draft preserved; CTA remains |
| Copy failure | Toast: “Couldn’t copy — select the link and copy manually.” |
| Disabled link (client) | Full-page calm message: “This questionnaire isn’t available.” No form fields. No sign-in upsell required |
| Invalid / unknown token | “This link is invalid or expired.” |
| Enable/disable pending | Toggle optimistic with rollback + toast on failure |

---

## Client submission

| Case | UX |
|---|---|
| Missing required | Inline errors; scroll/focus first; do not clear answers |
| Invalid field values | Per-type messages (see field doc) |
| Submit in flight | Disable Submit; button label “Sending…”; ignore extra clicks (idempotent retry key) |
| Network / server failure | Banner on form: “We couldn’t send your answers. Check your connection and try again.” **All answers preserved** |
| Success only after persist | Confirmation UI **only** after successful save (PRD) |
| Duplicate retry | Same confirmation if server dedupes; never create double success messaging that implies two sends |

---

## Response collection (owner)

| Case | UX |
|---|---|
| List loading | Skeleton rows (3) |
| No responses | Empty: “No responses yet” + **Copy share link** |
| Detail missing / unauthorized | “Response not found.” → back to list |
| DB save failure (client side already covered) | Owner sees nothing new — no false notification |

---

## Email notifications

| Case | UX |
|---|---|
| Email delivery fails | No owner-facing error required in-app for MVP; submission still listed. Optional later: “Notification delayed” — **out of scope** unless free. Dashboard is source of truth. |

---

## Export

| Case | UX |
|---|---|
| No responses | Disable export on list; on detail N/A |
| Export / clipboard fail | Toast or banner: “Export failed. Try again.” |
| Copy success | Toast: “Copied” |

---

## Dashboard management

| Case | UX |
|---|---|
| No questionnaires | See empty dashboard screen spec |
| Delete | Confirm dialog with consequence copy; on failure keep item + error toast |
| Duplicate failure | Toast + keep list unchanged |
| List load failure | Page banner + Retry |

---

## Global loading

- Route transitions: keep top bar mounted; content area may fade.
- Avoid full-screen blockers except first auth session check.
- Buttons show busy state; never blank the whole client form on submit.
