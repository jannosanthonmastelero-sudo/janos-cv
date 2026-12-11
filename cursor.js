// One cursor for the whole site: gold dot, trailing ring, star sparkles and hover labels
(function () {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // A top-layer wrapper keeps the cursor above pop-ups
  const layer = document.body.appendChild(document.createElement("div"));
  layer.className = "cur-layer";
  if (layer.showPopover) {
    layer.popover = "manual";
    layer.showPopover();
    new MutationObserver(() => { layer.hidePopover(); layer.showPopover(); })
      .observe(document.body, { subtree: true, attributeFilter: ["open"] });
  }

  const make = (tag, cls) => {
    const el = document.createElement(tag);
    el.className = cls;
    el.setAttribute("aria-hidden", "true");
    layer.appendChild(el);
    return el;
  };
  const cv = make("canvas", "spark-cursor"), g = cv.getContext("2d");
  const ring = make("div", "cur-ring"), dot = make("div", "cur-dot");
  const label = ring.appendChild(document.createElement("span"));
  document.documentElement.classList.add("has-spark");

  const resize = () => { cv.width = innerWidth; cv.height = innerHeight; };
  resize();
  addEventListener("resize", resize);

  const colors = ["#f5c76b", "#ff3d81", "#9b5cff", "#2ef2d0", "#fff1d0"];
  const stars = [];
  const mouse = { x: 0, y: 0 }, trail = { x: 0, y: 0 }, last = { x: 0, y: 0 };
  let seen = false;

  function spawn(burst) {
    const angle = Math.random() * Math.PI * 2;
    const speed = burst ? 2 + Math.random() * 5 : 0.3 + Math.random() * 1.1;
    stars.push({ x: mouse.x, y: mouse.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - (burst ? 0 : 0.4),
      size: burst ? 3 + Math.random() * 5 : 2 + Math.random() * 4, life: 1,
      decay: burst ? 0.018 : 0.025 + Math.random() * 0.02, spin: Math.random() * Math.PI,
      color: colors[(Math.random() * colors.length) | 0] });
  }

  addEventListener("pointermove", (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    if (!seen) { Object.assign(trail, mouse); seen = true; }
    dot.style.opacity = ring.style.opacity = 1;
    if (Math.hypot(mouse.x - last.x, mouse.y - last.y) > 14) { spawn(); Object.assign(last, mouse); }
  });
  document.documentElement.addEventListener("mouseleave", () => (dot.style.opacity = ring.style.opacity = 0));
  addEventListener("pointerdown", () => {
    ring.classList.add("is-down");
    for (let i = 0; i < 14; i++) spawn(true);
  });
  addEventListener("pointerup", () => ring.classList.remove("is-down"));
  document.addEventListener("pointerover", (e) => {
    const target = e.target.closest('a, button, [role="button"], .loop');
    label.textContent = target?.dataset.cursor || (target?.getAttribute("role") === "button" ? "Flip" : "");
    ring.classList.toggle("is-hover", !!target);
    ring.classList.toggle("no-label", !!target && !label.textContent);
  });

  (function frame() {
    trail.x += (mouse.x - trail.x) * 0.16;
    trail.y += (mouse.y - trail.y) * 0.16;
    dot.style.translate = `${mouse.x}px ${mouse.y}px`;
    ring.style.translate = `${trail.x}px ${trail.y}px`;

    g.clearRect(0, 0, cv.width, cv.height);
    for (let i = stars.length - 1; i >= 0; i--) {
      const p = stars[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.03; p.spin += 0.05; p.life -= p.decay;
      if (p.life <= 0) { stars.splice(i, 1); continue; }
      const s = p.size * p.life + 0.5;
      g.save();
      g.translate(p.x, p.y); g.rotate(p.spin);
      g.globalAlpha = p.life; g.fillStyle = g.shadowColor = p.color; g.shadowBlur = 12;
      g.beginPath();
      for (let k = 0; k < 8; k++) {
        const r = k % 2 ? s * 0.6 : s * 2, a = (Math.PI / 4) * k;
        g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      g.fill();
      g.restore();
    }
    requestAnimationFrame(frame);
  })();
})();
