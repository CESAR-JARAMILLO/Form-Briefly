# Field interaction notes (MVP)

Applies to **editor**, **preview**, and **public client form**. Validation messages surface inline under the field; on submit, focus the first invalid field.

**Shared rules (all answerable fields)**

- Label above control; optional description under label in `body-sm` ink-500.
- Required: show a clear indicator — text “(required)” in caption **or** subtle asterisk with legend once per form. Prefer **asterisk + “Required” legend** at top of client form.
- Optional fields: no indicator.
- Disabled/read-only in preview: same visuals, `pointer-events: none` + preview banner.
- Error text: `body-sm` danger color; input border danger; announce with `aria-invalid`.

---

## 1. Short text

| | |
|---|---|
| Control | Single-line `<input type="text">` |
| Editor | Label, placeholder optional, required, max length optional (default none in MVP; if set, show counter near cap) |
| Client | Autocomplete on where sensible (`name`, etc. only if AI/editor set autocomplete — otherwise off) |
| Validation | Required → “This field is required.” |
| Empty display | Placeholder ink-500 |

## 2. Long text

| | |
|---|---|
| Control | `<textarea>` min 4 rows; auto-grow up to ~12 rows then scroll |
| Editor | Same as short + optional placeholder |
| Client | Comfortable for mobile; no rich text |
| Validation | Required only (unless max length configured later) |

## 3. Single choice (radio)

| | |
|---|---|
| Control | Radio group, vertical stack |
| Editor | Options list: add / rename / delete / reorder; ≥2 options to publish |
| Client | Full-row hit target; selected = sky fill wash + sky border |
| Keyboard | Arrows move; Space selects |
| Validation | Required → “Select an option.” |
| Edge | Deleting selected option in editor clears selection |

## 4. Multiple selections (checkboxes)

| | |
|---|---|
| Control | Checkbox group, vertical |
| Editor | Same option editor as single choice; min 1 option |
| Client | 0..n selections; selected rows use same wash treatment |
| Validation | Required means ≥1 checked → “Select at least one option.” |
| No | Min/max counts beyond required in MVP |

## 5. Dropdown

| | |
|---|---|
| Control | Native `<select>` for MVP (reliable mobile) |
| Editor | Options ≥2; first option can be placeholder “Select…” (empty value) when required |
| Client | Placeholder disabled selected by default when required |
| Validation | Required + empty → “Select an option.” |

## 6. Yes / no

| | |
|---|---|
| Control | Two-option radio **or** segmented pair — use **segmented buttons** for clarity: Yes \| No |
| Editor | Fixed options; label editable; no custom options list |
| Client | Equal-width segments; selected = sky |
| Validation | Required → “Choose yes or no.” |
| Unset | Neither selected until interaction |

## 7. Number

| | |
|---|---|
| Control | `<input type="number">` (or text with numeric mode on mobile: `inputMode="decimal"`) |
| Editor | Optional min / max; integer vs decimal toggle if cheap — otherwise plain number |
| Client | Browser steppers ok on desktop; validate on blur/submit |
| Validation | Required; “Enter a valid number.”; min/max messages when set |
| Locale | Do not invent currency formatting in MVP |

## 8. Email

| | |
|---|---|
| Control | `<input type="email" autocomplete="email">` |
| Validation | Required; format → “Enter a valid email.” |
| Note | This is client answer data, not auth |

## 9. URL

| | |
|---|---|
| Control | `<input type="url">` or text with URL validation |
| Helper | “Include https://” in description if AI didn’t |
| Validation | Required; invalid → “Enter a valid URL.” |
| Normalize | Accept missing scheme by prepending `https://` on validate **or** reject — pick one and stick to it; prefer **reject with clear message** for MVP honesty |

## 10. Date

| | |
|---|---|
| Control | `<input type="date">` native |
| Editor | No range MVP unless trivial |
| Client | Native picker on mobile |
| Validation | Required → “Choose a date.”; invalid → “Enter a valid date.” |
| Display in responses | Locale-friendly medium date (e.g. `Jan 4, 2026`) |

## 11. Rating scale

| | |
|---|---|
| Control | Horizontal 1–5 buttons (default scale); accessible radiogroup |
| Editor | Scale fixed 1–5 for MVP; optional low/high labels (“Not likely” / “Very likely”) |
| Client | Numbered squares/circles; selected sky fill; keyboard arrows |
| Validation | Required → “Choose a rating.” |
| Response export | Numeric value + optional labels |

## 12. Section headings & descriptions

| | |
|---|---|
| Control | Non-input block |
| Editor | Title (required) + optional description; reorderable; not “required” |
| Client | Title as `h2`; description `body`; extra vertical space before; no answer |
| Publish rules | Empty section title blocks publish |
| Responses | Show as separators; no answer value |

---

## Editor type switching

When the owner changes input type:

- Preserve label and required flag.
- If new type needs options and none exist, seed two defaults (“Option 1”, “Option 2”).
- If switching away from options-based types, keep options in draft data but hide them (helps undo via type switch-back).
- Switching to yes/no clears custom options from the visible UI.

## AI assignment expectations (for preview quality)

Generation should bias:

| Intent in question | Type |
|---|---|
| Free explanation | Long text |
| Name / short fact | Short text |
| Pick one from few | Single choice or dropdown (dropdown if ≥5 options) |
| Pick many | Multiple |
| Binary | Yes/no |
| Score / satisfaction | Rating |
| When | Date |
| Contact email / site | Email / URL |
| Quantity / budget number | Number |
| Topic breaks | Section |

Owners can override any type in the editor.
