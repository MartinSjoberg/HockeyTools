# Translation and localization workflow

## Supported languages

The source content is generally English. The “About the site” page uses Swedish as its original language. Supported languages are:

- Swedish (`sv`)
- Norwegian (`no`)
- Danish (`da`)
- Finnish (`fi`)
- German (`de`)
- French (`fr`)
- Czech (`cs`)

Every visible source page must include all eight language options. English is the default for standard pages; “About the site” opens in Swedish.

## Content workflow

1. Update the source-language content first: English for standard pages and Swedish for `about-site/index.html`.
2. Add the complete translated text in the source page or translation table.
3. Do not add word-for-word fallbacks or generic placeholder words.
4. Keep hockey terminology coherent and verify manufacturer or profile names against official sources.
5. Keep beginner, advanced and professional guidance in one article where relevant.
6. Update FAQ questions and answers in every supported language at the same time.
7. Update title, description, Open Graph locale and hreflang metadata through `assets/localized-seo.json`; `build-site.js` generates the localized output.
8. Keep the retailer placeholder translated in `assets/app.js` and linked to `../about-site/#advertising`; do not restore affiliate links without updating this workflow.
9. Keep the flex embed panel copy translated in `assets/app.js`, and preserve its `data-no-translate` code block.

The About page declares `lang="sv"` and `data-source-language="sv"`. Keep one complete `<article data-page-locale="…">` block for each supported language, with matching section order and internal links. The build selects exactly one block per output language.
The build uses those sections for the About, Our method, Privacy and Advertising pages. Keep the existing section order and the `about-gabriel`, `om-martin` and `privacy` IDs; each article must also retain its `advertising-section`. The About page keeps its legacy `#privacy` and `#advertising` anchors with links to the full pages. Update the localized page titles and introductions in `about-page-data.js` when changing those pages.

The topic and audience pages are defined in `content-pages.js`. Each entry supplies a title, introduction and body in every language, plus a shared list of links. Grouped pages also define translated headings and link counts. The build renders these pages, their localized metadata and the new main navigation; update the content there rather than editing `site-output`. Existing article URLs remain unchanged.

The training calendar is maintained in `training-events.js`. Add an entry to `events` with the event details, country code, birth years and each actual session date and local time. If individual sessions are not specified, provide an empty `sessions` array and the event's `startDate` and `endDate` instead. Date filters match individual sessions when supplied and otherwise match the event's date range. Set `positions` to verified `skater` and/or `goalie` values, or an empty array when unknown; unknown positions do not match a position filter. Supply descriptions and labels in all eight languages, use a verified `organizerUrl` for registration or a source poster when no registration URL is known, and set `isFeatured` only for selected entries. An optional `logo` falls back to the generic placeholder. Leave the venue or activity language unspecified when the organiser has not provided them, and add local poster or logo files to the build's asset list. The organiser form prepares an email draft for the visitor to review and send; it does not store or automatically submit entries.

The calendar's `trainingFaq` provides the questions, answers and organiser-link text for all eight languages. Update them together; the build derives FAQPage structured data from the rendered answers. Price examples concern Sweden and are approximate, not a quoted price for every event.

Calendar SportsEvent structured data is generated from the same `events` entries and descriptions as the cards. Published prices, including the organizer form and FAQ estimates, must include VAT and be identified as such in all eight languages. Use `price: { amount, currency, valueAddedTaxIncluded: true }` only for a verified total; the card and structured data both use that amount. Omit `price` and ask the organizer for the total if it is unknown rather than guessing the tax rate. Specify `eventStatus` and `attendanceMode` only when known, update them if the event changes, and use `organizerUrl` only for a verified registration URL; unspecified ticket availability and URLs are omitted. The calendar is a listing, not a unique event detail page, so event rich-result eligibility is not guaranteed.

The goalie skate and skate-care guides' localized articles and sources are maintained in `goalie-skates-page.js` and `skate-care-page.js`, registered through `content-pages.js`. Keep their section IDs, checklists, tables, FAQs and source links consistent across all languages.

The TRUE, CCM, Bauer and Warrior flex guides are maintained in `brand-flex-guides.js`. Prioritize verified manufacturer figures and guidance, link to the original sources, and identify the specific model, size, market and verification date when relevant. Do not present model-specific examples as a complete range or as stock availability; clearly distinguish Hockey Tools estimates from manufacturer recommendations. Apply these distinctions consistently in all eight languages.

For these pages, `seoTitle` and `description` can override the title and introduction used for search metadata; the builder appends ` | Hockey Tools` to the SEO title. A page with `contentsTitle` uses its sections' stable, unique `id` values and localized headings for its contents navigation. Keep those IDs unchanged when editing headings.

Breadcrumbs follow the primary navigation hierarchy, not browsing history. Grouped links use the group's stable `id` as an anchor on the parent page, and the same translated breadcrumb trail is included in structured data. Keep group IDs stable when editing their labels or links.

The header and footer use the same primary navigation labels and routes, defined in `assets/app.js`. Keep both menus synchronized in every language; the calculators link points to the homepage's `#calculators` section, and the footer also retains the Instagram link.

Older brand guides and the hollow, stick-sizing, stick-length, cutting and weight-based flex guides use exact text-node translations in `shortGuideTranslations` in `assets/app.js`, ordered Swedish, Norwegian, Danish, Finnish, German and French; Czech uses `czechGuideTranslations`. Inline markup can split a sentence into separate nodes; translate each part and check the rendered result. Fully translated guides are marked to prevent runtime retranslation. Keep localized SVG diagrams and their alternative text synchronized with the English diagrams.

Measurements display metric units first, with imperial equivalents in parentheses. The shared formatter handles source measurements and existing pairs; calculator formulas retain their original precision and units internally.

The profiling page's `profileText` table is shared by the browser and the static builder. Keep its values valid JSON strings and the `const profileText = { ... };` declaration immediately before `const applyProfileText`; the builder parses that layout without evaluating JavaScript and fails if it cannot find a language. Profiling locale blocks remain separate.

Built pages have `data-localized-routing="true"` and are translated during the build, not a second time by the browser. Interactive controls still update dynamically; source-page previews without that attribute use runtime translation. The multilingual validator compares substantial text nodes against the English page and flags exact matches that may be untranslated. Swedish- and Czech-only content blocks are excluded from the English reference, while other initially hidden text is still checked because it can become visible interactively. It also checks that every FAQ entry has a question and answer and that each localized page has the same number of FAQ entries as English. These checks skip code, scripts, SVGs, brand-marked text and `data-no-translate` content. They cannot detect translated fragments, paraphrased English, or a translation that changes meaning; review flagged matches in context and keep intentional English names marked or documented. The checks improve coverage but do not replace a human language review.

## Internal linking

- English pages link to English routes.
- Built localized pages use relative links that remain in the current language route.
- Never link an English article from a localized page unless that page intentionally has no translation.
- Verify forward and back links between calculators and guides after build.

## Terminology

Use established hockey terms and avoid machine translation artifacts. Preserve technical terms only when the target language uses them consistently. Verify Swedish terms such as `skridskosliparen`, `skålradie`, `klubbflex`, `framhållning`, `målvakt` and `kick point` before publication.

## SEO requirements

Each built page must contain:

- A complete `<title>`
- A complete localized meta description
- One HTTPS canonical URL
- One hreflang entry for all supported languages
- An `x-default` entry pointing to English
- `og:locale`
- Localized WebPage JSON-LD

## Quality control

For a local preview, run `npm start`. It rebuilds and validates the site before
serving `site-output` at http://127.0.0.1:8000/. Press Ctrl+C to stop the server.
Restart the command after changing source files; it does not rebuild automatically.
If port 8000 is in use, set `PORT` before starting (for example,
`$env:PORT=8001` in PowerShell). The build also updates the root `sitemap.xml`.

Run:

```powershell
npm test
$env:SITE_ORIGIN='https://www.example.com'
npm run build
npm test
npm run test:browser
npm run test:calendar
```

The browser check uses Playwright's installed Chromium browser and a temporary local server.

## Cloudflare Workers Static Assets

The Wrangler configuration targets Workers Static Assets, not Cloudflare Pages:

- Build command: `npm run build`
- Static assets directory: `site-output` (configured in `wrangler.jsonc`)
- Advertising contact details are published as visible `mailto:` links. Do not add a form or third-party form service.
- Set `SITE_ORIGIN` to the canonical HTTPS origin before building.
- Use Node.js 22; `.nvmrc` selects it and `package.json` requires Node.js 20 or newer.

The build is platform-independent Node.js and does not require PowerShell. Install dependencies with `npm ci` in CI before running the build.

The GitHub Actions workflow builds and validates every push and pull request. It deploys to Cloudflare on pushes to the repository's default branch using Wrangler 4, with `SITE_ORIGIN` explicitly set to `https://hockeytools.org`. The builder also replaces any accidental `workers.dev` origin with the canonical domain and prints a warning. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as repository Actions secrets for deployment to work. The build writes the same generated sitemap to `site-output/sitemap.xml` and the repository-root `sitemap.xml`. After a successful default-branch deployment, the workflow commits the root sitemap if it changed; the repository must allow GitHub Actions to push to that branch.

Before publication, manually verify:

- All eight language options change both text and page language.
- No English text remains in localized articles except intentionally documented names or external references.
- FAQ questions and answers match in meaning and structure.
- Titles and descriptions are natural in the target language.
- Internal links stay in the selected language.
- Brand names, profile names and product names are current and correctly capitalized.
- Pro shop and manufacturer claims are clearly separated from site heuristics.
- Retailer placeholder copy is localized in all built language versions.
- The flex embed code uses the matching language route and includes working Hockey Tools attribution links.
