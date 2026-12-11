// =========================================================
// CV INTERACTIONS
// Typing effect, scroll progress, reveal + counters,
// birthday countdown, download CV, coaster cart, 3D loop
// =========================================================

const hasMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* 1. Typing effect for the hero role ------------------- */
const roles = [
  "Aspiring Web Developer",
  "UI / UX Enthusiast",
  "JavaScript Learner",
  "Creative Problem Solver",
];
const typedEl = document.getElementById("typed");
let roleIndex = 0;
let charIndex = 0;
let deleting = false;

function type() {
  const current = roles[roleIndex];
  typedEl.textContent = current.slice(0, charIndex);

  if (!deleting && charIndex < current.length) {
    charIndex++;
    setTimeout(type, 80);
  } else if (!deleting) {
    deleting = true;
    setTimeout(type, 1400); // pause when fully typed
  } else if (charIndex > 0) {
    charIndex--;
    setTimeout(type, 40);
  } else {
    deleting = false;
    roleIndex = (roleIndex + 1) % roles.length;
    setTimeout(type, 300);
  }
}
type();

/* 5. Scroll progress bar ------------------------------- */
const progressBar = document.getElementById("progress");
addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  progressBar.style.width = (scrollY / max) * 100 + "%";
});

/* 6. Reveal on scroll + number counters ---------------- */
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");

      const counter = entry.target.querySelector("[data-count]");
      if (counter) countUp(counter);

      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.2 }
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

function countUp(el) {
  const target = Number(el.dataset.count);
  const duration = 1200;
  const start = performance.now();

  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(progress * target);
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* 9. Birthday: automatic age + live countdown ----------- */
// Born November 22, 2006 (JavaScript months start at 0, so November = 10)
const BIRTH_YEAR = 2006;
const BIRTH_MONTH = 10;
const BIRTH_DAY = 22;

function updateBirthday() {
  const now = new Date();
  const thisYearBirthday = new Date(now.getFullYear(), BIRTH_MONTH, BIRTH_DAY);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const isToday = startOfToday.getTime() === thisYearBirthday.getTime();

  // Age: subtract one year if the birthday hasn't happened yet this year
  let age = now.getFullYear() - BIRTH_YEAR;
  if (startOfToday < thisYearBirthday) age--;
  document.getElementById("age").textContent = age;

  const countdown = document.getElementById("countdown");
  const label = document.getElementById("countdown-label");

  if (isToday) {
    label.textContent = "Today is the day";
    countdown.className = "countdown is-today";
    countdown.textContent = "🎉 It's my birthday! 🎂";
    return;
  }

  // Next birthday: this year if still ahead, otherwise next year
  let next = thisYearBirthday;
  if (now > next) next = new Date(now.getFullYear() + 1, BIRTH_MONTH, BIRTH_DAY);

  const diff = next - now;
  const sec = Math.floor(diff / 1000);
  document.getElementById("cd-days").textContent = Math.floor(sec / 86400);
  document.getElementById("cd-hours").textContent = Math.floor((sec % 86400) / 3600);
  document.getElementById("cd-mins").textContent = Math.floor((sec % 3600) / 60);
  document.getElementById("cd-secs").textContent = sec % 60;
}
updateBirthday();
setInterval(updateBirthday, 1000);

/* 8. Download CV: opens the print dialog -> "Save as PDF" */
const originalTitle = document.title;

document.querySelectorAll(".js-download").forEach((btn) =>
  btn.addEventListener("click", () => window.print())
);

// Give the saved PDF a nice file name, then restore the title
addEventListener("beforeprint", () => {
  document.title = "Jannos_Anthon_Mastelero_CV";
  // Make sure every section is visible in the PDF
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
});
addEventListener("afterprint", () => (document.title = originalTitle));

/* 10. Sound effects on hover / click --------------------- */
document.addEventListener("pointerdown", (e) => { if (e.target.closest("a, button")) sfx.click(); });

/* 11. Roller coaster: the cart rides the track as you scroll */
const cSvg = document.getElementById("coaster");
const cRail = document.getElementById("c-rail");
const cCart = document.getElementById("c-cart");
let trackLen = 0, cartPos = 0, lastClack = 0, lastWhoosh = 0;

function buildTrack() {
  const H = innerHeight, W = 96;
  cSvg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  let d = "";
  for (let i = 0; i <= 160; i++) {
    const p = i / 160;
    const x = W / 2 - 4 + Math.sin(p * Math.PI * 8) * 30 * (0.45 + 0.55 * Math.sin(p * Math.PI * 3) ** 2);
    d += (i ? "L" : "M") + x.toFixed(1) + " " + (p * H).toFixed(1);
  }
  ["c-ties", "c-rail", "c-rail2"].forEach((id) => document.getElementById(id).setAttribute("d", d));
  document.getElementById("c-rail2").setAttribute("transform", "translate(9 0)");
  trackLen = cRail.getTotalLength();
}
function rideTrack(now) {
  const max = document.documentElement.scrollHeight - innerHeight || 1;
  const target = Math.min(scrollY / max, 1);
  cartPos += (target - cartPos) * 0.1;
  const L = cartPos * trackLen;
  const a = cRail.getPointAtLength(L), b = cRail.getPointAtLength(Math.min(L + 3, trackLen));
  const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI - 90;
  cCart.setAttribute("transform", `translate(${a.x + 4.5} ${a.y}) rotate(${ang})`);
  if (Math.abs(L - lastClack) > 220) { lastClack = L; sfx.clack(); }                 // chain-lift clack
  sfx.rumble(Math.min(Math.abs(target - cartPos) * max / 600, 1));
  if (Math.abs(target - cartPos) * max > 400 && now - lastWhoosh > 1800) { lastWhoosh = now; sfx.whoosh(); }
  if (Math.abs(target - cartPos) * max > 0.5) requestAnimationFrame(rideTrack);
  else { cartPos = target; rideRunning = false; }   // settled: stop looping until the next scroll
}
let rideRunning = false;
function wakeRide() { if (!rideRunning) { rideRunning = true; requestAnimationFrame(rideTrack); } }
if (!reduceMotion) {
  buildTrack(); addEventListener("resize", () => { buildTrack(); wakeRide(); });
  addEventListener("scroll", wakeRide, { passive: true }); wakeRide();
}

/* 12. Projects open in their own tab (see the links in index.html) */
document.querySelectorAll(".js-ride").forEach((link) => link.addEventListener("click", () => sfx.launch()));

/* 14. 3D loop: build the rails, tap to launch the cart */
const loopEl = document.getElementById("loop");
const worldEl = document.getElementById("world");
const orbitEl = worldEl.querySelector(".orbit");
for (let i = 0; i < 48; i++) {
  const seg = document.createElement("div");
  seg.className = "seg";
  seg.style.setProperty("--a", i * 7.5 + "deg");
  seg.innerHTML = '<i class="l"></i><i class="r"></i><i class="t"></i>';
  worldEl.insertBefore(seg, orbitEl);
}
loopEl.addEventListener("click", () => {
  loopEl.classList.add("fast");
  sfx.launch();
  clearTimeout(loopEl._t);
  loopEl._t = setTimeout(() => loopEl.classList.remove("fast"), 2600);
});

/* 15. Journey: a cart rides the timeline rail as you scroll through it */
const timelineEl = document.querySelector(".timeline");
if (timelineEl) {
  const tlCart = document.createElement("div");
  tlCart.className = "tl-cart";
  tlCart.setAttribute("aria-hidden", "true");
  tlCart.innerHTML = "<i></i>";
  timelineEl.appendChild(tlCart);
  const moveTlCart = () => {
    const r = timelineEl.getBoundingClientRect();
    const p = Math.min(Math.max((innerHeight * 0.55 - r.top) / r.height, 0), 1);
    tlCart.style.transform = `translateY(${p * (r.height - 44)}px)`;
  };
  addEventListener("scroll", moveTlCart, { passive: true });
  addEventListener("resize", moveTlCart);
  moveTlCart();
}

/* 16. Text effects: hero letters flip in, titles rise word by word */
(function () {
  const stops = ["#f5c76b", "#ff3d81", "#9b5cff", "#2ef2d0"];
  const mix = (t) => {                                  // gold > rose > amethyst > aqua
    const s = Math.min(t, 0.999) * (stops.length - 1), i = Math.floor(s), f = s - i;
    const a = stops[i].match(/\w\w/g).map((h) => parseInt(h, 16)), b = stops[i + 1].match(/\w\w/g).map((h) => parseInt(h, 16));
    return "rgb(" + a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(",") + ")";
  };
  function split(el) {
    let wi = 0, ci = 0;
    const walk = (node, inEm) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment(), parts = n.textContent.split(/(\s+)/);
          const total = inEm ? n.textContent.replace(/\s/g, "").length : 0; let k = 0;
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(" ")); return; }
            const w = document.createElement("span"); w.className = "w"; w.style.setProperty("--wi", wi++); w.setAttribute("aria-hidden", "true");
            [...p].forEach((c) => {
              const s = document.createElement("span"); s.className = "ch"; s.textContent = c; s.style.setProperty("--i", ci++);
              if (inEm) s.style.color = mix(total > 1 ? k++ / (total - 1) : 0);
              w.appendChild(s);
            });
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR" && n.tagName !== "SMALL") walk(n, inEm || n.tagName === "EM");
      });
    };
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    walk(el, false);
    el.classList.add("is-split");
  }
  const targets = document.querySelectorAll(".hero__name, .section__title, .contact__big");
  targets.forEach(split);
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.4 });
  targets.forEach((t) => { if (!t.classList.contains("hero__name")) io.observe(t); });
})();

/* 17. Ride feel: speed streaks + g-force lean while scrolling fast */
(function () {
  if (reduceMotion) return;
  const lines = document.createElement("div");
  lines.className = "speed"; lines.setAttribute("aria-hidden", "true");
  document.body.appendChild(lines);
  const main = document.querySelector("main");
  let last = scrollY, sv = 0;
  (function frame() {
    sv += ((scrollY - last) - sv) * 0.12; last = scrollY;
    lines.style.opacity = Math.min(Math.abs(sv) / 34, 1) * 0.55;
    requestAnimationFrame(frame);
  })();
})();

/* 18. Hero depth: coins float in 3D and the layers follow the mouse */
(function () {
  const hero = document.querySelector(".hero");
  if (!hero) return;
  [[6, 14, 30, 0.7], [47, 6, 40, 1.1], [90, 12, 22, 0.6], [55, 86, 34, 0.9], [93, 72, 44, 1.2], [3, 80, 28, 0.8]].forEach(([x, y, s, d], i) => {
    const w = document.createElement("span"), c = document.createElement("i");
    w.className = "coinwrap"; w.style.cssText = `left:${x}%;top:${y}%;--d:${d}`;
    c.className = "coin3d"; c.style.cssText = `--s:${s}px;animation-delay:-${i * 1.3}s,-${i * 0.9}s`;
    w.appendChild(c); hero.appendChild(w);
  });
  if (!hasMouse || reduceMotion) return;
  let tx = 0, ty = 0, px = 0, py = 0;
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  hero.addEventListener("pointerleave", () => { tx = ty = 0; });
  (function ease() {
    px += (tx - px) * 0.07; py += (ty - py) * 0.07;
    hero.style.setProperty("--px", px.toFixed(3)); hero.style.setProperty("--py", py.toFixed(3));
    requestAnimationFrame(ease);
  })();
})();

/* 19. Cards tilt toward the pointer with a moving glare */
if (hasMouse && !reduceMotion) {
  document.querySelectorAll(".card, .project").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--ry", ((x - 0.5) * 8).toFixed(2) + "deg");
      el.style.setProperty("--rx", ((0.5 - y) * 8).toFixed(2) + "deg");
      el.style.setProperty("--mx", x * 100 + "%"); el.style.setProperty("--my", y * 100 + "%");
    });
    el.addEventListener("pointerleave", () => { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
  });
}

/* 20. 3D flip cards: click, tap, Enter or Space turns them over */
(function () {
  function makeFlip(el, backHTML) {
    if (!el) return;
    const inner = document.createElement("div"), front = document.createElement("div"), back = document.createElement("div");
    inner.className = "flip__inner";
    front.className = "flip__face flip__front";
    back.className = "flip__face flip__back";
    front.append(...el.childNodes);
    back.innerHTML = backHTML;
    back.setAttribute("aria-hidden", "true");
    inner.append(front, back);
    el.append(inner);
    el.classList.add("is-flipper");
    el.removeAttribute("aria-hidden");
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-pressed", "false");
    const flip = () => {
      const on = el.classList.toggle("is-flipped");
      el.setAttribute("aria-pressed", on);
      front.setAttribute("aria-hidden", on);
      back.setAttribute("aria-hidden", !on);
      sfx.click();
    };
    el.addEventListener("click", flip);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); }
    });
  }

  const stats = document.querySelectorAll(".card--stat");
  makeFlip(stats[0], "Rock Paper Scissors<br>and a Calculator");
  makeFlip(stats[1], "I give every project my best");
  makeFlip(document.querySelector(".birthday__date"), "<p>See you next</p><b>November 22</b>");
  const previews = document.querySelectorAll(".project__preview");
  makeFlip(previews[0], "<b>Inside this ride</b><p>Score tracking<br>Best win streak<br>Sound effects</p>");
  makeFlip(previews[1], "<b>Inside this ride</b><p>Chained operations<br>Keyboard support<br>No eval</p>");
})();

/* 21. 3D section transitions: on first scroll into view, and again from the menu */
(function () {
  if (reduceMotion) return;
  const sections = document.querySelectorAll("main .section");
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("t3d-in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -15% 0px" });
  sections.forEach((s, i) => {
    s.classList.add("t3d");
    if (i % 2) s.classList.add("t3d-alt");
    io.observe(s);
  });
  document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener("click", () => {
    const s = document.querySelector(a.getAttribute("href"));
    if (!s || !s.classList.contains("t3d-in")) return;
    s.classList.remove("t3d-in");
    void s.offsetWidth; // restart the animation
    s.classList.add("t3d-in");
  }));
})();
