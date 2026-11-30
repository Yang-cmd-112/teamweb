(() => {
  const gallery = document.getElementById("ami-gallery-track");
  const controls = document.querySelector(".ami-gallery-controls");
  if (!gallery?.firstElementChild || !controls) return;

  const section = gallery.closest("section");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.setAttribute("aria-controls", gallery.id);
  controls.append(toggle);
  controls.hidden = false;

  let playing = !motion.matches;
  let visible = false;
  let touching = false;
  function move(direction) {
    const atEnd = gallery.scrollLeft >= gallery.scrollWidth - gallery.clientWidth - 2;
    if (direction > 0 && atEnd) {
      gallery.scrollTo({ left: 0, behavior: "auto" });
      return;
    }
    const step = gallery.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(gallery).columnGap);
    gallery.scrollBy({ left: direction * step, behavior: motion.matches ? "auto" : "smooth" });
  }
  function label() {
    toggle.textContent = playing ? "暂停" : "播放";
    toggle.setAttribute("aria-label", playing ? "暂停相册自动播放" : "开启相册自动播放");
  }
  label();
  controls.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button === toggle) {
      playing = !playing;
      label();
    } else {
      move(Number(button.dataset.direction));
    }
  });
  motion.addEventListener("change", () => {
    playing = !motion.matches;
    label();
  });
  gallery.addEventListener("touchstart", () => { touching = true; }, { passive: true });
  for (const type of ["touchend", "touchcancel"]) {
    gallery.addEventListener(type, () => { touching = false; }, { passive: true });
  }
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(gallery);
  setInterval(() => {
    if (playing && visible && !document.hidden && !touching && !section.matches(":hover, :focus-within")) move(1);
  }, 1500);
})();
