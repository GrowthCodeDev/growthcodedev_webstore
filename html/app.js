const app = document.getElementById("app");
const toast = document.getElementById("toast");

const serverNameEl = document.getElementById("serverName");
const balanceEl = document.getElementById("balance");
const currencyEl = document.getElementById("currency");

const closeBtn = document.getElementById("closeBtn");
const grid = document.getElementById("grid");
const catsWrap = document.getElementById("cats");
const search = document.getElementById("search");

const cartList = document.getElementById("cartList");
const cartCount = document.getElementById("cartCount");
const clearBtn = document.getElementById("clear");

const promoInput = document.getElementById("promoCode");
const applyPromoBtn = document.getElementById("applyPromo");
const promoMsg = document.getElementById("promoMsg");

const subTotalEl = document.getElementById("subTotal");
const discountEl = document.getElementById("discount");
const totalEl = document.getElementById("total");

const checkoutBtn = document.getElementById("checkout");
const payMethods = Array.from(document.querySelectorAll(".pm"));

const goPacks = document.getElementById("goPacks");
const goFAQ = document.getElementById("goFAQ");
const packsAnchor = document.getElementById("packsAnchor");
const faqAnchor = document.getElementById("faqAnchor");

const buyFeatured = document.getElementById("buyFeatured");
const featuredTitle = document.getElementById("featuredTitle");
const featuredSub = document.getElementById("featuredSub");
const featuredPrice = document.getElementById("featuredPrice");
const featuredCurrency = document.getElementById("featuredCurrency");

let currency = "Coins";
let balance = 0;

let SESSION_TOKEN = "";     // token serveur
let PACKS = [];             // catalogue envoyé serveur

let currentCat = "Tous";
let payMethod = "coins";
let cart = {};              // id -> qty
let promoCode = "";         // texte brut envoyé au serveur

function nuiFetch(name, data = {}) {
  return fetch(`https://${GetParentResourceName()}/${name}`, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=UTF-8" },
    body: JSON.stringify(data)
  }).then(r => r.json().catch(() => ({})));
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("show"), 1400);
}

function money(n) {
  return `${Math.max(0, Math.round(n))} ${currency}`;
}

function makeNonce() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}-${Math.random().toString(16).slice(2)}`;
}

function cats() {
  const set = new Set(PACKS.map(p => p.category));
  return ["Tous", ...Array.from(set)];
}

function matches(p) {
  const q = (search.value || "").trim().toLowerCase();
  const inCat = (currentCat === "Tous") || (p.category === currentCat);
  const inQ = !q || p.label.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || (p.tags||[]).join(" ").toLowerCase().includes(q);
  return inCat && inQ;
}

function renderCats() {
  catsWrap.innerHTML = "";
  cats().forEach(c => {
    const b = document.createElement("button");
    b.className = "cat" + (c === currentCat ? " active" : "");
    b.textContent = c;
    b.onclick = () => { currentCat = c; renderCats(); renderGrid(); };
    catsWrap.appendChild(b);
  });
}

function renderGrid() {
  grid.innerHTML = "";
  const list = PACKS.filter(matches);

  list.forEach(p => {
    const el = document.createElement("div");
    el.className = "pack";
    el.innerHTML = `
      <div class="ptop">
        <div style="min-width:0">
          <div class="pname">${p.label}</div>
          <div class="pdesc">${p.description}</div>
        </div>
        <div class="pprice">${money(p.price)}</div>
      </div>
      <div class="pmeta">
        <div class="tag">${p.category}</div>
        ${(p.tags||[]).slice(0,2).map(t => `<div class="tag">${t}</div>`).join("")}
      </div>
    `;
    el.onclick = (ev) => {
      const mult = ev.shiftKey ? 5 : 1;
      add(p.id, mult);
      showToast(`+${mult} ${p.label}`);
    };
    grid.appendChild(el);
  });

  if (!list.length) {
    const empty = document.createElement("div");
    empty.style.border = "1px solid rgba(255,255,255,.085)";
    empty.style.borderRadius = "18px";
    empty.style.background = "rgba(255,255,255,.03)";
    empty.style.padding = "16px";
    empty.style.color = "rgba(255,255,255,.65)";
    empty.textContent = "Aucun pack ne correspond à la recherche.";
    grid.appendChild(empty);
  }
}

function add(id, qty) {
  cart[id] = (cart[id] || 0) + qty;
  if (cart[id] <= 0) delete cart[id];
  renderCart();
}

function calcSubtotal() {
  let s = 0;
  for (const [id, qty] of Object.entries(cart)) {
    const p = PACKS.find(x => x.id === id);
    if (!p) continue;
    s += p.price * qty;
  }
  return s;
}

function renderCart() {
  cartList.innerHTML = "";

  const entries = Object.entries(cart);
  let count = 0;

  entries.forEach(([id, qty]) => {
    const p = PACKS.find(x => x.id === id);
    if (!p) return;

    count += qty;

    const row = document.createElement("div");
    row.className = "ci";
    row.innerHTML = `
      <div style="min-width:0">
        <div class="cname">${p.label}</div>
        <div class="csub">${money(p.price)} • ${p.category}</div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px">
        <div class="qty">
          <button class="qbtn" data-a="dec">−</button>
          <div class="qn">${qty}</div>
          <button class="qbtn" data-a="inc">+</button>
        </div>
        <div style="font-weight:900">${money(p.price * qty)}</div>
      </div>
    `;

    row.querySelectorAll(".qbtn").forEach(btn => {
      btn.onclick = () => add(id, btn.dataset.a === "inc" ? 1 : -1);
    });

    cartList.appendChild(row);
  });

  cartCount.textContent = count;

  const subtotal = calcSubtotal();
  subTotalEl.textContent = money(subtotal);

  // On ne calcule pas la réduction côté UI (serveur only)
  discountEl.textContent = "—";
  totalEl.textContent = money(subtotal);

  checkoutBtn.disabled = count === 0;
  checkoutBtn.style.opacity = count === 0 ? .6 : 1;
}

function clearCart() {
  cart = {};
  renderCart();
  showToast("Panier vidé");
}

function applyPromo() {
  const code = (promoInput.value || "").trim().toUpperCase();
  promoCode = code;

  promoMsg.classList.remove("good", "bad");
  if (!code) {
    promoMsg.textContent = "";
    return;
  }

  promoMsg.classList.add("good");
  promoMsg.textContent = `Code saisi: ${code} (validation serveur)`;
}

function setPayMethod(m) {
  payMethod = m;
  payMethods.forEach(b => b.classList.toggle("active", b.dataset.m === m));
}

function closeUI() {
  nuiFetch("close");
}

function checkout() {
  const cartArr = Object.entries(cart).map(([id, qty]) => ({ id, qty }));
  const subtotal = calcSubtotal();

  if (!SESSION_TOKEN) {
    showToast("Session non prête.");
    return;
  }

  if (subtotal > balance) {
    showToast("Solde insuffisant.");
    return;
  }

  const nonce = makeNonce();

  // IMPORTANT: on n’envoie PAS total/subtotal/discount (serveur calcule tout)
  nuiFetch("checkout", {
    token: SESSION_TOKEN,
    nonce,
    cart: cartArr,
    promoCode,
    payMethod
  });

  showToast("Paiement en cours…");
}

window.addEventListener("message", (event) => {
  const data = event.data || {};

  if (data.type === "setVisible") {
    if (data.visible) app.classList.remove("hidden");
    else app.classList.add("hidden");

    const payload = data.payload || {};
    if (payload.serverName) serverNameEl.textContent = payload.serverName;
    if (payload.currency) {
      currency = payload.currency;
      currencyEl.textContent = currency;
      featuredCurrency.textContent = currency;
    }
    if (typeof payload.balance === "number") {
      balance = payload.balance;
      balanceEl.textContent = payload.balance;
    }
  }

  if (data.type === "updateBalance") {
    balance = Number(data.balance) || 0;
    balanceEl.textContent = balance;
  }

  if (data.type === "setCatalog") {
    const payload = data.payload || {};
    PACKS = Array.isArray(payload.packs) ? payload.packs : [];

    if (payload.currency) {
      currency = payload.currency;
      currencyEl.textContent = currency;
      featuredCurrency.textContent = currency;
    }
    if (payload.serverName) serverNameEl.textContent = payload.serverName;
    if (payload.token) SESSION_TOKEN = payload.token;

    const featured = PACKS.find(p => p.id === "vip_diamond") || PACKS[0];
    if (featured) {
      featuredTitle.textContent = featured.label;
      featuredSub.textContent = featured.description;
      featuredPrice.textContent = String(featured.price);
      buyFeatured.onclick = (ev) => {
        add(featured.id, ev.shiftKey ? 5 : 1);
        showToast(`${featured.label} ajouté`);
      };
    }

    renderCats();
    renderGrid();
    renderCart();
  }

  if (data.type === "checkoutResult") {
    const r = data.result || {};
    if (r.ok) {
      showToast(r.message || "Achat validé ✅");
      clearCart();
      promoMsg.textContent = "";
      promoInput.value = "";
      promoCode = "";
    } else {
      showToast(r.message || "Achat refusé ❌");
    }
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeUI();
});

closeBtn.onclick = closeUI;
clearBtn.onclick = clearCart;
applyPromoBtn.onclick = applyPromo;
checkoutBtn.onclick = checkout;

search.addEventListener("input", renderGrid);
payMethods.forEach(b => b.onclick = () => setPayMethod(b.dataset.m));

goPacks.onclick = () => packsAnchor.scrollIntoView({ behavior: "smooth", block: "start" });
goFAQ.onclick = () => faqAnchor.scrollIntoView({ behavior: "smooth", block: "start" });

setPayMethod("coins");
renderCart();
