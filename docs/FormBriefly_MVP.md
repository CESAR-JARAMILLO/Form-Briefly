# FormBriefly — MVP

**Product objective:** Help freelancers, agencies and service-based businesses generate tailored client questionnaires from a single AI prompt, share them through a link and collect completed responses.

## 1. MVP features

| Feature | Description |
|---|---|
| User authentication | Create an account, log in and access a private dashboard. |
| AI questionnaire generation | Generate relevant client questions from a single natural-language prompt. |
| Automatic form creation | Automatically assign appropriate interactive input types to questions. |
| Questionnaire editing | Add, edit, remove and reorder questions. |
| Questionnaire preview | Preview the client-facing questionnaire before publishing. |
| Questionnaire sharing | Generate a unique shareable link. |
| Client submission | Allow clients to complete and submit questionnaires without an account. |
| Response collection | Store and display completed questionnaires. |
| Email notifications | Notify users when clients submit responses. |
| Response export | Export responses as Markdown or JSON, or copy them to the clipboard. |
| Questionnaire management | Create, edit, duplicate, disable and delete questionnaires. |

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

## 3. Application workflow

1. **Describe:** Describe your client and what you want to accomplish in a single prompt.
2. **Generate:** AI generates relevant questions and an interactive questionnaire.
3. **Review:** Preview and edit the questionnaire.
4. **Share:** Publish and send a unique link to your client.
5. **Submit:** The client completes and submits their answers.
6. **Collect:** Receive a notification, view responses and export answers.

## 4. Recommended technology stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack application framework |
| TypeScript | Type-safe development |
| React | User interface |
| Tailwind CSS | Styling |
| shadcn/ui | UI components |
| OpenAI API | AI questionnaire generation |
| Vercel AI SDK | AI integration |
| Zod | Schema and data validation |
| React Hook Form | Dynamic form management |
| Supabase PostgreSQL | Database |
| Supabase Auth | Authentication |
| Resend | Email notifications |
| Vercel | Hosting |
| Vitest and Playwright | Application testing |

## 5. MVP completion criteria

The MVP is complete when a user can generate a relevant questionnaire from a single prompt, review it, share it with a client and successfully receive the client's answers.

## 6. Product positioning

**One prompt. Client-ready questionnaires.**

Create tailored client questionnaires with AI, share a link, and collect answers without manually building a form.
