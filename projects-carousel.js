(() => {
  const carousel = document.querySelector("#projects-carousel");
  if (!carousel) return;

  const track = carousel.querySelector(".projects-gallery");
  const viewport = carousel.querySelector(".projects-viewport");
  const pagination = carousel.querySelector(".projects-pagination");
  const prev = carousel.querySelector(".projects-prev");
  const next = carousel.querySelector(".projects-next");
  const originals = [...track.children];
  const total = originals.length;
  if (!total) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const firstClone = originals[0].cloneNode(true);
  const lastClone = originals[total - 1].cloneNode(true);
  firstClone.setAttribute("aria-hidden", "true");
  lastClone.setAttribute("aria-hidden", "true");
  track.insertBefore(lastClone, originals[0]);
  track.appendChild(firstClone);

  let index = 1;
  let step = 0;
  let maxOffset = 0;
  let moving = false;

  const dots = originals.map((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Ir para o projeto ${i + 1}`);
    dot.addEventListener("click", () => go(i + 1));
    pagination.appendChild(dot);
    return dot;
  });

  function offsetFor(position) {
    if (position === 0) return 0;
    if (position === total + 1) return maxOffset;
    if (position === total) return Math.max(0, maxOffset - step);
    return Math.min(Math.max(0, step * position - step * 0.42), Math.max(0, maxOffset - step));
  }

  function render(animate = true) {
    track.style.transition = animate && !reduced ? "" : "none";
    track.style.transform = `translate3d(-${offsetFor(index)}px, 0, 0)`;
    const active = (index - 1 + total) % total;
    dots.forEach((dot, i) => dot.setAttribute("aria-current", String(i === active)));
  }

  function measure() {
    const card = track.children[1];
    if (!card) return;
    const styles = getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap || 0);
    step = card.getBoundingClientRect().width + gap;
    maxOffset = Math.max(0, track.scrollWidth - viewport.clientWidth);
    render(false);
  }

  function go(nextIndex) {
    if (moving || !step) return;
    index = nextIndex;
    if (index < 0) index = 0;
    if (index > total + 1) index = total + 1;
    moving = true;
    render(true);
  }

  prev.addEventListener("click", () => go(index - 1));
  next.addEventListener("click", () => go(index + 1));

  track.addEventListener("transitionend", event => {
    if (event.propertyName !== "transform") return;
    if (index === 0) {
      index = total;
      render(false);
    } else if (index === total + 1) {
      index = 1;
      render(false);
    }
    moving = false;
  });

  window.addEventListener("resize", measure);
  window.addEventListener("load", measure, { once: true });
  measure();
})();