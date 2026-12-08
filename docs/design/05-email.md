# Email notification — content outline

**Trigger:** Client successfully submits a questionnaire (after DB persist).  
**Channel:** Resend · To: questionnaire owner  
**Failure rule:** Delivery failure must not affect stored submission (PRD).

## Goals

1. Tell the owner a response arrived.
2. Name which questionnaire.
3. Get them to the response in one click.

## Content

### Subject

`New response: {questionnaireTitle}`

If title empty/fallback: `New response to your FormBriefly questionnaire`

### Preheader

`Submitted {relativeOrAbsoluteDate} — open to view answers.`

### Body (structure)

1. **Wordmark text:** FormBriefly  
2. **Headline:** You received a new response  
3. **Details block**
   - Questionnaire: {title}
   - Submitted: {formatted datetime, owner timezone if known else UTC with label}
4. **Primary CTA button:** View response  
   - URL: `{appOrigin}/questionnaires/{id}/responses/{submissionId}`  
   - Fallback text link beneath button with full URL
5. **Secondary line:** “If the button doesn’t work, copy and paste the link into your browser.”
6. **Footer**
   - “You’re getting this because a client used your FormBriefly share link.”
   - No unsubscribe required for transactional MVP mail; keep footer minimal
   - Do **not** include full answer payload in email for MVP (privacy + length)

### Tone

Calm, direct, professional. No emoji. No “AI magic” language.

### Visual (simple HTML)

- Paper-like background `#f5f7fa`
- White content panel, 560px
- Sky button `#0284c7`, white label, border-radius 10px
- Plus Jakarta Sans or system-ui fallback stack in email CSS
- Compatible with simple inline CSS (no heavy layout)

### Plain-text alternative

```
FormBriefly

You received a new response

Questionnaire: {title}
Submitted: {datetime}

View response:
{url}
```

## Non-goals (MVP)

- Digest / batching
- Reply-to client
- Attaching Markdown/JSON export
- Marketing upsell
