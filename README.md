# Starlane website

Static website. No build step or package installation is needed.

- Home: `index.html`
- General website and games privacy policy: `privacy.html`
- General website and games terms of use: `terms.html`
- Contact: yueqixingtu@gmail.com
- Copyright: Starlane

Keep `assets/`, `style.css`, `home.css`, `locales.js`, `analytics.js`, `app.js`, and `favicon.svg` alongside the HTML files. Serve from the root of https://joystarlane.com/ and https://joystarlane.github.io/. Cloudflare Web Analytics loads only on the GitHub Pages hostname and the two official .com hostnames. The homepage serves local Nunito and Fraunces font files with licenses under `assets/fonts/`. Game icons, featured graphics and screenshots come from Starlane’s Google Play listings. The preview outfits use the Bestie model and the six pairs in quiz.js.

Preview: run `python3 -m http.server 8765` in this directory and open http://localhost:8765/.

Privacy policy at https://joystarlane.com/privacy

The policy describes services currently integrated in the game SDK. Review it whenever a game's data practices or providers change, and keep store Data safety declarations consistent with the shipped build.

Terms at https://joystarlane.com/terms

Keep the terms consistent with the actual game features, purchase descriptions and store policies. Publishing the page does not implement in-game notice or acceptance.

The language menu follows the game's 12 supported languages. Use `?lang=ja`, for example, to share a localized page; `?lang=en` opens the full English text. The homepage and controls are localized, and the privacy and terms pages offer localized reading guides alongside their complete English originals. The home page defaults to English. The quiz and policy pages follow the browser unless a language is specified. Language preferences are not written to storage.

## Dual hosting

Push to `main` once. GitHub Pages serves the legacy hostname and the [Cloudflare Pages workflow](https://github.com/joystarlane/joystarlane.github.io/actions/workflows/cloudflare-pages.yml) deploys the same commit to `joystarlane.com` and `www.joystarlane.com`. The two deployments run independently. Keep GitHub Pages on the repository root without a custom domain so old links and `/app-ads.txt` remain available directly.

The workflow uses the `cloudflare-pages` environment, restricted to the `main` branch. Set `CLOUDFLARE_ACCOUNT_ID` as an environment variable and `CLOUDFLARE_API_TOKEN` as an encrypted environment secret with Pages Write on the owning account. The token is available only to the publish step. Keep internal files under `_tools/` or in dot directories. The GitHub verification HTML stays on the legacy host.

Each deployment checks the public files before uploading and verifies `/app-ads.txt` on both branded hosts. To retry, use **Run workflow** on the current `main` revision. Older revisions are skipped. To roll back, revert the change on `main`. For emergency manual publication, run `_tools/publish-cloudflare.sh` with an authenticated Wrangler CLI from a clean, committed checkout.

## Bestie Style Quiz

Open `/bestie/` to create a quiz. The game sends `/bestie/game/#q=…`, browser creators send `/bestie/play/#q=…` and score messages link to `/bestie/result/#q=…`. These entry pages use the same scripts. Keep the four HTML files and /ig/index.html in sync. New challenges and results from all three production hosts share the joystarlane.com origin. Cloudflare page visits by path give an estimate of visits through each kind of link. They do not count shares or installs.

Keep version 1 of the 30-byte challenge readable. Do not expire a code, renumber an item or remove its art when refreshing the selection pool. The URL fragment contains no player identifier. Anyone with the link can read its choices. No account, server-side storage, rewards or automatic replies are involved.

The fixed pose uses original game layers. Keep the top, bottom, hair, shoes, face and accessory in their original draw order. New items need both an icon and an entry in the model manifest. Keep model and card assets available before enabling new IDs in the app. Only resources for the current quiz are fetched.

For a quick check, load `/bestie/game/#q=AQEAA-koBSgGKAkoCigLKAwoAygEKA0oDigHKAgq` and alternate left and right starting on the left. The result should show six matches and identical outfits. Replay it and change one pick. Both the accessory and outfit must follow the chosen item, including overlaps.

The Instagram entry at /ig/ uses the same creator with Christmas as the initial theme. Add ?event=christmas, ?event=beach or ?event=palace for each carousel image. These same parameters work at /bestie/. Keep /ig/index.html in sync with the Bestie pages, except for its noindex tag and campaign parameters. Cloudflare counts visits by path, including repeat views. No install or share count can be inferred from visits.

Web themes 11–13 use the two featured outfits per event, mapped to the existing localized strings and backgrounds. Original source 0 game links with theme 1002–1004 and existing source 1 friend links still use the v1 format.
