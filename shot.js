const button = document.querySelector(".shot");
const ball = button.querySelector(".ball");
const status = document.querySelector(".identity [role=status]");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

button.hidden = false;
button.addEventListener("click", async () => {
  if (button.hasAttribute("data-playing")) return;
  const headroom = Math.min(1, Math.max(0, (ball.getBoundingClientRect().top - 5) / 76));
  button.style.setProperty("--rise", `${55 * headroom}px`);
  button.setAttribute("data-playing", "");
  status.textContent = "";
  try {
    if (!reducedMotion.matches && typeof ball.animate === "function") {
      const frames = [
        [0, 0, 0], [0.18, -13, -45], [0.36, -28, -72], [0.49, -39, -76],
        [0.65, -46, -65], [0.73, -48, -55], [0.81, -48, -40], [0.9, -48, -21],
      ].map(([offset, x, y]) => ({
        offset, transform: `translate(${x}px, ${y * headroom}px) rotate(${offset * 270 - 25}deg)`,
        opacity: offset > 0.81 ? 0 : 1,
      }));
      frames.push({ offset: 0.91, transform: "rotate(-25deg)", opacity: 0 }, { offset: 1, transform: "rotate(-25deg)", opacity: 1 });
      await ball.animate(frames, { duration: 810, easing: "linear" }).finished;
    }
    status.textContent = "Попадание!";
  } finally {
    button.removeAttribute("data-playing");
  }
});
