const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

// Draws a simple bouquet illustration
function bouquet(colours, wrap = "2c3170") {
  const n = colours.length;
  const heads = colours.map((c, i) => {
    const r = n === 1 ? 0 : 68 * Math.sqrt((i + .5) / n), a = i * 2.4;
    const x = 150 + r * Math.cos(a) * 1.25, y = 105 + r * Math.sin(a) * .8;
    const petals = [0,60,120,180,240,300].map(d => `<ellipse cx="${x}" cy="${y-17}" rx="11" ry="17" fill="#${c}" transform="rotate(${d} ${x} ${y})"/>`).join("");
    return `<path d="M150 255 L${x} ${y}" stroke="#4caf7d" stroke-width="6"/>${petals}<circle cx="${x}" cy="${y}" r="9" fill="#fff3b0"/>`;
  }).join("");
  return `<svg viewBox="0 0 300 300" role="img" aria-label="Bouquet illustration">${heads}<path d="M85 175 L150 195 L215 175 L165 290 L135 290Z" fill="#${wrap}" stroke="#ff3d8b"/></svg>`;
}

let basket = [];
try { basket = JSON.parse(localStorage.getItem("floreva-basket")) || []; } catch (e) {}
function save() {
  try { localStorage.setItem("floreva-basket", JSON.stringify(basket)); } catch (e) {}
  $("#count").textContent = basket.reduce((t, i) => t + i.qty, 0);
}
function add(name) {
  const found = basket.find(i => i.name === name);
  found ? found.qty++ : basket.push({name, qty: 1});
  save();
  $("#toast").textContent = "Added to basket";
  $("#toast").classList.add("show");
  setTimeout(() => $("#toast").classList.remove("show"), 1600);
}

$(".menu").onclick = () => $(".menu").setAttribute("aria-expanded", $("#nav").classList.toggle("open"));
document.querySelectorAll("[data-art]").forEach(e => e.innerHTML = bouquet(e.dataset.art.split(",")));

const picture = p => p.photo ? `<img src="${p.photo}" alt="${p.name}">` : bouquet(p.colours);
const card = p => `<article class="card"><div class="art">${picture(p)}</div><h3>${p.name}</h3><p>${p.text}</p><p class="price">${p.price || "Price on request"}</p><button class="btn" data-add="${p.name}">Add to basket</button></article>`;
document.addEventListener("click", e => { if (e.target.dataset.add) add(e.target.dataset.add); });

if ($("#featured")) $("#featured").innerHTML = PRODUCTS.slice(1, 4).map(card).join("");
if ($("#reviews") && REVIEWS.length) {
  $("#reviews").hidden = false;
  $("#reviews .grid").innerHTML = REVIEWS.map(r => `<blockquote class="card">${esc(r.text)}<br>- ${esc(r.name)}</blockquote>`).join("");
}

if ($("#shop")) {
  const tags = ["All", ...new Set(PRODUCTS.map(p => p.for))];
  const show = tag => {
    $("#filters").innerHTML = tags.map(t => `<button aria-pressed="${t === tag}">${t}</button>`).join("");
    $("#shop").innerHTML = PRODUCTS.filter(p => tag === "All" || p.for === tag).map(card).join("");
  };
  $("#filters").onclick = e => { if (e.target.matches("button")) show(e.target.textContent); };
  const wanted = new URLSearchParams(location.search).get("for");
  show(tags.includes(wanted) ? wanted : "All");
}

if ($("#builder")) {
  const form = $("#builder");
  const names = {ff3d8b:"Hot pink", e63960:"Red", ffd166:"Yellow", ff9f1c:"Orange", b388ff:"Purple", "7bdff2":"Light blue", "2456d6":"Royal blue", ffb997:"Peach", ff8fab:"Light pink", ffffff:"White"};
  $("#swatches").innerHTML = Object.entries(names).map(([c, n], i) => `<label class="swatch"><input type="checkbox" value="${c}" ${i < 3 ? "checked" : ""}><i style="background:#${c}"></i>${n}</label>`).join("");
  const picked = () => [...form.querySelectorAll("[type=checkbox]:checked")].map(x => x.value);
  const draw = () => {
    const cols = picked().length ? picked() : ["ff3d8b"], n = +form.elements.count.value;
    $("#n").textContent = n;
    $("#preview").innerHTML = bouquet(Array.from({length: n}, (_, i) => cols[i % cols.length]), form.elements.wrap.value);
  };
  form.oninput = draw; draw();
  form.onsubmit = e => {
    e.preventDefault();
    const cols = (picked().length ? picked() : ["ff3d8b"]).map(c => names[c]).join(", ");
    const note = form.elements.note.value.trim();
    add(`Custom: ${form.elements.count.value} flowers (${cols}), ${form.elements.wrap.selectedOptions[0].text} wrap${note ? ", note: " + note : ""}`);
  };
}

if ($("#basket")) {
  const render = () => {
    $("#basket").innerHTML = basket.length ? basket.map((it, i) => `<li><span>${esc(it.name)}</span><span><button data-i="${i}" data-d="-1" aria-label="Less">−</button> ${it.qty} <button data-i="${i}" data-d="1" aria-label="More">+</button></span></li>`).join("") : '<li>Your basket is empty. <a href="products.html">Browse bouquets</a></li>';
  };
  $("#basket").onclick = e => {
    const {i, d} = e.target.dataset;
    if (d === undefined) return;
    basket[i].qty += +d;
    if (basket[i].qty < 1) basket.splice(i, 1);
    save(); render();
  };
  render();
  $("#enquiry").onsubmit = e => {
    e.preventDefault();
    if (!WHATSAPP) { $("#toast").textContent = "Enquiries are not switched on yet"; $("#toast").classList.add("show"); return; }
    const f = new FormData(e.target);
    const items = basket.map(i => `- ${i.qty} x ${i.name}`).join("\n") || "(no items selected)";
    location.href = `https://wa.me/${WHATSAPP}?text=` + encodeURIComponent(`Hi Floreva, I'm ${f.get("name")}.\n${items}\nDate: ${f.get("date") || "flexible"}\n${f.get("msg")}`);
  };
}

if ($("#shots")) {
  // Product photos appear here automatically once set in data.js
  $("#shots").innerHTML = PRODUCTS.map(p => `<button class="card art" aria-label="Enlarge ${p.name}">${picture(p)}</button>`).join("");
  $("#shots").onclick = e => { const b = e.target.closest("button"); if (b) { $("#box div").innerHTML = b.innerHTML; $("#box").showModal(); } };
  $("#box > button").onclick = () => $("#box").close();
}
save();
