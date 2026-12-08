// Animations. All are skipped if the visitor has asked for reduced motion.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !document.body.animate) return;
  const colours = ["#ff3d8b", "#ff8fab", "#b388ff", "#ffd166"];

  // 1. Flowers bloom one by one
  function bloom(svg) {
    svg.querySelectorAll("ellipse, circle").forEach((el, i) => {
      el.style.translate = "0 0";
      el.animate([{opacity: 0}, {opacity: 1}], {duration: 400, delay: i * 22, fill: "backwards"});
    });
    svg.querySelectorAll("path[stroke-width]").forEach(stem => {
      const length = stem.getTotalLength();
      stem.animate([{strokeDasharray: length, strokeDashoffset: length}, {strokeDasharray: length, strokeDashoffset: 0}], {duration: 700, easing: "ease-out"});
    });
    svg.animate([{rotate: "-1.5deg"}, {rotate: "1.5deg"}], {duration: 3500, iterations: Infinity, direction: "alternate", easing: "ease-in-out"});
  }
  document.querySelectorAll(".hero svg, #preview svg").forEach(bloom);

  // Bloom again when the builder preview changes colour, count or wrap
  const preview = document.getElementById("preview");
  if (preview) new MutationObserver(() => bloom(preview.querySelector("svg"))).observe(preview, {childList: true});

  // 2. Reveal cards as they scroll into view
  const seen = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach((e, i) => {
      e.target.animate([{opacity: 0, transform: "translateY(40px)"}, {opacity: 1, transform: "none"}], {duration: 600, delay: i * 100, easing: "ease-out", fill: "backwards"});
      e.target.style.opacity = "";
      seen.unobserve(e.target);
    });
  }, {threshold: 0.1});
  const watch = () => document.querySelectorAll(".card:not([data-seen]):not(#preview), details:not([data-seen]), h2:not([data-seen])").forEach(el => {
    el.dataset.seen = 1;
    el.style.opacity = 0;
    seen.observe(el);
  });
  watch();
  const shop = document.getElementById("shop");
  if (shop) new MutationObserver(watch).observe(shop, {childList: true});

  // 3. Drifting petals
  setInterval(() => {
    if (document.hidden) return;
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.style.left = Math.random() * 95 + "vw";
    petal.style.background = colours[Math.floor(Math.random() * colours.length)];
    document.body.append(petal);
    petal.animate([{transform: "translate(0, 0) rotate(0)"}, {transform: `translate(${Math.random() * 120 - 60}px, 105vh) rotate(540deg)`}], {duration: 7000 + Math.random() * 4000}).onfinish = () => petal.remove();
  }, 900);

  // 4. Cards tilt towards the mouse
  document.addEventListener("pointermove", e => {
    const card = e.target.closest("article.card");
    if (!card || e.pointerType !== "mouse") return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(700px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
    card.onpointerleave = () => card.style.transform = "";
  });

  // 5. A dot flies to the basket
  document.addEventListener("click", e => {
    const button = e.target.closest("[data-add], #builder .btn");
    if (!button) return;
    const from = button.getBoundingClientRect();
    let target = document.getElementById("count").getBoundingClientRect();
    if (!target.width) target = document.querySelector(".menu").getBoundingClientRect();
    const dot = document.createElement("span");
    dot.className = "petal";
    dot.style.cssText = `left:${from.left + from.width / 2}px;top:${from.top}px;background:#ff3d8b;opacity:1`;
    document.body.append(dot);
    dot.animate([{transform: "scale(1.6)"}, {transform: `translate(${target.left - from.left - from.width / 2}px, ${target.top - from.top}px) scale(.6)`}], {duration: 700, easing: "ease-in"}).onfinish = () => dot.remove();
  });
})();

// Hero photo floats gently
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const hero = document.querySelector(".heroshot img");
  if (hero && hero.animate) hero.animate([{translate: "0 -8px"}, {translate: "0 8px"}], {duration: 3000, iterations: Infinity, direction: "alternate", easing: "ease-in-out"});
}
