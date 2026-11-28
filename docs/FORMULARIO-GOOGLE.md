# No-account suggestion form (Google Forms): 10-minute setup

This lets anyone suggest a brand without a GitHub account. Every answer still ends up as a normal "nova-marca" issue, so you review and approve everything in one place, the same way as before.

```
Google Form → Google Sheet → (published as CSV) → daily robot → GitHub issue → you add "aprovado" → site
```

## Setup

1. **Create the form.** Go to https://script.google.com → *New project*. Paste the whole of [`scripts/google-form.gs`](../scripts/google-form.gs), click ▶ *Run* and authorise. The *Execution log* shows two links: the form and the response sheet.
2. **Publish the response sheet as CSV.** Open the sheet → *File → Share → Publish to web* → choose the responses tab and **CSV** → *Publish*. Copy the link.
   - This makes the responses publicly readable, which is fine: they're public brand data that will be published anyway, and the form doesn't collect names or emails.
3. **Edit [`data/site.yml`](../data/site.yml):**
   - `suggest_form:` the form link (the "Sugerir marca" button will open it)
   - `form_csv:` the CSV link
4. Create the label `via-formulario` (Issues → Labels).

That's it. Every morning the robot creates issues for new answers. To run it right away: Actions → *Importar sugestões do formulário* → *Run workflow*.

## Good to know

- **Don't rename the form questions.** The robot matches them by their exact title, the same as in the GitHub form.
- **Don't delete rows in the sheet.** The robot counts rows (`data/form-cursor.txt`). Delete spam issues on GitHub instead.
- At most 25 new issues per day, so a spam wave can't flood you. If spam becomes a problem, Google Forms can require sign-in to Google (Settings → Responses), which still doesn't need a GitHub account.
