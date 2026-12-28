// Normal GitHub links remain usable if scripting or the Markdown parser fails.
function mountLibrary() {
  const library = document.querySelector("#files");
  const reader = document.querySelector("#reader");
  const input = library?.querySelector("input");
  const count = document.querySelector("#file-count");
  const parser = Reflect.get(window, "markdownit");
  if (
    !library ||
    !input ||
    !count ||
    !(reader instanceof HTMLDialogElement) ||
    !parser
  )
    return;
  const source = reader.querySelector("a");
  const title = reader.querySelector("strong");
  const content = reader.querySelector(".document");
  const toc = reader.querySelector("select");
  if (!source || !title || !(content instanceof HTMLElement) || !toc) return;
  const files = new Map();
  for (const link of library.querySelectorAll("a[data-file]")) {
    if (link instanceof HTMLAnchorElement) files.set(link.dataset.file, link);
  }
  const markdown = parser({ html: false }).disable("image");
  input.hidden = false;
  input.oninput = () => {
    let shown = 0;
    const term = input.value.toLowerCase().trim();
    files.forEach((link, path) => {
      link.hidden = !path.toLowerCase().includes(term);
      if (!link.hidden) shown++;
    });
    count.textContent =
      shown === 0 ? "No matching files" : shown + " / " + files.size + " files";
  };
  let request = new AbortController();
  const openReader = () => {
    request.abort();
    const [path, anchor] = location.hash.slice(6).split("#");
    if (!location.hash.startsWith("#read/") || !files.has(path)) {
      reader.close();
      return;
    }
    request = new AbortController();
    const signal = request.signal;
    const url = files.get(path).href;
    const raw = url
      .replace("github.com/", "raw.githubusercontent.com/")
      .replace("/blob/", "/");
    if (!reader.open) reader.showModal();
    title.textContent = path;
    source.href = url;
    toc.hidden = true;
    content.textContent = "Loading document…";
    content.scrollTop = 0;
    fetch(raw, { signal, credentials: "omit" })
      .then((response) => {
        if (!response.ok) throw new Error("Unavailable");
        return response.text();
      })
      .then((text) => {
        if (signal.aborted) return;
        const template = document.createElement("template");
        template.innerHTML = markdown.render(text);
        for (const a of template.content.querySelectorAll("a")) {
          const href = a.getAttribute("href");
          if (!href) continue;
          try {
            const target = new URL(href, url);
            if (
              target.protocol === "https:" ||
              target.protocol === "http:" ||
              target.protocol === "mailto:"
            )
              a.href = target.href;
            else a.removeAttribute("href");
          } catch {
            a.removeAttribute("href");
          }
        }
        content.replaceChildren(template.content);
        toc.replaceChildren(new Option("Jump to section", ""));
        const headings = Array.from(content.querySelectorAll("h1,h2,h3"));
        const slugs = new Set();
        headings.forEach((heading, i) => {
          const label = heading.textContent || "";
          const stem = label
            .toLowerCase()
            .replace(/[^\p{L}\p{N}_ -]/gu, "")
            .replace(/ /g, "-");
          let slug = stem;
          for (let suffix = 1; slugs.has(slug); suffix++)
            slug = stem + "-" + suffix;
          slugs.add(slug);
          toc.add(new Option(label, String(i)));
          if (anchor && encodeURIComponent(slug) === anchor)
            heading.scrollIntoView({ block: "start" });
        });
        toc.hidden = headings.length < 2;
        toc.onchange = () => {
          if (toc.value)
            headings[Number(toc.value)].scrollIntoView({ block: "start" });
        };
      })
      .catch(() => {
        if (!signal.aborted)
          content.textContent =
            "This file couldn’t load. Open it on GitHub or try again later.";
      });
  };
  const routes = new Map();
  files.forEach((link, path) => routes.set(link.href, path));
  document.addEventListener("click", (event) => {
    if (
      !(event.target instanceof Element) ||
      event.button ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.shiftKey
    )
      return;
    const link = event.target.closest("a");
    if (!link || link === source) return;
    const path = routes.get(link.href.split("#")[0]);
    if (!path) return;
    event.preventDefault();
    const hash = "#read/" + path + link.hash;
    if (location.hash === hash) openReader();
    else location.hash = hash;
  });
  const dismiss = () => {
    request.abort();
    if (location.hash.startsWith("#read/"))
      history.replaceState(null, "", "#files");
    reader.close();
  };
  reader.querySelector("button")?.addEventListener("click", dismiss);
  reader.addEventListener("cancel", (event) => {
    event.preventDefault();
    dismiss();
  });
  window.addEventListener("hashchange", openReader);
  openReader();
}
mountLibrary();
