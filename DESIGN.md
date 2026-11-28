# Design guide (for designers who want to help)

You don't need to code. Open a [🎨 design proposal](../../issues/new?template=3-design.yml) and drop in images or a Figma, Canva or Penpot link. The maintainer turns it into code.

If you *do* want to touch the code, everything visual lives in three files:

| What | Where |
|---|---|
| Colours, fonts, corner radius | top of [`site/style.css`](site/style.css): the `:root { --azul: …; }` tokens, with a dark-mode block just below them |
| Page structure | [`site/index.html`](site/index.html) and [`site/sobre.html`](site/sobre.html) |
| Brand cards, detail popup, map pins | [`site/app.js`](site/app.js): the `card()` and `openDetail()` functions; pins are styled by `.pin` in the CSS |
| Logo and favicon | [`site/assets/icon.svg`](site/assets/icon.svg) and the `.brand__tile` rule in the CSS |
| Link preview image (Reddit, WhatsApp) | [`site/assets/og.png`](site/assets/og.png), 1200×630 |
| Category icons | `icon:` in [`data/categories.yml`](data/categories.yml), currently emoji |
| Site name and tagline | [`data/site.yml`](data/site.yml) |

To preview locally: `npm install && npm run dev`, then open http://localhost:8080.

## Constraints that need to stay

- **No external fonts or scripts** (Google Fonts, Adobe Fonts, CDNs). They send visitor IPs to third parties and would force a cookie/consent banner. Self-hosted font files in `site/assets/` are fine if the font licence allows it (most Google Fonts are OFL).
- **No brand logos or product photos** unless the brand sent them. That's for trademark and copyright reasons. Designs should work with text only, so currently each card shows a letter tile instead of a logo.
- **Works on a phone first**, and in dark mode.
- **Accessible**: text contrast of at least 4.5:1, and keyboard navigation has to keep working.
- Avoid the official *Portugal Sou Eu* seal or anything that looks like a government certification.

## Current state

The site uses a **Bauhaus** look: function first, flat and geometric.
- **Colours:** red, blue, yellow and black on warm off-white. The tokens sit at the top of `style.css`, and dark mode is handled there too.
- **Font:** Jost, a geometric Futura-like typeface, stored in `site/assets/fonts` (OFL licence).
- **Shapes carry meaning:** ● red = the brand's own factory in PT · ■ blue = made in PT by partner factories · ▲ yellow = to confirm. The same colours are used for the map pins.
- **Phone layout:** search and categories at the top, a bottom bar (Lista / Mapa / Favoritos / Filtros), and the filters in a panel that slides up.

Proposals that keep it this simple are very welcome.
