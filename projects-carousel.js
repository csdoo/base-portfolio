(() => {
  const carousel = document.querySelector("#projects-carousel");
  if (!carousel) return;

  const track = carousel.querySelector(".projects-gallery");
  const viewport = carousel.querySelector(".projects-viewport");
  const pagination = carousel.querySelector(".projects-pagination");
  const prev = carousel.querySelector(".projects-prev");
  const next = carousel.querySelector(".projects-next");
  const cards = [...track.children];
  const total = cards.length;
  if (!total) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let index = 0;
  let maxOffset = 0;
  let moving = false;
  let unlockTimer = null;

  pagination.replaceChildren();

  const dots = cards.map((_, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Ir para o projeto ${i + 1}`);
    dot.addEventListener("click", () => go(i));
    pagination.appendChild(dot);
    return dot;
  });

  function getOffset(cardIndex) {
    const card = cards[cardIndex];
    const desired = card.offsetLeft - card.offsetWidth * 0.42;
    return Math.max(0, Math.min(desired, maxOffset));
  }

  function render(animate = true) {
    const offset = getOffset(index);
    track.style.transition = animate && !reduced ? "" : "none";
    track.style.transform = `translate3d(-${offset}px, 0, 0)`;
    dots.forEach((dot, i) => {
      dot.setAttribute("aria-current", String(i === index));
    });
  }

  function unlock() {
    moving = false;
    if (unlockTimer !== null) {
      window.clearTimeout(unlockTimer);
      unlockTimer = null;
    }
  }

  function go(nextIndex) {
    if (moving) return;
    const nextPosition = (nextIndex + total) % total;
    const oldOffset = getOffset(index);
    const newOffset = getOffset(nextPosition);
    index = nextPosition;

    if (Math.abs(newOffset - oldOffset) < 1 || reduced) {
      render(false);
      unlock();
      return;
    }

    moving = true;
    render(true);
    unlockTimer = window.setTimeout(unlock, 700);
  }

  prev.addEventListener("click", () => go(index - 1));
  next.addEventListener("click", () => go(index + 1));

  track.addEventListener("transitionend", event => {
    if (event.target === track && event.propertyName === "transform") {
      unlock();
    }
  });

  function measure() {
    const previousOffset = getOffset(index);
    maxOffset = Math.max(0, track.scrollWidth - viewport.clientWidth);
    render(false);
    if (Math.abs(getOffset(index) - previousOffset) >= 1) unlock();
  }

  window.addEventListener("resize", measure);
  window.addEventListener("load", measure, { once: true });
  measure();
})();