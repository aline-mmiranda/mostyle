const WHATSAPP = "5585985283756";
const $ = (id) => document.getElementById(id);
const brl = (v) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const esc = (t) =>
  String(t).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
const norm = (t) =>
  String(t)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const wa = (t) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;

$("waFloat").href = wa("Oi! Vim pelo site da Mó Style.");
$("fl").src = document.querySelector(".hero-logo").src;

const tk = [
  "CUPOM DE 5% NA 1ª COMPRA",
  "ENTREGAMOS",
  "FORTALEZA · CE",
  "STREETWEAR",
  "LIFESTYLE",
  "O SEU STYLE COMEÇA AQUI",
];
$("tick").innerHTML = Array(8)
  .fill(tk.map((t) => `<span style="padding:0 24px">${t} ✦</span>`).join(""))
  .join("");

/* ---------- estado ---------- */
const PRODUTOS_URL = "data/produtos.json";
let PRODUTOS = [];
const byId = new Map();
const sel = {}; // id do produto -> tamanho escolhido
let bag = [];
let atual = "Todos";
let busca = "";

const G = $("grid");
const F = $("filters");
const M = $("modal");

const sizesOf = (p) => (p.tamanho && p.tamanho.length ? p.tamanho : ["Único"]);
const imgsOf = (p) => (p.imagens && p.imagens.length ? p.imagens : []);

/* ---------- sacola ---------- */
const save = () => {
  try {
    localStorage.setItem("mostyle-bag", JSON.stringify(bag));
  } catch (e) {}
};
const loadBag = () => {
  try {
    const r = JSON.parse(localStorage.getItem("mostyle-bag") || "[]");
    bag = r.filter((x) => byId.has(x.id) && byId.get(x.id).nome === x.n);
  } catch (e) {
    bag = [];
  }
};

let tt;
const toast = (m) => {
  const t = $("toast");
  t.textContent = m;
  t.classList.add("on");
  clearTimeout(tt);
  tt = setTimeout(() => t.classList.remove("on"), 1800);
};

function add(id, size) {
  const f = bag.find((x) => x.id === id && x.s === size);
  if (f) f.q++;
  else bag.push({ id, n: byId.get(id).nome, s: size, q: 1 });
  save();
  draw();
  toast("Adicionado à sacola ✓");
}

function draw() {
  const n = bag.reduce((a, x) => a + x.q, 0);
  $("cnt").textContent = n;
  $("tot").textContent = n;
  $("items").innerHTML = bag.length
    ? bag
        .map((x, k) => {
          const p = byId.get(x.id);
          return `<div class="it"><img src="${esc(imgsOf(p)[0] || "")}" alt=""><div><b>${esc(
            p.nome,
          )}</b><small>Tamanho ${esc(x.s)} · ${brl(
            p.preco,
          )}</small><div class="qty"><button data-m="${k}" aria-label="Menos">−</button><span>${
            x.q
          }</span><button data-p="${k}" aria-label="Mais">+</button></div></div><button class="rm" data-r="${k}" aria-label="Remover">🗑</button></div>`;
        })
        .join("")
    : `<div class="vazia">Sua sacola está vazia.<br>Escolha um tamanho e toque em “Adicionar à sacola”.</div>`;
  $("df").style.display = bag.length ? "flex" : "none";

  const total = bag.reduce((a, x) => a + x.q * byId.get(x.id).preco, 0);
  let m =
    "Olá, Mó Style! Quero fazer um pedido:\n\n" +
    bag
      .map((x) => `• ${x.q}x ${byId.get(x.id).nome} (Tam ${x.s})`)
      .join("\n") +
    `\n\nTotal: ${n} peça${n > 1 ? "s" : ""} · ${brl(total)}`;
  if ($("cupom").checked) m += "\nÉ minha 1ª compra: quero usar o cupom de 5%.";
  m += "\n\nPode confirmar a disponibilidade e o frete?";
  $("fin").href = wa(m);
}

$("cupom").addEventListener("change", draw);
$("items").addEventListener("click", (e) => {
  const t = e.target.closest("button");
  if (!t) return;
  const d = t.dataset;
  if (d.p !== undefined) bag[+d.p].q++;
  else if (d.m !== undefined) {
    const x = bag[+d.m];
    x.q--;
    if (x.q < 1) bag.splice(+d.m, 1);
  } else if (d.r !== undefined) bag.splice(+d.r, 1);
  else return;
  save();
  draw();
});
$("clr").addEventListener("click", () => {
  bag = [];
  save();
  draw();
});

const open_ = (o) => {
  $("drawer").classList.toggle("on", o);
  $("veil").classList.toggle("on", o);
};
$("bagBtn").addEventListener("click", () => open_(true));
$("dx").addEventListener("click", () => open_(false));
$("veil").addEventListener("click", () => open_(false));

/* ---------- vitrine ---------- */
const chips = (p) =>
  sizesOf(p)
    .map(
      (s) =>
        `<button data-s="${esc(s)}" class="${sel[p.id] === s ? "on" : ""}">${esc(
          s,
        )}</button>`,
    )
    .join("");

const carousel = (p) => {
  const imgs = imgsOf(p);
  const slides = imgs
    .map(
      (src, k) =>
        `<div class="slide"><img src="${esc(src)}" alt="${esc(p.nome)} - foto ${
          k + 1
        } de ${imgs.length}" loading="${k === 0 ? "eager" : "lazy"}" decoding="async"></div>`,
    )
    .join("");
  const nav =
    imgs.length > 1
      ? `<button class="car-btn prev" data-dir="-1" aria-label="Foto anterior">‹</button>
<button class="car-btn next" data-dir="1" aria-label="Próxima foto">›</button>
<div class="dots" aria-hidden="true">${imgs
          .map((_, k) => `<i class="${k === 0 ? "on" : ""}"></i>`)
          .join("")}</div>`
      : "";
  return `<div class="car"><div class="track">${slides}</div>${nav}</div>`;
};

function render() {
  G.innerHTML =
    PRODUTOS.map(
      (p) => `<article class="card" data-id="${p.id}">
<div class="ph" data-open>${carousel(p)}<span class="tag">${esc(cap(p.categoria))}</span></div>
<div class="info"><h3>${esc(p.nome)}</h3><div class="sizes">${chips(p)}</div><span class="price">${brl(
        p.preco,
      )}</span>
<button class="btn sm" data-add>ADICIONAR À SACOLA</button></div></article>`,
    ).join("") +
    `<div class="empty" id="empty" hidden>Nenhuma peça encontrada. Chame no WhatsApp que a gente ajuda!</div>`;
}

function filtrar() {
  let n = 0;
  G.querySelectorAll(".card").forEach((c) => {
    const p = byId.get(+c.dataset.id);
    const ok =
      (atual === "Todos" || p.categoria === atual) &&
      norm(`${p.nome} ${p.categoria}`).includes(busca);
    c.hidden = !ok;
    if (ok) n++;
  });
  $("empty").hidden = n > 0;
}

F.addEventListener("click", (e) => {
  const c = e.target.dataset.c;
  if (!c) return;
  atual = c;
  F.querySelectorAll("button").forEach((b) =>
    b.classList.toggle("on", b.dataset.c === c),
  );
  filtrar();
});
$("q").addEventListener("input", (e) => {
  busca = norm(e.target.value.trim());
  filtrar();
});

/* tamanho */
function pick(id, s) {
  sel[id] = s;
  const card = G.querySelector(`.card[data-id="${id}"]`);
  [card && card.querySelector(".sizes"), M.classList.contains("on") && +M.dataset.id === id ? $("ms") : null]
    .filter(Boolean)
    .forEach((box) =>
      box
        .querySelectorAll("button")
        .forEach((b) => b.classList.toggle("on", b.dataset.s === s)),
    );
}
function tryAdd(id, box) {
  if (!sel[id]) {
    box.classList.remove("shake");
    void box.offsetWidth;
    box.classList.add("shake");
    toast("Escolha o tamanho primeiro");
    return false;
  }
  add(id, sel[id]);
  return true;
}

/* carrossel do card */
const slideIndex = (track) =>
  Math.round(track.scrollLeft / (track.clientWidth || 1));

G.addEventListener(
  "scroll",
  (e) => {
    const t = e.target;
    if (!t.classList || !t.classList.contains("track")) return;
    const i = slideIndex(t);
    t.parentElement
      .querySelectorAll(".dots i")
      .forEach((d, k) => d.classList.toggle("on", k === i));
  },
  true,
);

G.addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (!card) return;
  const id = +card.dataset.id;

  const cb = e.target.closest(".car-btn");
  if (cb) {
    const tr = card.querySelector(".track");
    const n = tr.children.length;
    const next = (slideIndex(tr) + +cb.dataset.dir + n) % n;
    tr.scrollTo({ left: next * tr.clientWidth, behavior: "smooth" });
    return;
  }
  const sb = e.target.closest(".sizes button");
  if (sb) {
    pick(id, sb.dataset.s);
    return;
  }
  if (e.target.closest("[data-add]")) {
    tryAdd(id, card.querySelector(".sizes"));
    return;
  }
  if (e.target.closest("[data-open]")) {
    openModal(id, slideIndex(card.querySelector(".track")));
  }
});

/* ---------- modal (ampliar foto) ---------- */
let mIdx = 0;
function showModalImg() {
  const p = byId.get(+M.dataset.id);
  const imgs = imgsOf(p);
  $("mi").src = imgs[mIdx] || "";
  $("mi").alt = `${p.nome} - foto ${mIdx + 1} de ${imgs.length}`;
  $("mcount").textContent = imgs.length > 1 ? `${mIdx + 1} / ${imgs.length}` : "";
  $("mprev").hidden = $("mnext").hidden = imgs.length < 2;
}
function openModal(id, idx = 0) {
  const p = byId.get(id);
  M.dataset.id = id;
  mIdx = idx;
  $("mt").textContent = p.nome;
  $("mp").textContent = brl(p.preco);
  $("ms").innerHTML = chips(p);
  showModalImg();
  M.classList.add("on");
}
function closeModal() {
  if (!M.classList.contains("on")) return;
  M.classList.remove("on");
  // deixa o carrossel do card na mesma foto que o usuário parou no modal
  const tr = G.querySelector(`.card[data-id="${M.dataset.id}"] .track`);
  if (tr) tr.scrollTo({ left: mIdx * tr.clientWidth, behavior: "instant" });
}
function stepModal(d) {
  const n = imgsOf(byId.get(+M.dataset.id)).length;
  if (n < 2) return;
  mIdx = (mIdx + d + n) % n;
  showModalImg();
}
$("mprev").addEventListener("click", () => stepModal(-1));
$("mnext").addEventListener("click", () => stepModal(1));
$("ms").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) pick(+M.dataset.id, b.dataset.s);
});
$("mb").addEventListener("click", () => {
  if (tryAdd(+M.dataset.id, $("ms"))) closeModal();
});
M.addEventListener("click", (e) => {
  if (e.target === M || e.target.closest("#mx")) closeModal();
});
let sx = null;
$("mi").addEventListener(
  "touchstart",
  (e) => (sx = e.touches[0].clientX),
  { passive: true },
);
$("mi").addEventListener("touchend", (e) => {
  if (sx === null) return;
  const dx = e.changedTouches[0].clientX - sx;
  sx = null;
  if (Math.abs(dx) > 40) stepModal(dx < 0 ? 1 : -1);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeModal();
    open_(false);
  } else if (M.classList.contains("on")) {
    if (e.key === "ArrowLeft") stepModal(-1);
    if (e.key === "ArrowRight") stepModal(1);
  }
});

const sync = () =>
  document.body.classList.toggle(
    "lock",
    $("drawer").classList.contains("on") || M.classList.contains("on"),
  );
[$("drawer"), M].forEach((el) =>
  new MutationObserver(sync).observe(el, {
    attributes: true,
    attributeFilter: ["class"],
  }),
);

/* ---------- carregar produtos.json ---------- */
async function init() {
  draw();
  try {
    const r = await fetch(PRODUTOS_URL);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    PRODUTOS = await r.json();
  } catch (err) {
    console.error("Erro ao carregar", PRODUTOS_URL, err);
    G.innerHTML = `<div class="empty">Não foi possível carregar os produtos.<br><small>Confira se o arquivo ${PRODUTOS_URL} existe e abra o site por um servidor (ex.: Live Server do VS Code), não direto pelo arquivo.</small></div>`;
    return;
  }
  PRODUTOS.forEach((p) => {
    byId.set(p.id, p);
    sel[p.id] = sizesOf(p)[0]; // o primeiro tamanho já vem selecionado
  });
  loadBag();

  const cats = ["Todos", ...new Set(PRODUTOS.map((p) => p.categoria))];
  F.innerHTML = cats
    .map(
      (c) =>
        `<button class="${c === "Todos" ? "on" : ""}" data-c="${esc(c)}">${esc(
          cap(c),
        )}</button>`,
    )
    .join("");

  render();
  draw();
}
init();
