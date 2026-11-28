# Maintainer playbook

## Before approving: a 60-second check
- [ ] The website or Instagram exists and is active.
- [ ] The brand says it **produces** in Portugal. Look for "fabricado em", "produção própria", factory photos, or "Made in Portugal" on the product.
- [ ] Contacts are business contacts (geral@, loja@, company phone), not a private person's details.
- [ ] Description is neutral and not an ad ("the best…", prices, discount codes).
- [ ] "Onde são fabricados os produtos?": if it says *the brand's own factory*, the source link should back it up. If nobody knows, approve anyway; the brand shows as **por confirmar** until someone confirms it. If it turns out the products are made abroad, don't list the brand (or remove it).

If the brand submitted the form itself (relationship: *Sou da marca*), the file gets `source: marca` and the site shows "Informação indicada pela marca".

## Saved replies (GitHub → Settings → Saved replies)

**Not produced in Portugal**
> Obrigado pela sugestão! Pelo que encontrámos, a produção desta marca é feita fora de Portugal, por isso não entra no diretório. Se estivermos enganados, responda com uma fonte e reabrimos.

**Missing info**
> Obrigado! Falta-nos confirmar onde é feita a produção. Pode editar a issue e acrescentar um link (site, artigo, rótulo)?

**Duplicate**
> Esta marca já está no diretório 🙂 — se algum dado estiver errado, use o formulário de correção.

## Monthly link report
When the `manutencao` issue appears, open each "editar" link. If the brand closed, delete the file. If it moved to a new site, update `website`, then set `checked:` to today's date. Close the issue when you're done.

## Design proposals (label `design`)
Thank the person, and ask other Reddit users to react with 👍 on the proposals they like. Credit contributors on `sobre.html`.

## When things go wrong
- **Bot failed**: open the Actions tab and read the red run. Usually the issue body was changed by hand and a field is missing. Edit the issue, remove `aprovado`, then add it again.
- **Map pin in the wrong place**: edit `lat`/`lng` in the brand file. Get the numbers by right-clicking the spot on openstreetmap.org and choosing "Show address".
- **Brand asks to be removed**: delete the file the same day and close the issue. No questions asked.

## Stepping back
If you stop maintaining the project, you can add co-maintainers (Settings → Collaborators) who are allowed to label issues. Nothing else needs handing over: there are no servers, passwords or bills.
