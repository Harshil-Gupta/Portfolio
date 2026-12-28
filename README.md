# Harshil Gupta

Static portfolio for [GitHub Pages](https://harshil-gupta.github.io/Portfolio/). The redesign is prepared on `portfolio-v2`. Release requires Harshil’s approval.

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

Instrument Sans and IBM Plex Mono are served locally with their licenses in `fonts/`. Graphite, warm white and cyan are defined in `css/v2.css`. The monogram and the 90-strand SVG are original. Selecting a graph node changes the synthetic incident step. Native scroll timelines reveal numbered projects and career entries. Reduced motion turns off animation, smooth scrolling and rotation. Browsers without scroll timelines show static content. The research, expertise and contact disclosures use native HTML.

- Edit `src/layout.html` for navigation, metadata and the footer. Edit `src/home.html`, `src/form.html` and `src/aura.html` for the page bodies. Keep the Formspree endpoint and existing anchor IDs stable.
- Add a tuple to `projects` in `src/content.py` with title, status, question, personal contribution, tools, visual key, route slug and a list of (label, URL) pairs. Add its visual in `visual()` in `src/build.py`. Include intrinsic dimensions, alt text and lazy loading for screenshots. Create `src/SLUG.html` for the project body. The title and case study link open `/SLUG/`. Public demo and source links are separate.
- Add a tuple to `topics` with a stable lowercase slug, title, question, proposed method, illustrative calculation and limitation. The generator builds `/research/`, `/research/SLUG/`, legacy HTML redirects and the sitemap. For published work, adapt `topic()` to include verified results and public artifact URLs in place of the forthcoming text. Keep synthetic examples labeled. Never add private notes, holdouts, unpublished measurements or internal assets to the repository.
- Content fields are trusted source text. HTML-escape special characters in copy. Rebuild and commit generated HTML, SVG and sitemap with their sources. Remove obsolete generated pages only after arranging replacements for their URLs. Update the social preview in `images/portfolio-social.jpg` if the hero changes.

## Checks

Run the preview steps and the following with Node and TypeScript available.

```sh
node --check js/v2.js
tsc --allowJs --checkJs --noEmit --strict --target es2020 js/v2.js
git diff --check
```

`src/check.py` lints tag nesting, IDs, headings, image attributes, JSON-LD, XML, local assets and fragments. It parses external URLs without contacting their hosts.

Local Chrome review covered 320–2560 CSS pixels, reduced motion, touch emulation, keyboard activation, native form validation, script-disabled rendering, all graph nodes, navigation and disclosures. A 120-frame desktop scroll sample showed about 0.005 layout shift and no frame gap over 34 ms. This is a local sample. The remote Antara screenshots require network access and have a fallback. No message was sent.

Before release run Lighthouse against the HTTP preview in Chrome DevTools on mobile and desktop. Record actual performance, accessibility and SEO scores. Check the résumé download and viewer signed out, Antara screens and demo, Play Store, YouTube, Scholar, LinkedIn, X, Udacity, Roblox and Formspree delivery with permission. Network restrictions prevented full live checks. Hisaab AI and Prove It link to their public repositories. The frontier-ai-research repository is private. Set `research_repo_public` to `True` in `src/content.py` only once a public link is available. The research articles are proposed methods with invented arithmetic examples and no empirical claims.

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

For rollback, restore the previous web DNS records before disconnecting the domain from Pages. Remove the custom domain setting and its CNAME, restore the prior published revision and confirm the original project URLs work again.
