# Legal notes (not legal advice)

This project is designed to stay low-risk as a **non-commercial hobby directory**. Here is what each design choice protects against.

| Topic | What we do | Why |
|---|---|---|
| **GDPR / personal data** | Only public business contacts. The form asks people to confirm this. Brands can ask to be removed at any time, and we remove them the same day. | Company data isn't personal data. But a sole trader's phone or email *is*, so we keep it minimal and removal easy. That matches the legitimate-interest basis (Art. 6(1)(f)) and the right to object (Art. 21). |
| **Cookies / ePrivacy** | No cookies, no analytics, no Google Fonts. The browser's localStorage keeps only the visitor's language and favourites, and nothing is ever sent anywhere. | So there's no cookie banner to manage. Self-hosting fonts also avoids sending visitor IPs to Google. A German court fined a site for embedding Google Fonts. |
| **Favourites without login** | Saved only in the visitor's own browser. There's no account and no server. | Storage the visitor asks for is "strictly necessary" under ePrivacy Art. 5(3), so no consent banner is needed. The privacy page explains it. |
| **Third parties that see visitor IPs** | GitHub Pages (hosting) and OpenStreetMap (map tiles). Both are named in the privacy section of `sobre.html`. | Transparency obligation (Art. 13). |
| **Trademarks / logos** | Brand names are used only to identify the brands (nominative use). No logos or photos unless the brand itself sends them. | Logos and photos are copyrighted or trademarked. Names used descriptively are fine. |
| **"Made in Portugal" claims** | Shown as "indicated by the brand/community". We never call it a certification. We do **not** use the official *Portugal Sou Eu* seal or name. | Avoids misleading claims and confusion with the government programme. |
| **Liability for wrong info** | A disclaimer on every page, plus a "Corrigir ou remover" link on every brand card. | Shows good faith and gives a fast fix path. |
| **Commercial use** | No ads, no affiliate links, no paid listings. | Keeps it clearly non-commercial. This also respects GitHub Pages' terms and OSM's tile usage policy. |
| **Data licence** | Submitters agree to CC BY 4.0 in the form. | Lets anyone reuse the list, and protects you if the list is copied. |
| **Map tiles** | Attribution shown. Low traffic is fine under the [OSM tile policy](https://operations.osmfoundation.org/policies/tiles/). | If the site gets popular, switch to a free-tier provider (MapTiler, Stadia) by changing one line in `site/app.js`. |
| **Geocoding** | The bot calls Nominatim at most once per second, with an identifying User-Agent. | Required by the [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/). |

Things worth doing:
- Use a **dedicated email alias** as the public contact, not your personal address.
- If you ever add analytics, use a cookieless one (e.g. GoatCounter) and update `sobre.html`.
- If you are unsure about a particular brand, leave it out. The directory is about quality, not size.
