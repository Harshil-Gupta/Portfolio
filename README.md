# Harshil Gupta

The [portfolio](https://harshilgupta.si/) is served by GitHub Pages from the root of `main`. The original [project URL](https://harshil-gupta.github.io/Portfolio/) redirects to the custom domain.

## Preview

For clean URLs, run the following in the repository root with Python 3.10 or newer.

```sh
python -B src/build.py
python -B src/check.py
python -m http.server 8000 --bind 127.0.0.1
```

Visit [localhost](http://127.0.0.1:8000/). For a project-path preview, run the server from the parent of the Portfolio clone and visit [the project path](http://127.0.0.1:8000/Portfolio/). Stop with Ctrl+C.

Review [desktop](review/desktop.jpg), [tablet](review/tablet.jpg), [mobile](review/mobile.jpg), [work](review/work.jpg), [AURA](review/aura.jpg), [research](review/lab.jpg) and [article](review/article.jpg) screenshots.

## Design and content

Newsreader sets the headings, Instrument Sans sets body copy and IBM Plex Mono labels the index. All three are hosted with their licenses in `fonts/`. The Latin Newsreader variable font comes from `@fontsource-variable/newsreader` 6.0.2. The first rule in `css/v2.css` defines the paper, ink and rust palette, type scale, spacing and page margins.

The desktop computer in `images/loop.svg` is drawn by `src/illustration.py` at build time. The AURA entry contains the four-step incident walkthrough, with all steps visible when scripting is unavailable. Interaction uses short color transitions only when motion is allowed. Native disclosures handle research, expertise and contact.

- Edit `src/layout.html` for navigation, metadata and the footer. Edit `src/home.html`, `src/form.html` and `src/aura.html` for the page bodies. Keep the Formspree endpoint and existing anchor IDs stable.
- Add a tuple to `projects` in `src/content.py` with title, status, question, personal contribution, tools, visual key, route slug and a list of (label, URL) pairs. Add its visual in `visual()` in `src/build.py`. Include intrinsic dimensions, alt text and lazy loading for screenshots. Create `src/SLUG.html` for the project body. The title and case study link open `/SLUG/`. Public demo and source links are separate.
- Add a tuple to `topics` with a stable lowercase slug, title, question, proposed method, illustrative calculation and limitation. The generator builds `/research/`, `/research/SLUG/`, legacy HTML redirects and the sitemap. Add the same slug to `research_sources` with a descriptive label and the corresponding repository file path. Keep synthetic examples labeled. Never add private notes, holdouts, unpublished measurements or internal assets to the repository.
- Content fields are trusted source text. HTML-escape special characters in copy. Rebuild and commit generated HTML, SVG and sitemap with their sources. Remove obsolete generated pages only after arranging replacements for their URLs. Update the social preview in `images/portfolio-social.jpg` if the hero changes.

## Checks

Run the preview steps and the following with Node and TypeScript available.

```sh
node --check js/v2.js
tsc --allowJs --checkJs --noEmit --strict --target es2020 js/v2.js js/reader.js
git diff --check
```

`src/check.py` lints tag nesting, IDs, headings, image attributes, JSON-LD, XML, local assets and fragments. It parses external URLs without contacting their hosts.

Run `python -B src/layout_check.py` with Python Playwright and Chrome installed. The script checks 11 portfolio pages and the 404 view at 320, 375, 768, 1024, 1440 and 1920 CSS pixels. It tests keyboard navigation of the incident steps, disclosures, form validation, journal filtering, the document reader with a simulated Markdown response, reduced motion, a legacy redirect and the script-free incident list. External requests are blocked during these interaction checks. No message is sent. The Antara screenshots use the public app host.

For future releases, run Lighthouse on mobile and desktop. Check external links signed out and test Formspree delivery only with permission. The Antara Play Store listing returned 404 during the V2 release checks, so the portfolio links to its web games. Hisaab AI and Prove It link to their public repositories. The public [research repository](https://github.com/Harshil-Gupta/frontier-ai-research) is linked from the homepage and research pages. The research articles are proposed methods with invented arithmetic examples and no empirical claims.

## GitHub Pages and harshilgupta.si

Follow [GitHub’s domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) and [verify ownership](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages) with the account-specific TXT record. Record the current DNS, Pages source and live commit before changes. The existing blank workflow only prints messages. Confirm the actual publishing source in Settings → Pages.

1. **After release approval**, merge the reviewed branch into the publishing branch. For branch publishing use `main` and `/ (root)`. Generated pages are committed. Check the project URL and `aura.html#evaluation` first.
2. In this repository’s Pages settings save `harshilgupta.si` as the custom domain before pointing DNS. Branch publishing creates a root `CNAME` file. Pull that commit before rebuilding. For a custom Actions deployment configure the domain in Pages settings and use the domain build flag explicitly.
3. At the DNS provider, point the apex to the four GitHub Pages A records below. Set `www` as a CNAME to `harshil-gupta.github.io` without the repository path. Check for conflicting web records, including old AAAA records. Preserve unrelated email and verification entries. Avoid wildcard records.

```text
@   A       185.199.108.153
@   A       185.199.109.153
@   A       185.199.110.153
@   A       185.199.111.153
www CNAME   harshil-gupta.github.io.
```

4. Run `python -B src/build.py --domain`, then `python -B src/check.py`. Commit the regenerated canonical, social, structured data and sitemap URLs to the publishing branch. The default build also detects a root CNAME containing harshilgupta.si. Relative links work at both base paths. Wait for DNS and certificate issuance, then enable Enforce HTTPS.
5. GitHub Pages handles the redirect for this repository. Check the first Location header and final response with the commands below. Verify anchors in a browser, including the case study, and check for loops or a doubled project path. Other repositories on the account are outside this change.

```sh
curl.exe -IL https://harshil-gupta.github.io/Portfolio/
curl.exe -IL https://harshil-gupta.github.io/Portfolio/aura.html
curl.exe -IL https://www.harshilgupta.si/
curl.exe -IL https://harshilgupta.si/research-transfer.html
```

For a site rollback, revert the release merge on `main` and verify the previous site at the custom domain. Keep the Pages settings, CNAME and DNS intact. The pre-V2 production revision is `b0d99ac`.

## Refresh the research dashboard

The local journal is a reviewed snapshot of daily summaries and public Markdown filenames from the [source dashboard](https://github.com/Harshil-Gupta/frontier-ai-research/blob/main/dashboard/index.html). The offline download fetches that revision from GitHub on demand. The local build never executes the upstream HTML. The Markdown library filters filenames and fetches individual documents from the pinned public GitHub revision when opened. Deep links use `/research/#read/README.md`. The locally hosted markdown-it 14.4.1 browser build renders text and tables with HTML and images disabled. Direct GitHub links work without JavaScript. Document bodies stay upstream.

To update, download the source HTML at a specific commit outside the published files, then run `python -B src/journal.py PATH_TO_HTML FULL_COMMIT_SHA`. Review `src/journal.json` for accuracy and publication scope, rebuild with `python -B src/build.py` and run `python -B src/check.py`. Commit the updated snapshot and generated page together.

## Prove It demo

The case study lives at `/prove-it/`. The public demo lives at [harshilgupta.si/prove-it-solana/](https://harshilgupta.si/prove-it-solana/). Its full-page iframe keeps API requests on the authorized GitHub Pages origin. In the prove-it-solana repository, publish the app and its relative assets under `app.html` on `gh-pages`. Reserve `index.html` there for the redirect. Preserve the `callAudit` query and `#call-audit` fragment when testing shared receipts.
