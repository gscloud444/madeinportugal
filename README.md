# Feito em Portugal

A free, non-commercial directory of Portuguese brands that make their products in Portugal. You can browse it **by category** or **on a map**.

- **No server, no database, no costs.** It is a static site on GitHub Pages.
- **One file per brand** in [`brands/`](brands/). The site is rebuilt automatically when anything changes.
- **Brands are added through a form, not by email.** People fill in a form: a GitHub one, or a Google Form for people without a GitHub account. Every suggestion lands as a GitHub issue. You check it, add the `aprovado` label, and the brand goes live.
- **Portuguese and English.** Visitors switch with the PT/EN button. Brands can have an optional English description.

```
brands/            one .yml per brand  ← the only "database"
data/              categories, districts, site settings
site/              the website source (plain HTML/CSS/JS, Leaflet map) → built into dist/
scripts/           build + validation + issue→brand converter
.github/
  ISSUE_TEMPLATE/  "Suggest a brand" and "Correct/remove" forms
  workflows/       validate PRs, publish site, add approved brands, monthly link check
docs/              legal notes and the maintainer playbook
```

## Your weekly routine (≈ 2 minutes per brand)

1. GitHub notifies you about a new issue labelled `nova-marca`.
2. Read it. Check that the website exists and that the products are made in Portugal.
3. Then do one of these:
   - **Good:** add the label **`aprovado`**. A bot creates `brands/<name>.yml`, publishes the site and closes the issue with a thank-you message.
   - **Not a fit:** close it with a short reason. See the saved replies in [`docs/MAINTAINING.md`](docs/MAINTAINING.md).
   - **Bot says something is wrong** (duplicate, bad URL…): the issue gets the label `precisa-correcao` and a comment that explains the problem. Edit the issue, then add `aprovado` again.

To **edit or remove** a brand, open its file in `brands/` on github.com and click ✏️ or 🗑. The site updates within about a minute.

## Robots that run on their own

| When | What | File |
|---|---|---|
| You add `aprovado` | Creates the brand file, publishes the site, closes the issue | `adicionar-marca.yml` |
| Every day | Turns new Google Form answers into issues (once set up, see [docs/FORMULARIO-GOOGLE.md](docs/FORMULARIO-GOOGLE.md)) | `formulario-google.yml` |
| 3rd of each month | Checks every website and opens an issue listing broken ones | `verificar-links.yml` |
| When you click *Run workflow* | Looks up approximate addresses on OpenStreetMap to place pins more precisely | `afinar-localizacoes.yml` |

## Monthly, automatically

On the 3rd of each month a bot checks every brand's website. If some don't respond, it opens one issue labelled `manutencao` listing them, with an "editar" link for each. This keeps the directory from going stale, which is the main way directories like this die.

## One-time setup

1. In `data/site.yml`, set `contact_email` to a dedicated address, such as a free alias, not your personal one.
2. **Settings → Pages → Source: GitHub Actions.**
3. **Settings → Actions → General → Workflow permissions: Read and write.**
4. Create the labels (Issues → Labels): `nova-marca`, `aprovado`, `precisa-correcao`, `correcao`, `design`, `manutencao`, `via-formulario`.
5. Optional, for suggestions without a GitHub account: follow [docs/FORMULARIO-GOOGLE.md](docs/FORMULARIO-GOOGLE.md).
6. On launch day, set `preview: false` in `data/site.yml`. That removes the "test version" banner and lets search engines index the site.
7. Optional: add a custom domain in Settings → Pages (about €10/year) and update `url` in `data/site.yml`. Otherwise the site lives at https://gscloud444.github.io/madeinportugal/.

**Renaming the site** means changing `title` in `data/site.yml`. Every page picks it up on the next build.

## Run it locally

```bash
npm install
npm run dev        # builds and serves http://localhost:8080
npm run check      # validates every brand file
```

## Sharing filtered links (useful on Reddit)

The URL holds the current filters, so you can link straight to a slice of the directory:

- `…/#cat=calcado`: all footwear
- `…/#d=Braga`: everything in Braga
- `…/#cat=alimentacao&online`: food brands with an online shop
- `…/#marca=viarco`: opens one brand's card
- `…/#q=pantufas`: searches by product (brands list product keywords)

## Design help welcome

See [DESIGN.md](DESIGN.md). Designers can send proposals through the 🎨 form without touching code.

## Licences

The code is under [MIT](LICENSE). The directory data (`brands/`, `data/`) is under [CC BY 4.0](LICENSE-DATA.md). Leaflet is BSD-2 (vendored in `site/vendor/leaflet`). Map data © OpenStreetMap contributors (ODbL).
