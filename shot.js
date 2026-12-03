const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const navigation = document.querySelector(".contents");
const duration = 850;
const hitAt = 0.71;

for (const area of document.querySelectorAll("[data-shot-area]")) {
  const button = area.querySelector(".shot");
  const ball = button.querySelector(".ball");
  const status = area.querySelector("[role=status]");

  function aim() {
    const bounds = ball.getBoundingClientRect();
    const nav = navigation.getBoundingClientRect();
    const ceiling = nav.top <= 0 && nav.bottom <= bounds.top ? nav.bottom : 0;
    const headroom = Math.min(1, Math.max(0, (bounds.top - ceiling - 5) / 69));
    const available = area.getBoundingClientRect().right - bounds.right;
    const distance = Math.min(59, Math.max(0, available - 5));
    button.style.setProperty("--shot-rise", `${49 * headroom}px`);
    button.style.setProperty("--shot-distance", `${distance}px`);
    return { headroom, distance };
  }

  function preview() {
    if (!button.hasAttribute("data-playing")) aim();
  }

  button.hidden = false;
  button.style.setProperty("--shot-hit-time", `${duration * hitAt}ms`);
  button.addEventListener("pointerenter", preview);
  button.addEventListener("focus", preview);
  button.addEventListener("click", async () => {
    if (button.hasAttribute("data-playing")) return;
    const { headroom, distance } = aim();
    button.setAttribute("data-playing", "");
    status.textContent = "";

    try {
      if (!reducedMotion.matches && typeof ball.animate === "function") {
        const frames = [
          [0, 0, 0], [0.16, 0.18, -38], [0.31, 0.38, -61], [0.46, 0.59, -69],
          [0.59, 0.79, -64], [hitAt, 1, -49], [0.78, 1, -33], [0.87, 1, -13],
        ].map(([offset, x, y]) => ({
          offset, transform: `translate(${x * distance}px, ${y * headroom}px) rotate(${offset * 390 - 25}deg)`,
          opacity: offset > 0.78 ? 0 : 1,
        }));
        frames.push({ offset: 0.88, transform: "rotate(-25deg)", opacity: 0 }, { offset: 1, transform: "rotate(-25deg)", opacity: 1 });
        await ball.animate(frames, { duration, easing: "linear" }).finished;
      } else {
        await new Promise(resolve => setTimeout(resolve, 220));
      }
      status.textContent = "Попадание!";
    } finally {
      button.removeAttribute("data-playing");
    }
  });
}
