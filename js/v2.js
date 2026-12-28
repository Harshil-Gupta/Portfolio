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
