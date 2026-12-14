const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const navigation = document.querySelector(".contents");
const duration = 1190;
const hitAt = 0.53;

const atmosphere = document.querySelector(".atmosphere");
window.addEventListener("pointermove", event => {
  if (reducedMotion.matches || event.pointerType !== "mouse") return;
  atmosphere.style.setProperty("--light-x", `${(event.clientX / innerWidth - .5) * 18}%`);
  atmosphere.style.setProperty("--light-y", `${(event.clientY / innerHeight - .5) * 18}%`);
});
const touchScreen = matchMedia("(hover: none)");
window.addEventListener("scroll", () => {
  if (reducedMotion.matches || !touchScreen.matches) return;
  atmosphere.style.setProperty("--light-x", `${8 * Math.sin(scrollY / innerHeight)}%`);
}, { passive: true });

const portrait = document.querySelector(".profile-media");
portrait.addEventListener("pointermove", event => {
  if (reducedMotion.matches || event.pointerType !== "mouse") return;
  const bounds = portrait.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - .5;
  const y = (event.clientY - bounds.top) / bounds.height - .5;
  portrait.style.setProperty("--rx", `${-14 * y}deg`);
  portrait.style.setProperty("--ry", `${18 * x}deg`);
});
portrait.addEventListener("pointerleave", () => {
  for (const prop of ["--rx", "--ry"]) portrait.style.removeProperty(prop);
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    for (const { target, intersectionRatio } of entries) {
      if (intersectionRatio < .55) continue;
      observer.unobserve(target);
      if (reducedMotion.matches) continue;
      target.classList.add("in-view");
      setTimeout(() => target.classList.remove("in-view"), 1450);
    }
  }, { threshold: .55 });
  document.querySelectorAll(".documents").forEach(stack => observer.observe(stack));
}

for (const area of document.querySelectorAll("[data-shot-area]")) {
  const button = area.querySelector(".shot");
  const ball = button.querySelector(".ball");
  const status = area.querySelector("[role=status]");
  const rim = button.querySelector(".basket");
  const trail = document.createElement("span");
  trail.className = "trail";
  trail.setAttribute("aria-hidden", "true");
  button.prepend(trail);
  const dots = Array.from({ length: 10 }, () => trail.appendChild(document.createElement("i")));
  const hero = area.classList.contains("identity");

  function point(t, distance, height) {
    const x = t * distance;
    const y = -height * (3.3 * t - 2.8 * t * t);
    return { x, y };
  }

  function aim() {
    const bounds = button.getBoundingClientRect();
    const nav = navigation.getBoundingClientRect();
    const ceiling = Math.max(0, nav.bottom);
    const height = Math.max(0, Math.min(hero ? 112 : 76, bounds.top - ceiling - 6));
    const available = area.getBoundingClientRect().right - bounds.right;
    const distance = Math.min(hero ? 175 : 108, Math.max(0, available - 4));
    button.style.setProperty("--shot-rise", `${height * .5}px`);
    button.style.setProperty("--shot-distance", `${distance}px`);
    dots.forEach((dot, i) => {
      const { x, y } = point((i + 1) / (dots.length + 1), distance, height);
      dot.style.transform = `translate(${x}px, ${y}px)`;
    });
    return { height, distance };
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
    const { height, distance } = aim();
    button.setAttribute("data-playing", "");
    status.textContent = "";

    try {
      if (!reducedMotion.matches && typeof ball.animate === "function" && height + distance > 30) {
        const frames = Array.from({ length: 25 }, (_, i) => {
          const t = i / 24;
          const { x, y } = point(t, distance, height);
          return {
            offset: t * hitAt,
            transform: `translate(${x}px, ${y}px) rotate(${t * 480 - 25}deg) scale(${1 - .24 * t})`,
            opacity: 1,
          };
        });
        frames.push(
          { offset: .62, transform: `translate(${distance}px, ${26 - height / 2}px) rotate(530deg) scale(.65)`, opacity: 0 },
          { offset: .74, transform: "scale(.2) rotate(-60deg)", opacity: 0 },
          { offset: .9, transform: "scale(1.15) rotate(-15deg)", opacity: 1 },
          { offset: 1, transform: "scale(1) rotate(-25deg)", opacity: 1 }
        );
        for (let i = 0; i < 6; i++) {
          const fleck = rim.appendChild(document.createElement("i"));
          const angle = 2 * Math.PI * i / 6;
          const x = Math.cos(angle) * 26;
          const y = Math.sin(angle) * 24;
          fleck.animate([
            { transform: "scale(.3)", opacity: 1 },
            { transform: `translate(${x}px, ${y}px) rotate(${i * 65}deg)`, opacity: 0 }
          ], { duration: 440, delay: hitAt * duration, easing: "ease-out" });
        }
        await ball.animate(frames, { duration, easing: "linear" }).finished;
      } else {
        await new Promise(resolve => setTimeout(resolve, 650));
      }
      status.textContent = "Попадание!";
    } finally {
      rim.replaceChildren();
      button.removeAttribute("data-playing");
    }
  });
}
