const graph = document.querySelector(".graph");
if (graph) {
  const nodes = graph.querySelectorAll("button");
  const output = document.querySelector("output");
  const shape = graph.querySelector(".threads");
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  let angle = 0;
  function turn(offset = 0) {
    if (shape instanceof SVGElement)
      shape.style.transform = motion.matches
        ? "rotate(" + (angle + offset) + "deg)"
        : "";
  }
  nodes.forEach((node, index) => {
    node.addEventListener("click", () => {
      nodes.forEach((other) =>
        other.setAttribute("aria-pressed", String(node === other)),
      );
      if (output) output.value = node.dataset.trace || "";
      angle = index * 30;
      turn();
    });
  });
  graph.addEventListener("pointermove", (event) => {
    if (
      event instanceof PointerEvent &&
      event.pointerType === "mouse" &&
      motion.matches
    ) {
      const rect = graph.getBoundingClientRect();
      turn(((event.clientX - rect.left) / rect.width - 0.5) * 22);
    }
  });
  graph.addEventListener("pointerleave", () => turn());
  motion.addEventListener("change", () => turn());
}
document.querySelectorAll(".phones img").forEach((img) => {
  if (!(img instanceof HTMLImageElement)) return;
  const fallback = () => img.classList.add("failed");
  img.addEventListener("error", fallback);
  if (img.complete && !img.naturalWidth) fallback();
});

const journal = document.querySelector("#dashboard");
if (journal) {
  const controls = journal.querySelector(".journal-controls");
  const search = journal.querySelector("input");
  const statusLine = journal.querySelector(".results");
  const buttons = Array.from(
    journal.querySelectorAll(".journal-controls button"),
  );
  const entries = Array.from(journal.querySelectorAll(".entry"));
  let selected = 0;
  function renderJournal() {
    const term = search?.value.trim().toLowerCase() || "";
    let matches = 0;
    entries.forEach((entry, index) => {
      const active = index === selected && !term;
      buttons[index].setAttribute("aria-pressed", String(active));
      const visible = term
        ? (entry.textContent || "").toLowerCase().includes(term)
        : active;
      entry.toggleAttribute("hidden", !visible);
      if (visible) matches++;
    });
    if (statusLine)
      statusLine.textContent = term
        ? matches
          ? matches + " matching " + (matches === 1 ? "day" : "days")
          : "No matching days. Try a different term or select a date."
        : "";
  }
  if (controls instanceof HTMLElement && search) {
    buttons.forEach((button, index) =>
      button.addEventListener("click", () => {
        selected = index;
        search.value = "";
        renderJournal();
      }),
    );
    search.addEventListener("input", renderJournal);
    controls.hidden = false;
    renderJournal();
  }
}
const offline = document.querySelector("[data-offline]");
if (offline instanceof HTMLButtonElement) {
  offline.hidden = false;
  offline.addEventListener("click", async () => {
    offline.disabled = true;
    offline.textContent = "Downloading…";
    try {
      const result = await fetch(offline.dataset.offline || "", {
        credentials: "omit",
      });
      if (!result.ok) throw new Error("Dashboard download failed");
      const file = new Blob([await result.arrayBuffer()], {
        type: "text/html;charset=utf-8",
      });
      const link = document.createElement("a");
      link.download = "frontier-ai-dashboard.html";
      link.href = URL.createObjectURL(file);
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      offline.textContent = "Download offline dashboard ↓";
    } catch {
      offline.textContent = "Download failed. Retry ↓";
    } finally {
      offline.disabled = false;
    }
  });
}
