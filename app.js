/* =========================================================
   Mon Frigo — logique de l'application
   Données locales (localStorage) + synchro optionnelle entre
   plusieurs téléphones via un dépôt GitHub privé (data.json).
   ========================================================= */
(() => {
  "use strict";

  /* ---------------- Constantes ---------------- */
  const STORE_KEY = "monfrigo.v1";
  const SYNC_KEY = "monfrigo.sync";
  const SYNC_FILE = "data.json";
  const DEFAULT_REPO = "Raf2404/my-frigo-database";
  const POLL_MS = 15000;
  const SOON_DAYS = 3;
  const COLLS = ["items", "recipes", "shopping", "expenses", "events"];
  const PEOPLE = { raphael: "Raphaël", lea: "Léa" };

  const ZONES = {
    freezer: { label: "Congélateur", short: "Congélo", ico: "❄️", cls: "comp-freezer" },
    shelf:   { label: "Étagères", short: "Étagères", ico: "🧊", cls: "" },
    veg:     { label: "Bac à légumes", short: "Légumes", ico: "🥬", cls: "comp-veg" },
  };

  const CATEGORIES = [
    ["fruits", "🍎 Fruits"], ["legumes", "🥕 Légumes"], ["viande", "🥩 Viandes & poissons"],
    ["laitier", "🧀 Produits laitiers"], ["boisson", "🥤 Boissons"], ["plat", "🍱 Plats & restes"],
    ["sauce", "🫙 Sauces & condiments"], ["autre", "📦 Autre"],
  ];
  // Durée de conservation (jours) une fois ouvert, par catégorie
  const OPEN_BY_CAT = { fruits: 3, legumes: 3, viande: 2, laitier: 5, boisson: 5, plat: 3, sauce: 30, autre: 4 };
  // … et par nom (prioritaire)
  const OPEN_HINTS = [
    ["lait", 5], ["creme", 4], ["jus", 5], ["jambon", 4], ["lardon", 4], ["bacon", 4], ["yaourt", 2], ["fromage rape", 5],
    ["fromage", 10], ["mozza", 3], ["ricotta", 3], ["beurre", 30], ["ketchup", 60], ["mayonnaise", 60], ["mayo", 60],
    ["moutarde", 60], ["confiture", 30], ["pesto", 7], ["houmous", 4], ["compote", 3], ["soupe", 3], ["salade", 2],
    ["epinard", 2], ["champignon", 3], ["poulet", 2], ["viande", 2], ["steak", 1], ["hache", 1], ["poisson", 1],
    ["saumon", 2], ["thon", 2], ["tofu", 4], ["coca", 4], ["soda", 4], ["vin", 4], ["sauce", 30], ["olive", 14],
  ];

  const EMOJIS = ("🍎🍐🍊🍋🍌🍉🍇🍓🫐🍒🍑🥭🍍🥥🥝🍅🥑🍆🥔🥕🌽🌶️🫑🥒🥬🥦🧄🧅🍄🥜🫘🌰" +
    "🍞🥐🥖🫓🥨🥯🥞🧇🧀🍖🍗🥩🥓🍔🍟🍕🌭🥪🌮🌯🫔🥙🧆🥚🍳🥘🍲🫕🥣🥗🍿🧈🧂🥫" +
    "🍱🍘🍙🍚🍛🍜🍝🍠🍢🍣🍤🍥🥮🍡🥟🥠🦀🦞🦐🦑🦪🐟🍦🍧🍨🍩🍪🎂🍰🧁🥧🍫🍬🍮🍯" +
    "🍼🥛☕🫖🍵🧃🥤🧋🍶🍺🍷🥂🧊🫙🥡🍽️").match(/\p{Extended_Pictographic}️?/gu);

  const EMOJI_HINTS = [
    ["pomme", "🍎"], ["poire", "🍐"], ["orange", "🍊"], ["citron", "🍋"], ["banane", "🍌"], ["pasteque", "🍉"],
    ["raisin", "🍇"], ["fraise", "🍓"], ["myrtille", "🫐"], ["cerise", "🍒"], ["peche", "🍑"], ["mangue", "🥭"],
    ["ananas", "🍍"], ["kiwi", "🥝"], ["tomate", "🍅"], ["avocat", "🥑"], ["aubergine", "🍆"], ["pomme de terre", "🥔"],
    ["patate", "🥔"], ["carotte", "🥕"], ["mais", "🌽"], ["piment", "🌶️"], ["poivron", "🫑"], ["concombre", "🥒"],
    ["courgette", "🥒"], ["salade", "🥬"], ["epinard", "🥬"], ["brocoli", "🥦"], ["ail", "🧄"], ["oignon", "🧅"],
    ["champignon", "🍄"], ["pain", "🍞"], ["croissant", "🥐"], ["baguette", "🥖"], ["fromage", "🧀"], ["emmental", "🧀"],
    ["comte", "🧀"], ["mozza", "🧀"], ["poulet", "🍗"], ["dinde", "🍗"], ["boeuf", "🥩"], ["steak", "🥩"], ["viande", "🥩"],
    ["lardon", "🥓"], ["bacon", "🥓"], ["jambon", "🥓"], ["saucisse", "🌭"], ["pizza", "🍕"], ["oeuf", "🥚"],
    ["riz", "🍚"], ["pate", "🍝"], ["spaghetti", "🍝"], ["nouille", "🍜"], ["sushi", "🍣"], ["crevette", "🍤"],
    ["poisson", "🐟"], ["saumon", "🐟"], ["thon", "🐟"], ["glace", "🍨"], ["gateau", "🍰"], ["chocolat", "🍫"],
    ["miel", "🍯"], ["lait", "🥛"], ["creme", "🥛"], ["yaourt", "🥣"], ["yogourt", "🥣"], ["beurre", "🧈"],
    ["jus", "🧃"], ["soda", "🥤"], ["coca", "🥤"], ["biere", "🍺"], ["vin", "🍷"], ["eau", "💧"], ["sauce", "🫙"],
    ["confiture", "🫙"], ["soupe", "🍲"], ["reste", "🥡"], ["quiche", "🥧"], ["tarte", "🥧"],
  ];

  const PASTELS = ["#FFE3EB", "#E7DEFF", "#D9F6EA", "#FFF1C7", "#FFE2D1", "#DDF0FF"];

  /* ---------------- Utilitaires ---------------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/œ/g, "oe").replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean)
    .map(w => (w.length > 3 ? w.replace(/(s|x)$/, "") : w)).join(" ");
  const pastelFor = str => PASTELS[[...String(str)].reduce((a, c) => a + c.charCodeAt(0), 0) % PASTELS.length];
  const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;
  const euro = n => (Math.round(n * 100) / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

  const todayISO = () => toISO(new Date());
  function toISO(d) { const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); }
  function addDays(n) { const d = new Date(); d.setDate(d.getDate() + n); return toISO(d); }
  function daysLeft(iso) {
    if (!iso) return null;
    const [y, m, d] = iso.split("-").map(Number);
    const t = new Date(); t.setHours(0, 0, 0, 0);
    return Math.round((new Date(y, m - 1, d) - t) / 86400000);
  }
  function status(item) {
    const d = daysLeft(item.expiry);
    if (d === null) return "none";
    if (d < 0) return "expired";
    if (d === 0) return "today";
    if (d <= SOON_DAYS) return "soon";
    return "fresh";
  }
  // Code couleur du frigo : vert / orange / rouge foncé
  function level(item) {
    const d = daysLeft(item.expiry);
    if (d === null) return "none";
    if (d <= 1) return "urgent";
    if (d <= SOON_DAYS) return "soon";
    return "fresh";
  }
  function daysLabel(item, short = false) {
    const d = daysLeft(item.expiry);
    if (d === null) return short ? "∞" : "Sans date";
    if (d < -1) return short ? `-${-d}j` : `Périmé (${-d} j)`;
    if (d === -1) return short ? "-1j" : "Périmé hier";
    if (d === 0) return short ? "Auj." : "Aujourd'hui";
    if (d === 1) return "Demain";
    if (d < 31) return short ? `${d}j` : `${d} jours`;
    return short ? `${Math.round(d / 30)}m` : `${Math.round(d / 30)} mois`;
  }
  const fmtDate = iso => iso ? new Date(iso + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "—";
  const fmtShort = iso => iso ? new Date(iso + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) : "—";
  const byExpiry = (a, b) => (a.expiry || "9999") < (b.expiry || "9999") ? -1 : (a.expiry || "9999") > (b.expiry || "9999") ? 1 : 0;

  function visual(obj) {
    if (obj.photo) return `<img src="${obj.photo}" alt="" loading="lazy">`;
    return esc(obj.emoji || "🍽️");
  }

  /* =========================================================
     DONNÉES (+ horodatage automatique pour la synchro)
     ========================================================= */
  function blank() { return { items: [], recipes: [], shopping: [], expenses: [], events: [], deleted: {} }; }
  function normalize(s) {
    const out = blank();
    if (!s || typeof s !== "object") return out;
    COLLS.forEach(c => { if (Array.isArray(s[c])) out[c] = s[c].filter(r => r && r.id); });
    if (s.deleted && typeof s.deleted === "object") out.deleted = { ...s.deleted };
    // migration de l'ancien compteur anti-gaspi
    if (s.stats && (s.stats.consumed || s.stats.thrown) && !out.events.length) {
      for (let k = 0; k < (s.stats.consumed || 0); k++) out.events.push({ id: uid(), kind: "consumed", at: Date.now() });
      for (let k = 0; k < (s.stats.thrown || 0); k++) out.events.push({ id: uid(), kind: "thrown", at: Date.now() });
    }
    return out;
  }
  function loadLocal() { try { return normalize(JSON.parse(localStorage.getItem(STORE_KEY))); } catch { return blank(); } }

  let state = loadLocal();
  let snap = new Map();
  const recKey = (c, r) => c + ":" + r.id;
  const bodyOf = r => JSON.stringify(r, (k, v) => (k === "updatedAt" ? undefined : v));
  function rebuildSnap() { snap = new Map(); COLLS.forEach(c => state[c].forEach(r => snap.set(recKey(c, r), bodyOf(r)))); }
  // Compare à l'état précédent : date les modifs, note les suppressions
  function stamp() {
    const now = Date.now(); const seen = new Set();
    COLLS.forEach(c => state[c].forEach(r => {
      const k = recKey(c, r); seen.add(k);
      if (snap.get(k) !== bodyOf(r) || !r.updatedAt) r.updatedAt = now;
    }));
    snap.forEach((_, k) => { if (!seen.has(k)) state.deleted[k.split(":").slice(1).join(":")] = now; });
    rebuildSnap();
  }
  function persist() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
    catch { toast("😬 Stockage plein : retire quelques photos"); }
  }
  function save() { stamp(); persist(); scheduleSync(1200); }
  rebuildSnap(); stamp(); persist();

  // Fusion de deux états (le plus récent gagne, les suppressions aussi)
  function merge(a, b) {
    const out = blank();
    const del = { ...a.deleted };
    Object.entries(b.deleted || {}).forEach(([id, t]) => { if (!del[id] || t > del[id]) del[id] = t; });
    const limit = Date.now() - 120 * 86400000;
    Object.keys(del).forEach(id => { if (del[id] < limit) delete del[id]; });
    out.deleted = del;
    COLLS.forEach(c => {
      const m = new Map();
      (a[c] || []).forEach(r => m.set(r.id, r));
      (b[c] || []).forEach(r => { const x = m.get(r.id); if (!x || (r.updatedAt || 0) > (x.updatedAt || 0)) m.set(r.id, r); });
      out[c] = [...m.values()].filter(r => !(del[r.id] >= (r.updatedAt || 0)));
    });
    return out;
  }
  function canon(s) {
    const byId = (x, y) => (x.id < y.id ? -1 : 1);
    return JSON.stringify([COLLS.map(c => [...s[c]].sort(byId)), Object.entries(s.deleted).sort()]);
  }

  const itemById = id => state.items.find(i => i.id === id);
  const recipeById = id => state.recipes.find(r => r.id === id);

  function logEvent(kind) { state.events.push({ id: uid(), kind, at: Date.now() }); }
  const countEvents = kind => state.events.filter(e => e.kind === kind).length;

  /* ---------------- Ingrédients ↔ frigo ---------------- */
  function itemMatches(item, ingredient) {
    const a = norm(item.name), b = norm(ingredient);
    if (!a || !b) return false;
    return (" " + b + " ").includes(" " + a + " ") || (" " + a + " ").includes(" " + b + " ");
  }
  function recipeAnalysis(r) {
    const usable = state.items.filter(i => status(i) !== "expired");
    const linked = state.items.filter(i => (i.recipeIds || []).includes(r.id));
    const ings = (r.ingredients || []).map(line => {
      const match = linked.find(i => status(i) !== "expired" && itemMatches(i, line)) || usable.find(i => itemMatches(i, line));
      return { line, item: match || null };
    });
    const have = ings.filter(x => x.item).length;
    const total = ings.length;
    const used = new Map();
    ings.forEach(x => x.item && used.set(x.item.id, x.item));
    linked.forEach(i => status(i) !== "expired" && used.set(i.id, i));
    const usedItems = [...used.values()];
    const urgent = usedItems.filter(i => ["soon", "today"].includes(status(i)));
    return { ings, have, total, ready: total > 0 && have === total, pct: total ? Math.round(have / total * 100) : (linked.length ? 100 : 0), linked, urgent, usedItems };
  }
  function urgencyWeight(i) {
    const d = daysLeft(i.expiry);
    if (d === null || d < 0) return 0;
    return d === 0 ? 10 : d === 1 ? 8 : d === 2 ? 6 : d === 3 ? 4 : d <= 7 ? 2 : .3;
  }
  // Recette conseil du jour : celle qui sauve le plus d'aliments urgents
  function recipeOfTheDay() {
    if (!state.recipes.length) return null;
    const seed = todayISO();
    const tie = id => [...(seed + id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) / 1000;
    const scored = state.recipes.map(r => {
      const a = recipeAnalysis(r);
      const save_ = a.usedItems.reduce((s, i) => s + urgencyWeight(i) * ((i.recipeIds || []).includes(r.id) ? 1.5 : 1), 0);
      return { r, a, save: save_, score: save_ + a.pct / 25 + (a.ready ? 3 : 0) + (r.fav ? 1 : 0) + tie(r.id) };
    }).sort((x, y) => y.score - x.score);
    return scored[0];
  }

  /* ---------------- Navigation ---------------- */
  let current = "home";
  const filters = { fridge: "all", recipes: "all" };
  let shopTab = "list";

  function go(view) {
    current = view;
    $$(".view").forEach(v => v.classList.toggle("active", v.dataset.view === view));
    $$(".tab").forEach(t => t.classList.toggle("active", t.dataset.go === view));
    $("#fab").classList.toggle("hidden", view === "shop");
    window.scrollTo(0, 0);
    render();
  }
  $$(".tab").forEach(t => t.addEventListener("click", () => go(t.dataset.go)));
  $("#fab").addEventListener("click", () => current === "recipes" ? openRecipeForm() : openItemForm());

  function render() {
    renderBadges();
    if (current === "home") renderHome();
    if (current === "fridge") renderFridge();
    if (current === "recipes") renderRecipes();
    if (current === "shop") renderShop();
  }
  function renderBadges() {
    const todo = state.shopping.filter(s => !s.done).length;
    const b = $("#shop-badge");
    b.textContent = todo; b.classList.toggle("on", todo > 0);
    $("#fridge-count").textContent = state.items.length;
    $("#recipe-count").textContent = state.recipes.length;
    $("#shop-count").textContent = shopTab === "list" ? todo : state.expenses.filter(e => e.type !== "settle").length;
  }

  /* =========================================================
     DASHBOARD
     ========================================================= */
  function renderHome() {
    const h = new Date().getHours();
    const me = syncCfg.me ? " " + PEOPLE[syncCfg.me] : "";
    $("#greeting").textContent = (h < 5 ? "Bonne nuit" : h < 12 ? "Bonjour" : h < 18 ? "Coucou" : "Bonsoir") + me + (h < 18 && h >= 5 ? " ☀️" : " 🌙");
    $("#today-date").textContent = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

    const items = state.items;
    const counts = { fresh: 0, soon: 0, urgent: 0, none: 0 };
    let units = 0;
    items.forEach(i => { counts[level(i)]++; units += Number(i.qty) || 1; });
    const expired = items.filter(i => status(i) === "expired").length;
    const opened = items.filter(i => i.openedAt).length;
    const total = items.length;
    const pct = n => total ? (n / total * 100) : 0;

    if (!total && !state.recipes.length) {
      $("#home-content").innerHTML = `
        <div class="card hero">
          <div class="hero-num">0</div>
          <div class="hero-label">aliment dans ton frigo</div>
          <div class="hero-sub">Ajoute ton premier aliment pour commencer ✨</div>
          <div class="hero-fridge">🧊</div>
        </div>
        <div class="card empty" style="--i:1;margin-top:14px">
          <span class="e-ico">🥕</span>
          Ton frigo est tout vide !<br>Ajoute des aliments, découvre l'app avec des exemples, ou connecte la synchro pour retrouver vos données.
          <div class="btn-row">
            <button class="btn btn-primary" data-act="add-item">Ajouter</button>
            <button class="btn btn-lav" data-act="demo">Exemples</button>
            <button class="btn btn-mint" style="grid-column:1/-1" data-act="sync">☁️ Synchroniser avec l'autre téléphone</button>
          </div>
        </div>`;
      return;
    }

    const msg = counts.urgent ? `🔴 ${plural(counts.urgent, "aliment", "aliments")} à manger vite`
      : counts.soon ? `🟠 ${plural(counts.soon, "aliment", "aliments")} à prévoir bientôt`
      : total ? "🟢 Tout est bien frais, bravo !" : "Ajoute des aliments à ton frigo ✨";

    const priority = items.filter(i => i.expiry && ["urgent", "soon"].includes(level(i))).sort(byExpiry).slice(0, 6);
    const upcoming = priority.length ? priority : items.filter(i => i.expiry).sort(byExpiry).slice(0, 3);

    const rod = recipeOfTheDay();
    const others = state.recipes.filter(r => !rod || r.id !== rod.r.id).map(r => ({ r, a: recipeAnalysis(r) }))
      .map(x => ({ ...x, score: x.a.urgent.length * 100 + x.a.pct + (x.r.fav ? 5 : 0) }))
      .filter(x => x.a.pct > 0 || x.r.fav).sort((a, b) => b.score - a.score).slice(0, 6);

    const consumed = countEvents("consumed"), thrown = countEvents("thrown");
    const gaspi = consumed + thrown ? Math.round(consumed / (consumed + thrown) * 100) : 100;
    const shopTodo = state.shopping.filter(s => !s.done).length;
    const ready = state.recipes.filter(r => recipeAnalysis(r).ready).length;
    const month = todayISO().slice(0, 7);
    const monthSpent = state.expenses.filter(e => e.type !== "settle" && (e.date || "").startsWith(month)).reduce((s, e) => s + e.amount, 0);

    $("#home-content").innerHTML = `
      <div class="card hero">
        <div class="hero-num" data-count="${total}">0</div>
        <div class="hero-label">${total > 1 ? "aliments" : "aliment"} dans ton frigo</div>
        <div class="hero-sub">${msg}${units > total ? ` · ${units} unités` : ""}${opened ? ` · ${opened} ouvert${opened > 1 ? "s" : ""}` : ""}</div>
        <div class="hero-fridge">${counts.urgent ? "😵" : counts.soon ? "😬" : "😋"}</div>
        <div class="fresh-bar">
          <i style="width:${pct(counts.fresh + counts.none)}%;background:var(--g-fresh)"></i>
          <i style="width:${pct(counts.soon)}%;background:var(--g-soon)"></i>
          <i style="width:${pct(counts.urgent)}%;background:var(--g-urgent)"></i>
        </div>
      </div>

      <div class="stats">
        <div class="stat fresh" style="--i:1" data-goto-filter="fresh"><b>${counts.fresh + counts.none}</b><span>🟢 Frais</span></div>
        <div class="stat soon" style="--i:2" data-goto-filter="soon"><b>${counts.soon}</b><span>🟠 Bientôt</span></div>
        <div class="stat urgent" style="--i:3" data-goto-filter="urgent"><b>${counts.urgent}</b><span>🔴 Urgent</span></div>
      </div>
      ${expired ? `<p class="hint" style="margin:10px 4px 0">⚠️ Dont ${plural(expired, "aliment déjà périmé", "aliments déjà périmés")} à vérifier.</p>` : ""}

      ${rod ? rodCard(rod) : ""}

      <div class="section-title"><h2>🔥 À manger en priorité</h2><a href="#" data-goto="fridge">Voir tout</a></div>
      <div class="list">
        ${upcoming.length ? upcoming.map((i, n) => itemRow(i, n)).join("") :
          `<div class="card empty"><span class="e-ico">✨</span>Rien d'urgent, ton frigo est au top !</div>`}
      </div>

      ${others.length ? `
      <div class="section-title"><h2>👩‍🍳 Autres idées</h2><a href="#" data-goto="recipes">Mes recettes</a></div>
      <div class="hscroll">${others.map((x, n) => recipeCard(x.r, x.a, n)).join("")}</div>` : ""}

      <div class="section-title"><h2>📊 En un coup d'œil</h2></div>
      <div class="tiles">
        <div class="tile" style="background:var(--sky);--i:0" data-goto="recipes"><div class="t-ico">✅</div><b>${ready}</b><span>${ready > 1 ? "recettes faisables" : "recette faisable"}</span></div>
        <div class="tile" style="background:var(--peach);--i:1" data-goto="shop"><div class="t-ico">🛒</div><b>${shopTodo}</b><span>à acheter</span></div>
        <div class="tile" style="background:var(--lav);--i:2" data-goto="recipes"><div class="t-ico">📖</div><b>${state.recipes.length}</b><span>recettes</span></div>
        <div class="tile" style="background:var(--lemon);--i:3" data-goto-money><div class="t-ico">💶</div><b style="font-size:1.25rem">${euro(monthSpent)}</b><span>courses ce mois</span></div>
      </div>

      <div class="section-title"><h2>♻️ Score anti-gaspi</h2></div>
      <div class="card gaspi" style="--i:2">
        <div class="ring" style="--p:${gaspi}"><b>${gaspi}%</b></div>
        <div>
          <b>${gaspi >= 90 ? "Champions anti-gaspi 🏆" : gaspi >= 70 ? "Très bien, continuez 💪" : "On peut faire mieux 🌱"}</b>
          <p>${plural(consumed, "aliment consommé", "aliments consommés")} · ${plural(thrown, "jeté", "jetés")}</p>
        </div>
      </div>`;
    countUp($("[data-count]"));
  }

  function rodCard({ r, a, save: sv }) {
    const saved = a.usedItems.filter(i => urgencyWeight(i) >= 2).sort(byExpiry).slice(0, 4);
    const why = saved.length ? `Pour sauver : ${saved.map(i => `<b>${esc(i.name)}</b> <span class="mini-lvl lvl-${level(i)}"></span>`).join(", ")}`
      : a.ready ? "Tu as tous les ingrédients 🎉" : r.fav ? "Une de vos favorites 💖" : "Une idée pour aujourd'hui ✨";
    return `
      <div class="section-title"><h2>🌟 Recette conseil du jour</h2></div>
      <div class="card rod" data-recipe="${r.id}" style="--i:4">
        <div class="rod-cover" style="background:${pastelFor(r.name)}">${visual(r)}</div>
        <div class="rod-body">
          <div class="rod-title">${esc(r.name)}</div>
          <div class="rod-why">${why}</div>
          <div class="rod-meta">${a.total ? `${a.have}/${a.total} ingrédients` : ""}${r.time ? ` · ⏱️ ${esc(r.time)}` : ""}${sv >= 8 ? ` · <span class="tag-hot">Priorité</span>` : ""}</div>
          <div class="progress"><i style="width:${a.pct}%"></i></div>
        </div>
      </div>`;
  }

  function countUp(el) {
    if (!el) return;
    const target = Number(el.dataset.count); const t0 = performance.now(); const dur = 700;
    const step = t => { const p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  function itemRow(i, n = 0) {
    const s = status(i);
    return `<div class="row" style="--i:${n}" data-item="${i.id}">
      <div class="thumb lvl-${level(i)}">${visual(i)}</div>
      <div class="row-main"><div class="row-title">${esc(i.name)}${i.openedAt ? ` <span class="opened-tag">ouvert</span>` : ""}</div>
      <div class="row-sub">${ZONES[i.zone]?.ico || "🧊"} ${i.expiry ? fmtDate(i.expiry) : "Sans date"}${i.qty > 1 ? ` · x${i.qty}` : ""}</div></div>
      <span class="badge ${s}">${daysLabel(i)}</span></div>`;
  }

  function recipeCard(r, a = recipeAnalysis(r), n = 0) {
    return `<div class="recipe-card" style="--i:${n}" data-recipe="${r.id}">
      <div class="rc-cover" style="background:${pastelFor(r.name)}">${visual(r)}${r.fav ? `<span class="rc-fav">💖</span>` : ""}</div>
      <div class="rc-body">
        <div class="rc-title">${esc(r.name)}</div>
        <div class="rc-meta">${a.ready ? "✅ Faisable" : a.total ? `${a.have}/${a.total} ingrédients` : "Pas d'ingrédients"}${a.urgent.length ? " · ⏳" : ""}${r.time ? ` · ${esc(r.time)}` : ""}</div>
        <div class="progress"><i style="width:${a.pct}%"></i></div>
      </div></div>`;
  }

  /* =========================================================
     FRIGO
     ========================================================= */
  $("#fridge-search").addEventListener("input", renderFridge);
  $("#fridge-filters").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    filters.fridge = b.dataset.filter; syncChips("#fridge-filters", filters.fridge); renderFridge();
  });
  function syncChips(sel, val) { $$(sel + " .chip").forEach(c => c.classList.toggle("active", c.dataset.filter === val)); }

  function renderFridge() {
    const q = norm($("#fridge-search").value);
    const f = filters.fridge;
    const list = state.items.filter(i => {
      const s = status(i), l = level(i);
      if (f === "soon" && l !== "soon") return false;
      if (f === "urgent" && l !== "urgent") return false;
      if (f === "expired" && s !== "expired") return false;
      if (f === "fresh" && !["fresh", "none"].includes(l)) return false;
      if (f === "opened" && !i.openedAt) return false;
      if (q && !norm(i.name).includes(q)) return false;
      return true;
    }).sort(byExpiry);

    const legend = `<div class="legend"><span><i class="lvl-fresh"></i>Frais</span><span><i class="lvl-soon"></i>Bientôt</span><span><i class="lvl-urgent"></i>À manger vite</span><span>📂 Ouvert</span></div>`;
    if (!state.items.length) {
      $("#fridge-content").innerHTML = `<div class="fridge">${["freezer", "shelf", "veg"].map(z => compartment(z, [])).join("")}</div>
        <div class="card empty" style="margin-top:22px"><span class="e-ico">🧺</span>Appuie sur <b>＋</b> pour ranger ton premier aliment.</div>`;
      return;
    }
    $("#fridge-content").innerHTML = legend + `<div class="fridge">${["freezer", "shelf", "veg"]
      .map(z => compartment(z, list.filter(i => (i.zone || "shelf") === z))).join("")}</div>`;
  }

  function compartment(zone, items) {
    const Z = ZONES[zone];
    const shelves = [];
    for (let k = 0; k < Math.max(items.length, 1); k += 3) shelves.push(items.slice(k, k + 3));
    if (zone === "shelf" && shelves.length < 2) shelves.push([]);
    let n = 0;
    return `<div class="compartment ${Z.cls}">
      <div class="comp-head"><h3>${Z.ico} ${Z.label}</h3><small>${items.length}</small></div>
      ${shelves.map(sh => `<div class="shelf">${sh.length ? sh.map(i => foodTile(i, n++)).join("")
        : `<div class="shelf-empty">${items.length ? "" : "Vide pour l'instant"}</div>`}</div>`).join("")}
    </div>`;
  }

  function foodTile(i, n) {
    const l = level(i), s = status(i);
    return `<div class="food lvl-${l} ${s === "expired" ? "is-expired" : ""}" style="--i:${n}" data-item="${i.id}">
      ${(i.recipeIds || []).length ? `<span class="f-link">📖</span>` : ""}
      ${i.qty > 1 ? `<span class="f-qty">x${i.qty}</span>` : ""}
      <div class="f-ico">${visual(i)}${i.openedAt ? `<span class="f-open">📂</span>` : ""}</div>
      <div class="f-name">${esc(i.name)}</div>
      <span class="f-days">${s === "expired" ? "Périmé" : daysLabel(i, true)}</span>
    </div>`;
  }

  /* =========================================================
     RECETTES
     ========================================================= */
  $("#recipe-search").addEventListener("input", renderRecipes);
  $("#recipe-filters").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    filters.recipes = b.dataset.filter; syncChips("#recipe-filters", filters.recipes); renderRecipes();
  });

  function renderRecipes() {
    const q = norm($("#recipe-search").value);
    const list = state.recipes.map(r => ({ r, a: recipeAnalysis(r) })).filter(({ r, a }) => {
      if (filters.recipes === "ready" && !a.ready) return false;
      if (filters.recipes === "fav" && !r.fav) return false;
      if (q && !norm(r.name + " " + (r.ingredients || []).join(" ")).includes(q)) return false;
      return true;
    }).sort((x, y) => (!!y.r.fav - !!x.r.fav) || (y.a.pct - x.a.pct) || ((y.r.createdAt || 0) - (x.r.createdAt || 0)));

    if (!state.recipes.length) {
      $("#recipes-content").innerHTML = `<div class="card empty"><span class="e-ico">📖</span>Ton carnet est vide.<br>Appuie sur <b>＋</b> pour enregistrer ta première recette.</div>`;
      return;
    }
    $("#recipes-content").innerHTML = list.length
      ? `<div class="recipe-grid">${list.map((x, n) => recipeCard(x.r, x.a, n)).join("")}</div>`
      : `<div class="card empty"><span class="e-ico">🔍</span>Aucune recette ne correspond.</div>`;
  }

  /* =========================================================
     COURSES + DÉPENSES
     ========================================================= */
  $("#shop-tabs").addEventListener("click", e => {
    const b = e.target.closest("[data-st]"); if (!b) return;
    setShopTab(b.dataset.st);
  });
  function setShopTab(t) {
    shopTab = t;
    $$("#shop-tabs button").forEach(x => x.classList.toggle("on", x.dataset.st === t));
    $("#shop-form").style.display = t === "list" ? "" : "none";
    $("#shop-eyebrow").textContent = t === "list" ? "À acheter" : "Léa & Raphaël";
    renderShop(); renderBadges();
  }
  $("#shop-form").addEventListener("submit", e => {
    e.preventDefault();
    const v = $("#shop-input").value.trim(); if (!v) return;
    addToShopping(v); save(); $("#shop-input").value = ""; renderShop(); renderBadges();
  });
  function addToShopping(name) {
    if (state.shopping.some(s => !s.done && norm(s.name) === norm(name))) return false;
    state.shopping.unshift({ id: uid(), name, done: false, at: Date.now() }); return true;
  }
  function renderShop() {
    if (shopTab === "money") return renderMoney();
    const todo = state.shopping.filter(s => !s.done), done = state.shopping.filter(s => s.done);
    if (!state.shopping.length) {
      $("#shop-content").innerHTML = `<div class="card empty"><span class="e-ico">🛒</span>Ta liste est vide.<br>Ajoute des articles ou les ingrédients manquants d'une recette.</div>`;
      return;
    }
    const row = (s, n) => `<div class="row shop-item ${s.done ? "done" : ""}" style="--i:${n}" data-shop="${s.id}">
      <span class="check">${s.done ? "✓" : ""}</span>
      <div class="row-main"><div class="row-title">${esc(s.name)}</div></div>
      ${s.done ? `<button class="mini-btn" data-shop-fridge="${s.id}">→ Frigo</button>` : ""}
      <button class="mini-btn" data-shop-del="${s.id}" aria-label="Supprimer">✕</button></div>`;
    $("#shop-content").innerHTML = `
      <div class="list">${todo.map(row).join("")}</div>
      ${done.length ? `<div class="section-title"><h2>Dans le panier (${done.length})</h2><button class="link-btn" data-act="clear-done">Vider</button></div>
      <p class="hint" style="margin:-6px 2px 10px">Appuie sur « → Frigo » pour ranger un article acheté.</p>
      <div class="list">${done.map(row).join("")}</div>` : ""}
      <button class="money-link" data-act="money">💶 Ajouter le prix des courses</button>`;
  }

  // Solde : positif = Léa doit à Raphaël, négatif = Raphaël doit à Léa
  function balance() {
    let b = 0;
    state.expenses.forEach(e => {
      if (e.type === "settle") b += e.payer === "lea" ? -e.amount : e.amount;
      else b += (e.payer === "raphael" ? 1 : -1) * e.amount / 2;
    });
    return Math.round(b * 100) / 100;
  }

  function renderMoney() {
    const b = balance();
    const me = syncCfg.me || "raphael";
    const month = todayISO().slice(0, 7);
    const shops = state.expenses.filter(e => e.type !== "settle");
    const monthTotal = shops.filter(e => (e.date || "").startsWith(month)).reduce((s, e) => s + e.amount, 0);
    const monthBy = p => shops.filter(e => (e.date || "").startsWith(month) && e.payer === p).reduce((s, e) => s + e.amount, 0);
    const sorted = [...state.expenses].sort((x, y) => (y.date || "").localeCompare(x.date || "") || (y.at || 0) - (x.at || 0));
    const groups = {};
    sorted.forEach(e => { const k = (e.date || "").slice(0, 7); (groups[k] = groups[k] || []).push(e); });
    const monthName = k => new Date(k + "-15T12:00").toLocaleDateString("fr-FR", { month: "long", year: "numeric" });

    $("#shop-content").innerHTML = `
      <div class="card balance ${b === 0 ? "even" : ""}" style="--i:0">
        <div class="bal-ico">${b === 0 ? "🤝" : "💸"}</div>
        <div class="bal-main">
          ${b === 0 ? `<b>Vous êtes quittes !</b><span>Rien à se rembourser</span>`
            : `<b>${b > 0 ? "Léa" : "Raphaël"} doit ${euro(Math.abs(b))}</b><span>à ${b > 0 ? "Raphaël" : "Léa"}</span>`}
        </div>
        ${b !== 0 ? `<button class="mini-btn" data-act="settle">On est quittes</button>` : ""}
      </div>

      <form class="card money-form" id="money-form" style="--i:1" autocomplete="off">
        <span class="label">Prix des courses</span>
        <div class="amount-row">
          <input id="m-amount" inputmode="decimal" placeholder="0,00" required>
          <span class="cur">€</span>
        </div>
        <div class="split-preview" id="m-split">Soit 0,00 € chacun</div>
        <span class="label">Payé par</span>
        <div class="seg" id="m-payer">${Object.entries(PEOPLE).map(([k, n]) => `<button type="button" data-p="${k}" class="${k === me ? "on" : ""}">${k === "lea" ? "👩" : "👨"} ${n}</button>`).join("")}</div>
        <div class="field-row" style="margin-top:10px">
          <div class="field" style="margin:0"><input id="m-note" placeholder="Magasin / note" maxlength="40"></div>
          <div class="field" style="margin:0"><input id="m-date" type="date" value="${todayISO()}"></div>
        </div>
        <button class="btn btn-primary btn-block" style="margin-top:12px" type="submit">Ajouter les courses</button>
      </form>

      <div class="tiles" style="margin-top:12px">
        <div class="tile" style="background:var(--lemon);--i:2;cursor:default"><div class="t-ico">🧾</div><b style="font-size:1.25rem">${euro(monthTotal)}</b><span>ce mois · ${euro(monthTotal / 2)} / pers.</span></div>
        <div class="tile" style="background:var(--lav);--i:3;cursor:default"><div class="t-ico">👩👨</div><b style="font-size:1rem;margin-top:8px">Léa ${euro(monthBy("lea"))}<br>Raphaël ${euro(monthBy("raphael"))}</b><span>payé ce mois</span></div>
      </div>

      ${sorted.length ? Object.entries(groups).map(([k, list]) => `
        <div class="section-title"><h2 style="text-transform:capitalize">${monthName(k)}</h2>
          <small class="muted">${euro(list.filter(e => e.type !== "settle").reduce((s, e) => s + e.amount, 0))}</small></div>
        <div class="list">${list.map((e, n) => `<div class="row" style="--i:${n};cursor:default">
          <div class="thumb" style="background:${e.type === "settle" ? "#DDF7EC" : e.payer === "lea" ? "#FFE3EB" : "#DDF0FF"}">${e.type === "settle" ? "🤝" : "🧾"}</div>
          <div class="row-main"><div class="row-title">${e.type === "settle" ? `Remboursement de ${PEOPLE[e.payer]}` : esc(e.note || "Courses")}</div>
            <div class="row-sub">${fmtShort(e.date)} · ${e.type === "settle" ? `à ${PEOPLE[e.payer === "lea" ? "raphael" : "lea"]}` : `payé par ${PEOPLE[e.payer]} · ${euro(e.amount / 2)} chacun`}</div></div>
          <b class="amount">${euro(e.amount)}</b>
          <button class="mini-btn" data-exp-del="${e.id}" aria-label="Supprimer">✕</button></div>`).join("")}</div>`).join("")
        : `<div class="card empty" style="margin-top:12px"><span class="e-ico">🧾</span>Aucune dépense enregistrée.</div>`}`;

    let payer = me;
    const amt = $("#m-amount");
    const parse = () => Math.round(parseFloat(amt.value.replace(",", ".").replace(/[^\d.]/g, "")) * 100) / 100;
    amt.addEventListener("input", () => { const v = parse(); $("#m-split").textContent = `Soit ${euro(isFinite(v) ? v / 2 : 0)} chacun`; });
    $("#m-payer").addEventListener("click", e => { const b_ = e.target.closest("[data-p]"); if (!b_) return; payer = b_.dataset.p; $$("#m-payer button").forEach(x => x.classList.toggle("on", x === b_)); });
    $("#money-form").addEventListener("submit", e => {
      e.preventDefault();
      const v = parse(); if (!isFinite(v) || v <= 0) { toast("Indique un montant 💶"); return; }
      state.expenses.push({ id: uid(), type: "shop", amount: v, payer, note: $("#m-note").value.trim(), date: $("#m-date").value || todayISO(), at: Date.now() });
      save(); renderMoney(); renderBadges(); toast(`🧾 ${euro(v)} ajoutés · ${euro(v / 2)} chacun`); burst(["💶", "✨"]);
    });
  }

  /* ---------------- Délégation des clics ---------------- */
  document.addEventListener("click", e => {
    const t = e.target;
    if (t.closest("#sheet")) return; // la feuille gère ses propres clics
    const go_ = t.closest("[data-goto]");
    if (go_) { e.preventDefault(); return go(go_.dataset.goto); }
    if (t.closest("[data-goto-money]")) { go("shop"); return setShopTab("money"); }
    const gf = t.closest("[data-goto-filter]");
    if (gf) { filters.fridge = gf.dataset.gotoFilter; syncChips("#fridge-filters", filters.fridge); return go("fridge"); }

    const ed = t.closest("[data-exp-del]");
    if (ed) { if (!confirmInline(ed, "Sûr ?")) return; state.expenses = state.expenses.filter(x => x.id !== ed.dataset.expDel); save(); renderMoney(); renderBadges(); return; }
    const sd = t.closest("[data-shop-del]");
    if (sd) { state.shopping = state.shopping.filter(s => s.id !== sd.dataset.shopDel); save(); renderShop(); renderBadges(); return; }
    const sf = t.closest("[data-shop-fridge]");
    if (sf) { const s = state.shopping.find(x => x.id === sf.dataset.shopFridge); if (s) openItemForm(null, { name: s.name, fromShop: s.id }); return; }
    const sh = t.closest("[data-shop]");
    if (sh) { const s = state.shopping.find(x => x.id === sh.dataset.shop); if (s) { s.done = !s.done; save(); renderShop(); renderBadges(); if (s.done) haptic(); } return; }

    const it = t.closest("[data-item]");
    if (it) return openItemDetail(it.dataset.item);
    const rc = t.closest("[data-recipe]");
    if (rc) return openRecipeDetail(rc.dataset.recipe);

    const act = t.closest("[data-act]");
    if (act) {
      const a = act.dataset.act;
      if (a === "add-item") openItemForm();
      if (a === "demo") loadDemo();
      if (a === "sync") openSyncSheet();
      if (a === "money") setShopTab("money");
      if (a === "clear-done") { state.shopping = state.shopping.filter(s => !s.done); save(); renderShop(); renderBadges(); toast("🧹 Panier vidé"); }
      if (a === "settle") {
        const b = balance(); if (!b) return;
        if (!confirmInline(act, "Confirmer ?")) return;
        state.expenses.push({ id: uid(), type: "settle", amount: Math.abs(b), payer: b > 0 ? "lea" : "raphael", date: todayISO(), at: Date.now() });
        save(); renderMoney(); toast("🤝 Vous êtes quittes !"); burst(["🤝", "💶", "✨"]);
      }
    }
  });

  /* ---------------- Sheet ---------------- */
  const sheet = $("#sheet"), backdrop = $("#sheet-backdrop"), body = $("#sheet-body");
  let sheetOpen = false;
  function openSheet(html) {
    body.innerHTML = html; body.scrollTop = 0; sheetOpen = true;
    sheet.classList.add("open"); backdrop.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeSheet() {
    sheetOpen = false;
    sheet.classList.remove("open"); backdrop.classList.remove("open");
    document.body.style.overflow = "";
    scheduleSync(400);
  }
  backdrop.addEventListener("click", closeSheet);
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeSheet(); });
  let dragY = null;
  sheet.addEventListener("touchstart", e => { if (body.scrollTop <= 0 && !e.target.closest("input,textarea,select")) dragY = e.touches[0].clientY; }, { passive: true });
  sheet.addEventListener("touchmove", e => {
    if (dragY === null) return; const dy = e.touches[0].clientY - dragY;
    if (dy > 0) { sheet.style.transition = "none"; sheet.style.transform = `translate(-50%, ${dy}px)`; }
  }, { passive: true });
  sheet.addEventListener("touchend", e => {
    if (dragY === null) return; const dy = e.changedTouches[0].clientY - dragY; dragY = null;
    sheet.style.transition = ""; sheet.style.transform = "";
    if (dy > 120) closeSheet();
  });
  const head = title => `<div class="sheet-head"><h2>${title}</h2><button class="close-btn" data-close>✕</button></div>`;
  body.addEventListener("click", e => { if (e.target.closest("[data-close]")) closeSheet(); });

  /* ---------- Sélecteur visuel (emoji / photo) ---------- */
  function visualPicker(obj) {
    return `<div class="field">
      <span class="label">Emoji ou photo</span>
      <div class="visual-pick">
        <div class="visual-preview" id="vp">${visual(obj)}</div>
        <div class="visual-actions">
          <button type="button" class="btn btn-soft" id="vp-emoji">😀 Choisir un emoji</button>
          <label class="btn btn-soft" style="text-align:center">📷 Prendre / choisir une photo
            <input type="file" accept="image/*" id="vp-file" hidden></label>
        </div>
      </div>
      <div class="emoji-grid" id="emoji-grid">${EMOJIS.map(e => `<button type="button" data-emo="${e}">${e}</button>`).join("")}</div>
    </div>`;
  }
  function bindVisualPicker(draft, onManual) {
    const vp = $("#vp");
    const refresh = () => { vp.innerHTML = visual(draft); vp.style.animation = "none"; void vp.offsetHeight; vp.style.animation = ""; };
    $("#vp-emoji").addEventListener("click", () => $("#emoji-grid").classList.toggle("open"));
    $("#emoji-grid").addEventListener("click", e => {
      const b = e.target.closest("[data-emo]"); if (!b) return;
      draft.emoji = b.dataset.emo; draft.photo = null; onManual && onManual(); refresh();
      $("#emoji-grid").classList.remove("open");
    });
    $("#vp-file").addEventListener("change", async e => {
      const f = e.target.files[0]; if (!f) return;
      try { draft.photo = await compressImage(f, 280); onManual && onManual(); refresh(); }
      catch { toast("Impossible de lire cette image"); }
    });
  }
  function compressImage(file, max) {
    return new Promise((res, rej) => {
      const img = new Image(); const url = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", .66));
      };
      img.onerror = rej; img.src = url;
    });
  }
  function guessEmoji(name) {
    const n = " " + norm(name) + " ";
    const hit = EMOJI_HINTS.map(([k, e]) => [n.indexOf(" " + norm(k)), k, e]).filter(x => x[0] >= 0)
      .sort((a, b) => (a[0] - b[0]) || (b[1].length - a[1].length))[0];
    return hit ? hit[2] : null;
  }
  function guessOpenLife(name, cat) {
    const n = " " + norm(name) + " ";
    const hit = OPEN_HINTS.map(([k, d]) => [n.indexOf(" " + norm(k)), k, d]).filter(x => x[0] >= 0)
      .sort((a, b) => (a[0] - b[0]) || (b[1].length - a[1].length))[0];
    return hit ? hit[2] : (OPEN_BY_CAT[cat] || 4);
  }

  /* ---------- Formulaire aliment ---------- */
  function openItemForm(id = null, preset = {}) {
    const existing = id ? itemById(id) : null;
    const draft = existing ? { ...existing, recipeIds: [...(existing.recipeIds || [])] }
      : { name: preset.name || "", emoji: guessEmoji(preset.name || "") || "🍎", photo: null, expiry: addDays(7), qty: 1, zone: "shelf", category: "autre", recipeIds: [], openLife: null };
    let manualVisual = !!existing;
    let manualOpen = !!(existing && existing.openLife);
    if (!draft.openLife) draft.openLife = guessOpenLife(draft.name, draft.category);

    openSheet(`${head(existing ? "Modifier l'aliment" : "Ranger un aliment")}
      <form id="item-form" autocomplete="off">
        ${visualPicker(draft)}
        <div class="field"><label for="f-name">Nom</label>
          <input id="f-name" required maxlength="40" placeholder="Ex : Lait demi-écrémé" value="${esc(draft.name)}"></div>
        <div class="field"><label for="f-exp">Date de péremption${draft.openedAt ? " (ouvert)" : ""}</label>
          <input id="f-exp" type="date" value="${draft.expiry || ""}">
          <div class="quick-dates">
            <button type="button" data-d="0">Aujourd'hui</button><button type="button" data-d="3">+3 j</button>
            <button type="button" data-d="7">+1 sem.</button><button type="button" data-d="14">+2 sem.</button>
            <button type="button" data-d="30">+1 mois</button><button type="button" data-d="">Sans date</button>
          </div></div>
        <div class="field"><span class="label">Rangement</span>
          <div class="seg" id="f-zone">${Object.entries(ZONES).map(([k, z]) => `<button type="button" data-z="${k}" class="${draft.zone === k ? "on" : ""}">${z.ico} ${z.short}</button>`).join("")}</div></div>
        <div class="field-row">
          <div class="field"><label for="f-qty">Quantité</label><input id="f-qty" type="number" min="1" max="99" inputmode="numeric" value="${draft.qty || 1}"></div>
          <div class="field"><label for="f-cat">Catégorie</label>
            <select id="f-cat">${CATEGORIES.map(([k, l]) => `<option value="${k}" ${draft.category === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        </div>
        <div class="field open-field"><label for="f-open">📂 Une fois ouvert, à consommer sous…</label>
          <div class="amount-row small"><input id="f-open" type="number" min="1" max="365" inputmode="numeric" value="${draft.openLife}"><span class="cur">jours</span></div>
          <p class="hint">Quand tu l'ouvres, appuie sur « Je l'ai ouvert » : la date se raccourcit toute seule.</p></div>
        <div class="field"><span class="label">📖 Appartient à la recette…</span>
          ${state.recipes.length ? `<div class="pick-chips" id="f-recipes">${state.recipes.map(r =>
            `<button type="button" data-r="${r.id}" class="${draft.recipeIds.includes(r.id) ? "on" : ""}">${r.photo ? "📖" : esc(r.emoji || "📖")} ${esc(r.name)}</button>`).join("")}</div>`
            : `<p class="hint">Aucune recette pour l'instant — crée-en dans l'onglet Recettes.</p>`}
        </div>
        <button class="btn btn-primary btn-block" type="submit">${existing ? "Enregistrer" : "Ranger dans le frigo ✨"}</button>
      </form>`);

    bindVisualPicker(draft, () => manualVisual = true);
    const nameIn = $("#f-name"), openIn = $("#f-open"), catIn = $("#f-cat");
    const refreshOpen = () => { if (!manualOpen) openIn.value = guessOpenLife(nameIn.value, catIn.value); };
    nameIn.addEventListener("input", () => {
      refreshOpen();
      if (manualVisual) return;
      const g = guessEmoji(nameIn.value);
      if (g && g !== draft.emoji) { draft.emoji = g; $("#vp").textContent = g; }
    });
    catIn.addEventListener("change", refreshOpen);
    openIn.addEventListener("input", () => manualOpen = true);
    $$(".quick-dates button").forEach(b => b.addEventListener("click", () => { $("#f-exp").value = b.dataset.d === "" ? "" : addDays(Number(b.dataset.d)); }));
    $("#f-zone").addEventListener("click", e => { const b = e.target.closest("[data-z]"); if (!b) return; draft.zone = b.dataset.z; $$("#f-zone button").forEach(x => x.classList.toggle("on", x === b)); });
    $("#f-recipes")?.addEventListener("click", e => {
      const b = e.target.closest("[data-r]"); if (!b) return;
      const rid = b.dataset.r; const k = draft.recipeIds.indexOf(rid);
      k >= 0 ? draft.recipeIds.splice(k, 1) : draft.recipeIds.push(rid); b.classList.toggle("on");
    });
    if (!existing && !preset.name) setTimeout(() => nameIn.focus(), 350);

    $("#item-form").addEventListener("submit", e => {
      e.preventDefault();
      draft.name = nameIn.value.trim(); if (!draft.name) return;
      draft.expiry = $("#f-exp").value || null;
      draft.qty = Math.max(1, Math.min(99, parseInt($("#f-qty").value, 10) || 1));
      draft.category = catIn.value;
      draft.openLife = Math.max(1, Math.min(365, parseInt(openIn.value, 10) || guessOpenLife(draft.name, draft.category)));
      const target = existing && itemById(existing.id);
      if (target) Object.assign(target, draft);
      else state.items.push({ ...draft, id: uid(), addedAt: Date.now() });
      if (preset.fromShop) state.shopping = state.shopping.filter(s => s.id !== preset.fromShop);
      save(); closeSheet(); render();
      toast(existing ? "✏️ Aliment modifié" : `${draft.photo ? "📸" : draft.emoji} ${draft.name} rangé !`);
      if (!existing) burst([draft.photo ? "✨" : draft.emoji, "✨"]);
    });
  }

  /* ---------- Ouverture d'un aliment ---------- */
  function openedExpiry(i) {
    const life = i.openLife || guessOpenLife(i.name, i.category);
    const shortened = addDays(life);
    return (!i.expiry || shortened < i.expiry) ? shortened : i.expiry;
  }
  function markOpened(i) {
    const newExp = openedExpiry(i);
    const opened = { openedAt: todayISO(), closedExpiry: i.expiry || null, expiry: newExp };
    if (i.qty > 1) {
      i.qty--;
      state.items.push({ ...i, ...opened, id: uid(), qty: 1, recipeIds: [...(i.recipeIds || [])], addedAt: Date.now() });
    } else Object.assign(i, opened);
    save(); closeSheet(); render();
    toast(`📂 Ouvert · à consommer avant ${daysLeft(newExp) === 0 ? "ce soir" : "le " + fmtShort(newExp)}`);
  }
  function unmarkOpened(i) {
    i.expiry = i.closedExpiry || i.expiry; delete i.openedAt; delete i.closedExpiry;
    save(); closeSheet(); render(); toast("↩️ Marqué comme fermé");
  }

  /* ---------- Détail aliment ---------- */
  function openItemDetail(id) {
    const i = itemById(id); if (!i) return;
    const s = status(i);
    const recs = (i.recipeIds || []).map(recipeById).filter(Boolean);
    const matching = state.recipes.filter(r => !recs.includes(r) && (r.ingredients || []).some(l => itemMatches(i, l)));
    const cat = (CATEGORIES.find(c => c[0] === i.category) || CATEGORIES[7])[1];
    const life = i.openLife || guessOpenLife(i.name, i.category);
    const wouldBe = openedExpiry(i);
    openSheet(`${head("Détail")}
      <div class="detail-hero">
        <div class="visual-preview big-lvl lvl-${level(i)}">${visual(i)}</div>
        <div><h2 style="font-size:1.5rem">${esc(i.name)}</h2>
          <span class="badge ${s}" style="display:inline-block;margin-top:8px">${daysLabel(i)}</span>
          ${i.openedAt ? `<span class="badge none" style="display:inline-block;margin:8px 0 0 4px">📂 Ouvert le ${fmtShort(i.openedAt)}</span>` : ""}</div>
      </div>
      ${i.openedAt ? `<div class="open-banner">📂 Ouvert : à consommer avant le <b>${fmtShort(i.expiry)}</b>${i.closedExpiry ? ` (au lieu du ${fmtShort(i.closedExpiry)})` : ""}
          <button class="mini-btn" data-i-act="unopen">Annuler</button></div>`
        : `<button class="btn btn-open btn-block" data-i-act="open">📂 Je l'ai ouvert${i.qty > 1 ? " (1)" : ""}
          <small>→ à consommer avant le ${fmtShort(wouldBe)} · ${life} j après ouverture</small></button>`}
      <div class="kv">
        <div><small>Péremption</small><b>${fmtDate(i.expiry)}</b></div>
        <div><small>Quantité</small><b>${i.qty || 1}</b></div>
        <div><small>Rangement</small><b>${ZONES[i.zone || "shelf"].ico} ${ZONES[i.zone || "shelf"].label}</b></div>
        <div><small>Catégorie</small><b>${cat}</b></div>
      </div>
      ${recs.length || matching.length ? `<span class="label">📖 Recettes liées</span>
        <div class="list" style="margin-bottom:12px">${[...recs, ...matching].map((r, n) => `<div class="row" style="--i:${n}" data-open-recipe="${r.id}">
          <div class="thumb" style="background:${pastelFor(r.name)}">${visual(r)}</div>
          <div class="row-main"><div class="row-title">${esc(r.name)}</div><div class="row-sub">${recs.includes(r) ? "Liée à cet aliment" : "Utilise cet ingrédient"}</div></div><span>›</span></div>`).join("")}</div>` : ""}
      <div class="btn-row">
        <button class="btn btn-mint" data-i-act="eat">😋 ${i.qty > 1 ? "J'en ai mangé 1" : "Consommé"}</button>
        <button class="btn btn-pink" data-i-act="throw">🗑️ ${i.qty > 1 ? "1 jeté" : "Jeté"}</button>
        <button class="btn btn-lemon" data-i-act="shop">🛒 Racheter</button>
        <button class="btn btn-lav" data-i-act="edit">✏️ Modifier</button>
      </div>
      <button class="btn btn-danger btn-block" style="margin-top:10px" data-i-act="del">Retirer sans compter</button>`);

    body.querySelectorAll("[data-open-recipe]").forEach(el => el.addEventListener("click", () => openRecipeDetail(el.dataset.openRecipe)));
    body.querySelectorAll("[data-i-act]").forEach(b => b.addEventListener("click", () => {
      const a = b.dataset.iAct;
      const cur = itemById(id); if (!cur) return closeSheet();
      if (a === "edit") return openItemForm(cur.id);
      if (a === "open") return markOpened(cur);
      if (a === "unopen") return unmarkOpened(cur);
      if (a === "shop") { const ok = addToShopping(cur.name); save(); renderBadges(); toast(ok ? "🛒 Ajouté aux courses" : "Déjà dans la liste"); return; }
      if (a === "eat" || a === "throw") {
        logEvent(a === "eat" ? "consumed" : "thrown");
        if (cur.qty > 1) cur.qty--; else removeItem(cur.id);
        save(); closeSheet(); render();
        if (a === "eat") { toast("😋 Bon appétit ! Zéro gaspi"); burst(["💚", "✨", "😋"]); }
        else toast("🗑️ Noté, on fera mieux la prochaine fois");
        return;
      }
      if (a === "del") { removeItem(cur.id); save(); closeSheet(); render(); toast("Aliment retiré"); }
    }));
  }
  function removeItem(id) { state.items = state.items.filter(x => x.id !== id); }

  /* ---------- Formulaire recette ---------- */
  function openRecipeForm(id = null) {
    const existing = id ? recipeById(id) : null;
    const draft = existing ? { ...existing } : { name: "", emoji: "🍝", photo: null, time: "", servings: "", ingredients: [], steps: "", fav: false };
    const linkedNow = new Set(state.items.filter(i => existing && (i.recipeIds || []).includes(existing.id)).map(i => i.id));

    openSheet(`${head(existing ? "Modifier la recette" : "Nouvelle recette")}
      <form id="recipe-form" autocomplete="off">
        ${visualPicker(draft)}
        <div class="field"><label for="r-name">Nom de la recette</label>
          <input id="r-name" required maxlength="60" placeholder="Ex : Gratin de courgettes" value="${esc(draft.name)}"></div>
        <div class="field-row">
          <div class="field"><label for="r-time">Temps</label><input id="r-time" placeholder="30 min" maxlength="20" value="${esc(draft.time || "")}"></div>
          <div class="field"><label for="r-serv">Personnes</label><input id="r-serv" inputmode="numeric" placeholder="2" maxlength="10" value="${esc(draft.servings || "")}"></div>
        </div>
        <div class="field"><label for="r-ing">Ingrédients <small>(un par ligne)</small></label>
          <textarea id="r-ing" placeholder="3 courgettes&#10;200 g de fromage râpé&#10;2 œufs">${esc((draft.ingredients || []).join("\n"))}</textarea>
          <p class="hint">Les ingrédients présents dans ton frigo sont détectés automatiquement ✨</p></div>
        <div class="field"><span class="label">🧊 Aliments du frigo pour cette recette</span>
          ${state.items.length ? `<div class="pick-chips" id="r-items">${[...state.items].sort(byExpiry).map(i =>
            `<button type="button" data-it="${i.id}" class="${linkedNow.has(i.id) ? "on" : ""}">${i.photo ? "🍽️" : esc(i.emoji)} ${esc(i.name)}</button>`).join("")}</div>`
            : `<p class="hint">Ton frigo est vide pour l'instant.</p>`}</div>
        <div class="field"><label for="r-steps">Étapes <small>(une par ligne)</small></label>
          <textarea id="r-steps" placeholder="Préchauffer le four à 180°C&#10;Couper les courgettes…">${esc(draft.steps || "")}</textarea></div>
        <button class="btn btn-primary btn-block" type="submit">${existing ? "Enregistrer" : "Ajouter au carnet 📖"}</button>
      </form>`);

    bindVisualPicker(draft);
    $("#r-items")?.addEventListener("click", e => {
      const b = e.target.closest("[data-it]"); if (!b) return;
      linkedNow.has(b.dataset.it) ? linkedNow.delete(b.dataset.it) : linkedNow.add(b.dataset.it); b.classList.toggle("on");
    });
    if (!existing) setTimeout(() => $("#r-name").focus(), 350);

    $("#recipe-form").addEventListener("submit", e => {
      e.preventDefault();
      draft.name = $("#r-name").value.trim(); if (!draft.name) return;
      draft.time = $("#r-time").value.trim(); draft.servings = $("#r-serv").value.trim();
      draft.ingredients = $("#r-ing").value.split("\n").map(s => s.trim()).filter(Boolean);
      draft.steps = $("#r-steps").value.trim();
      let rec = existing && recipeById(existing.id);
      if (rec) Object.assign(rec, draft);
      else { rec = { ...draft, id: existing ? existing.id : uid(), createdAt: Date.now() }; state.recipes.push(rec); }
      state.items.forEach(i => {
        const had = (i.recipeIds || []).includes(rec.id), want = linkedNow.has(i.id);
        if (had && !want) i.recipeIds = i.recipeIds.filter(r => r !== rec.id);
        if (!had && want) i.recipeIds = [...(i.recipeIds || []), rec.id];
      });
      save(); closeSheet(); render();
      toast(existing ? "✏️ Recette modifiée" : "📖 Recette enregistrée !");
      if (!existing) burst(["📖", "✨", draft.photo ? "🍽️" : draft.emoji]);
    });
  }

  /* ---------- Détail recette ---------- */
  function openRecipeDetail(id) {
    const r = recipeById(id); if (!r) return;
    const a = recipeAnalysis(r);
    const missing = a.ings.filter(x => !x.item);
    const extraLinked = a.linked.filter(i => !a.ings.some(x => x.item && x.item.id === i.id));
    const steps = (r.steps || "").split("\n").map(s => s.trim()).filter(Boolean);
    const rod = recipeOfTheDay();
    openSheet(`${head(`<span style="font-size:1rem;color:var(--ink-soft)">${rod && rod.r.id === r.id ? "🌟 Recette du jour" : "Recette"}</span>`)}
      <div class="detail-cover" style="background:${pastelFor(r.name)}">${visual(r)}</div>
      <h2 style="font-size:1.6rem">${esc(r.name)}</h2>
      <div class="meta-row">
        ${r.time ? `<span>⏱️ ${esc(r.time)}</span>` : ""}${r.servings ? `<span>👥 ${esc(r.servings)} pers.</span>` : ""}
        <span>${a.ready ? "✅ Faisable maintenant" : a.total ? `🧊 ${a.have}/${a.total} au frigo` : "📝 Sans ingrédients"}</span>
      </div>
      ${a.urgent.length ? `<p class="hint" style="font-size:.88rem;color:#B5560F">⏳ Parfait pour sauver : ${a.urgent.map(i => esc(i.name)).join(", ")}</p>` : ""}

      ${a.total ? `<div class="section-title"><h2>🥕 Ingrédients</h2></div>
      <ul class="ing-list">${a.ings.map(x => `<li class="${x.item ? "have" : "miss"}">${x.item ? `<span class="mini-lvl lvl-${level(x.item)}"></span>` : "⭕"} ${esc(x.line)}
        ${x.item ? `<small>${daysLabel(x.item)}</small>` : `<small>à acheter</small>`}</li>`).join("")}</ul>` : ""}

      ${extraLinked.length ? `<div class="section-title"><h2>🧊 Aliments liés du frigo</h2></div>
      <div class="list">${extraLinked.map((i, n) => itemRow(i, n)).join("")}</div>` : ""}

      ${steps.length ? `<div class="section-title"><h2>👩‍🍳 Préparation</h2></div>
      <ol class="steps">${steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}

      <div class="btn-row" style="margin-top:22px">
        <button class="btn btn-pink" data-r-act="fav">${r.fav ? "💔 Retirer favori" : "💖 Favori"}</button>
        <button class="btn btn-lav" data-r-act="edit">✏️ Modifier</button>
        ${missing.length ? `<button class="btn btn-lemon" style="grid-column:1/-1" data-r-act="shop">🛒 Ajouter les ${missing.length} manquants aux courses</button>` : ""}
        ${a.usedItems.length ? `<button class="btn btn-mint" style="grid-column:1/-1" data-r-act="cook">🍳 On l'a cuisinée (retirer du frigo)</button>` : ""}
      </div>
      <button class="btn btn-danger btn-block" style="margin-top:10px" data-r-act="del">Supprimer la recette</button>`);

    body.querySelectorAll("[data-item]").forEach(el => el.addEventListener("click", () => openItemDetail(el.dataset.item)));
    body.querySelectorAll("[data-r-act]").forEach(b => b.addEventListener("click", () => {
      const act = b.dataset.rAct;
      const cur = recipeById(id); if (!cur) return closeSheet();
      if (act === "edit") return openRecipeForm(cur.id);
      if (act === "fav") { cur.fav = !cur.fav; save(); render(); openRecipeDetail(cur.id); if (cur.fav) burst(["💖"]); return; }
      if (act === "shop") {
        const n = missing.filter(x => addToShopping(x.line)).length; save();
        renderBadges(); toast(n ? `🛒 ${plural(n, "article ajouté", "articles ajoutés")}` : "Déjà dans ta liste"); return;
      }
      if (act === "cook") {
        a.usedItems.forEach(u => { const it = itemById(u.id); if (!it) return; logEvent("consumed"); if (it.qty > 1) it.qty--; else removeItem(it.id); });
        save(); closeSheet(); render(); toast(`🍳 Miam ! ${plural(a.usedItems.length, "aliment utilisé", "aliments utilisés")}`); burst(["🍳", "😋", "✨"]); return;
      }
      if (act === "del") {
        if (!confirmInline(b, "Appuie encore pour supprimer")) return;
        state.recipes = state.recipes.filter(x => x.id !== cur.id);
        state.items.forEach(i => { if ((i.recipeIds || []).includes(cur.id)) i.recipeIds = i.recipeIds.filter(x => x !== cur.id); });
        save(); closeSheet(); render(); toast("Recette supprimée");
      }
    }));
  }

  function confirmInline(btn, label) {
    if (btn.dataset.armed) return true;
    btn.dataset.armed = "1"; const old = btn.textContent; btn.textContent = label;
    setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armed; btn.textContent = old; } }, 3000);
    return false;
  }

  /* =========================================================
     SYNCHRO GITHUB (dépôt privé, fichier data.json)
     ========================================================= */
  function loadSyncCfg() { try { return JSON.parse(localStorage.getItem(SYNC_KEY)) || {}; } catch { return {}; } }
  let syncCfg = loadSyncCfg();
  const saveSyncCfg = () => localStorage.setItem(SYNC_KEY, JSON.stringify(syncCfg));
  const syncOn = () => !!(syncCfg.token && syncCfg.repo);

  const remote = { sha: null, etag: null, canon: null };
  let syncing = false, again = false, syncTimer = null, syncState = "off", syncErr = "";

  const b64enc = s => { const by = new TextEncoder().encode(s); let bin = ""; for (let i = 0; i < by.length; i += 0x8000) bin += String.fromCharCode.apply(null, by.subarray(i, i + 0x8000)); return btoa(bin); };
  const b64dec = b => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, "")), c => c.charCodeAt(0)));

  function api(method, url, { headers = {}, body } = {}) {
    return fetch("https://api.github.com" + url, {
      method, cache: "no-store", body,
      headers: { Authorization: `Bearer ${syncCfg.token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", ...headers },
    });
  }
  const fileUrl = () => `/repos/${syncCfg.repo}/contents/${SYNC_FILE}`;
  async function errText(res) {
    if (res.status === 401) return "Jeton invalide ou expiré";
    if (res.status === 403) return "Accès refusé (droits du jeton ?)";
    if (res.status === 404) return "Dépôt introuvable ou inaccessible";
    try { return (await res.json()).message || `Erreur ${res.status}`; } catch { return `Erreur ${res.status}`; }
  }
  function payload() { return { app: "mon-frigo", version: 2, savedAt: new Date().toISOString(), by: PEOPLE[syncCfg.me] || "?", ...Object.fromEntries(COLLS.map(c => [c, state[c]])), deleted: state.deleted }; }

  async function pull() {
    const res = await api("GET", fileUrl(), { headers: remote.etag ? { "If-None-Match": remote.etag } : {} });
    if (res.status === 304) return canon(state) !== remote.canon;
    if (res.status === 404) {
      // Fichier pas encore créé ? On vérifie que le dépôt est bien accessible.
      const repo = await api("GET", `/repos/${syncCfg.repo}`);
      if (!repo.ok) throw new Error(await errText(repo));
      remote.sha = null; remote.etag = null; remote.canon = null; return true;
    }
    if (!res.ok) throw new Error(await errText(res));
    const j = await res.json();
    let text = j.content ? b64dec(j.content) : null;
    if (text === null || (j.encoding && j.encoding !== "base64")) {
      const raw = await api("GET", fileUrl(), { headers: { Accept: "application/vnd.github.raw+json" } });
      if (!raw.ok) throw new Error(await errText(raw));
      text = await raw.text();
    }
    remote.sha = j.sha; remote.etag = res.headers.get("ETag");
    let rem;
    try { rem = normalize(JSON.parse(text)); } catch { rem = blank(); }
    remote.canon = canon(rem);
    const merged = merge(state, rem);
    const mc = canon(merged);
    if (mc !== canon(state)) {
      state = merged; rebuildSnap(); persist();
      if (!sheetOpen) render();
    }
    return mc !== remote.canon;
  }
  async function push() {
    const body = JSON.stringify({ message: `🧊 Synchro ${PEOPLE[syncCfg.me] || ""} · ${new Date().toLocaleString("fr-FR")}`, content: b64enc(JSON.stringify(payload())), ...(remote.sha ? { sha: remote.sha } : {}) });
    const res = await api("PUT", fileUrl(), { headers: { "Content-Type": "application/json" }, body });
    if (res.status === 409 || res.status === 422) { remote.etag = null; return false; } // l'autre téléphone a écrit entre-temps
    if (!res.ok) throw new Error(await errText(res));
    const j = await res.json();
    remote.sha = j.content.sha; remote.etag = null; remote.canon = canon(state);
    return true;
  }
  async function runSync(manual = false) {
    if (!syncOn()) { setSyncState("off"); return; }
    if (!navigator.onLine) { setSyncState("offline"); return; }
    if (sheetOpen && !manual) { again = true; return; }
    if (syncing) { again = true; return; }
    syncing = true; setSyncState("busy");
    try {
      for (let k = 0; k < 4; k++) {
        const needPush = await pull();
        if (!needPush) break;
        if (await push()) break;
      }
      syncCfg.last = Date.now(); saveSyncCfg();
      setSyncState("ok");
      if (manual) toast("☁️ Synchronisé !");
    } catch (e) {
      syncErr = e.message || "Erreur réseau"; setSyncState("err");
      if (manual) toast("⚠️ " + syncErr);
    } finally {
      syncing = false;
      if (again) { again = false; scheduleSync(800); }
    }
  }
  function scheduleSync(ms = 1200) {
    if (!syncOn()) return;
    clearTimeout(syncTimer); syncTimer = setTimeout(() => runSync(), ms);
  }
  function setSyncState(s) {
    syncState = s;
    const pill = $("#sync-pill");
    pill.className = "sync-pill " + s;
    pill.querySelector("span").textContent = { off: "Local", busy: "Synchro…", ok: "Synchro", err: "Erreur", offline: "Hors ligne" }[s];
    const live = $("#sync-live"); if (live) live.innerHTML = syncStatusText();
  }
  function syncStatusText() {
    if (!syncOn()) return "Non connectée";
    if (syncState === "err") return `⚠️ ${esc(syncErr)}`;
    if (syncState === "busy") return "⏳ Synchronisation…";
    if (syncState === "offline") return "📴 Hors ligne : ça repartira tout seul";
    return syncCfg.last ? `✅ À jour · ${new Date(syncCfg.last).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}` : "✅ Connectée";
  }
  $("#sync-pill").addEventListener("click", () => openSyncSheet());

  const makeCode = () => "MONFRIGO-" + b64enc(JSON.stringify({ r: syncCfg.repo, t: syncCfg.token }));
  function readCode(code) {
    const m = String(code).trim().match(/MONFRIGO-([A-Za-z0-9+/=]+)/);
    if (!m) return null;
    try { const o = JSON.parse(b64dec(m[1])); return o.r && o.t ? { repo: o.r, token: o.t } : null; } catch { return null; }
  }

  function openSyncSheet(prefill = null) {
    const on = syncOn();
    const me = syncCfg.me || (prefill ? "lea" : "raphael");
    openSheet(`${head("☁️ Synchro à deux")}
      <p class="hint" style="font-size:.9rem;line-height:1.5;margin:-6px 0 14px">Vos deux téléphones partagent le même frigo, les recettes, les courses et les dépenses, via votre dépôt GitHub privé <b>${esc(syncCfg.repo || DEFAULT_REPO)}</b>. Mise à jour automatique toutes les 15 s.</p>
      <div class="field"><span class="label">Sur ce téléphone, je suis…</span>
        <div class="seg" id="s-me">${Object.entries(PEOPLE).map(([k, n]) => `<button type="button" data-me="${k}" class="${k === me ? "on" : ""}">${k === "lea" ? "👩" : "👨"} ${n}</button>`).join("")}</div></div>
      ${on ? `
        <div class="card sync-card"><b>État</b><span id="sync-live">${syncStatusText()}</span></div>
        <div class="settings-list" style="margin-top:12px">
          <button class="btn btn-mint" data-s="now">🔄 Synchroniser maintenant</button>
          <button class="btn btn-lav" data-s="share">📲 Envoyer le code à ${me === "lea" ? "Raphaël" : "Léa"}</button>
          <button class="btn btn-danger" data-s="off">Déconnecter ce téléphone</button>
        </div>
        <p class="hint" style="margin-top:12px;line-height:1.5">Sur l'autre téléphone : ⚙️ → ☁️ Synchro → colle le code. Le code contient la clé d'accès : envoie-le seulement à ${me === "lea" ? "Raphaël" : "Léa"}.</p>`
      : `
        <div class="field"><label for="s-code">Tu as reçu un code ? Colle-le ici</label>
          <textarea id="s-code" style="min-height:70px" placeholder="MONFRIGO-…">${prefill ? esc(prefill) : ""}</textarea></div>
        <details class="howto" ${prefill ? "" : "open"}><summary>Première fois ? Connecter avec un jeton GitHub</summary>
          <ol>
            <li>Sur github.com : <b>Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token</b>.</li>
            <li>Repository access : <b>Only select repositories</b> → <b>my-frigo-database</b>.</li>
            <li>Permissions → Repository → <b>Contents : Read and write</b>. Expiration : la plus longue possible.</li>
            <li>Copie le jeton (github_pat_…) et colle-le ci-dessous.</li>
          </ol>
          <div class="field"><label for="s-repo">Dépôt</label><input id="s-repo" value="${esc(syncCfg.repo || DEFAULT_REPO)}" autocapitalize="off" autocorrect="off"></div>
          <div class="field"><label for="s-token">Jeton GitHub</label><input id="s-token" type="password" placeholder="github_pat_…" autocapitalize="off" autocorrect="off"></div>
        </details>
        <button class="btn btn-primary btn-block" data-s="connect" style="margin-top:6px">Connecter ☁️</button>`}`);

    $("#s-me").addEventListener("click", e => {
      const b = e.target.closest("[data-me]"); if (!b) return;
      syncCfg.me = b.dataset.me; saveSyncCfg(); $$("#s-me button").forEach(x => x.classList.toggle("on", x === b)); renderHome();
    });
    if (!syncCfg.me) { syncCfg.me = me; saveSyncCfg(); }
    body.querySelectorAll("[data-s]").forEach(b => b.addEventListener("click", async () => {
      const s = b.dataset.s;
      if (s === "now") return runSync(true);
      if (s === "off") {
        if (!confirmInline(b, "Appuie encore pour déconnecter")) return;
        syncCfg = { me: syncCfg.me }; saveSyncCfg(); Object.assign(remote, { sha: null, etag: null, canon: null });
        setSyncState("off"); closeSheet(); toast("Synchro déconnectée"); return;
      }
      if (s === "share") {
        const text = `Voici le code pour synchroniser Mon Frigo 🧊\n1. Ouvre ${location.origin}${location.pathname}\n2. ⚙️ → ☁️ Synchro → colle ce code :\n\n${makeCode()}`;
        try {
          if (navigator.share) await navigator.share({ text });
          else { await navigator.clipboard.writeText(text); toast("📋 Code copié"); }
        } catch { /* annulé */ }
        return;
      }
      if (s === "connect") {
        const code = $("#s-code")?.value.trim();
        let cfg = code ? readCode(code) : null;
        if (code && !cfg) { toast("Code invalide 🤔"); return; }
        if (!cfg) {
          const repo = $("#s-repo").value.trim().replace(/^https?:\/\/github\.com\//, "").replace(/\.git$/, "").replace(/\/$/, "");
          const token = $("#s-token").value.trim();
          if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !token) { toast("Indique le dépôt et le jeton"); return; }
          cfg = { repo, token };
        }
        b.disabled = true; b.textContent = "Connexion…";
        syncCfg = { ...syncCfg, ...cfg };
        try {
          const res = await api("GET", `/repos/${cfg.repo}`);
          if (!res.ok) throw new Error(await errText(res));
          const j = await res.json();
          if (j.permissions && !j.permissions.push) throw new Error("Le jeton n'a pas le droit d'écrire (Contents : Read and write)");
          saveSyncCfg(); closeSheet(); toast("☁️ Connecté ! Synchronisation…"); burst(["☁️", "💞", "✨"]);
          await runSync(true);
        } catch (e) {
          syncCfg = { me: syncCfg.me }; saveSyncCfg();
          b.disabled = false; b.textContent = "Connecter ☁️"; toast("⚠️ " + e.message);
        }
      }
    }));
  }

  /* ---------- Réglages ---------- */
  $("#btn-settings").addEventListener("click", () => {
    openSheet(`${head("Réglages")}
      <div class="settings-list">
        <button class="btn btn-mint" data-s="sync">☁️ Synchro à deux · <small>${syncOn() ? "connectée" : "non connectée"}</small></button>
        <button class="btn btn-soft" data-s="export">💾 Sauvegarder mes données (fichier)</button>
        <label class="btn btn-soft">📥 Restaurer une sauvegarde<input type="file" accept="application/json,.json" id="import-file" hidden></label>
        <button class="btn btn-soft" data-s="demo">🎁 Ajouter des exemples</button>
        <button class="btn btn-soft" data-s="stats">♻️ Remettre le score anti-gaspi à zéro</button>
        <button class="btn btn-danger" data-s="reset">🧨 Tout effacer${syncOn() ? " (sur les 2 téléphones)" : ""}</button>
      </div>
      <p class="hint" style="margin-top:16px;line-height:1.5">Pour installer l'app : dans Safari, touche <b>Partager</b> puis <b>Sur l'écran d'accueil</b>.</p>`);
    body.querySelectorAll("[data-s]").forEach(b => b.addEventListener("click", () => {
      const s = b.dataset.s;
      if (s === "sync") return openSyncSheet();
      if (s === "export") exportData();
      if (s === "demo") { closeSheet(); loadDemo(); }
      if (s === "stats") { if (!confirmInline(b, "Appuie encore pour confirmer")) return; state.events = []; save(); closeSheet(); render(); toast("Score remis à zéro"); }
      if (s === "reset") { if (!confirmInline(b, "Appuie encore pour tout effacer")) return; COLLS.forEach(c => state[c] = []); save(); closeSheet(); render(); toast("Tout est effacé 🧽"); }
    }));
    $("#import-file").addEventListener("change", e => {
      const f = e.target.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try {
          const d = JSON.parse(rd.result); if (!Array.isArray(d.items)) throw 0;
          const imp = normalize(d); const now = Date.now();
          COLLS.forEach(c => imp[c].forEach(r => r.updatedAt = now));
          state = merge(state, imp); rebuildSnap(); persist(); scheduleSync(300);
          closeSheet(); render(); toast("📥 Données restaurées");
        } catch { toast("Fichier invalide"); }
      };
      rd.readAsText(f);
    });
  });
  function exportData() {
    const blob = new Blob([JSON.stringify(payload(), null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = `mon-frigo-${todayISO()}.json`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast("💾 Sauvegarde téléchargée");
  }

  /* ---------- Exemples ---------- */
  function loadDemo() {
    const r1 = { id: uid(), name: "Gratin de courgettes", emoji: "🥘", photo: null, time: "45 min", servings: "2", fav: true, createdAt: Date.now(),
      ingredients: ["3 courgettes", "150 g de fromage râpé", "2 œufs", "20 cl de crème"], steps: "Préchauffer le four à 180°C\nCouper les courgettes en rondelles\nMélanger œufs et crème, verser sur les courgettes\nParsemer de fromage et enfourner 35 min" };
    const r2 = { id: uid(), name: "Smoothie fraise banane", emoji: "🥤", photo: null, time: "5 min", servings: "2", fav: false, createdAt: Date.now() - 1,
      ingredients: ["1 banane", "200 g de fraises", "25 cl de lait", "1 yaourt"], steps: "Tout mettre dans le blender\nMixer 1 minute et servir bien frais" };
    const r3 = { id: uid(), name: "Pâtes carbonara", emoji: "🍝", photo: null, time: "20 min", servings: "2", fav: false, createdAt: Date.now() - 2,
      ingredients: ["250 g de pâtes", "150 g de lardons", "2 œufs", "Parmesan"], steps: "Cuire les pâtes\nFaire dorer les lardons\nMélanger œufs et parmesan hors du feu" };
    const it = (name, emoji, d, zone, category, qty = 1, rec = [], extra = {}) => ({ id: uid(), name, emoji, photo: null, expiry: d === null ? null : addDays(d), qty, zone, category, recipeIds: rec, openLife: guessOpenLife(name, category), addedAt: Date.now(), ...extra });
    state.recipes.push(r1, r2, r3);
    state.items.push(
      it("Courgette", "🥒", 2, "veg", "legumes", 3, [r1.id]), it("Fraises", "🍓", 1, "shelf", "fruits", 1, [r2.id]),
      it("Œufs", "🥚", 12, "shelf", "laitier", 6), it("Lait", "🥛", 3, "shelf", "laitier", 1, [], { openedAt: addDays(-2), closedExpiry: addDays(40) }),
      it("Crème", "🥛", 0, "shelf", "laitier", 1, [r1.id]), it("Yaourt", "🥣", -1, "shelf", "laitier", 2),
      it("Lardons", "🥓", 4, "shelf", "viande", 1, [r3.id]), it("Banane", "🍌", 3, "shelf", "fruits", 2),
      it("Carotte", "🥕", 9, "veg", "legumes", 4), it("Glace vanille", "🍨", 90, "freezer", "autre"),
      it("Petits pois", "🫛", 120, "freezer", "legumes"), it("Moutarde", "🫙", null, "shelf", "sauce"),
    );
    addToShopping("Parmesan"); addToShopping("Pâtes");
    state.expenses.push(
      { id: uid(), type: "shop", amount: 64.8, payer: "raphael", note: "Leclerc", date: addDays(-3), at: Date.now() - 2 },
      { id: uid(), type: "shop", amount: 23.4, payer: "lea", note: "Marché", date: addDays(-1), at: Date.now() - 1 });
    save(); render(); toast("🎁 Exemples ajoutés !"); burst(["🍓", "🥕", "🧀", "✨"]);
  }

  /* ---------- Feedback ---------- */
  let toastT;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2400);
  }
  function burst(emojis) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = $("#confetti");
    for (let k = 0; k < 18; k++) {
      const s = document.createElement("span");
      s.textContent = emojis[k % emojis.length];
      s.style.left = Math.random() * 100 + "vw";
      s.style.animationDelay = Math.random() * .4 + "s";
      s.style.fontSize = (1 + Math.random()) + "rem";
      c.appendChild(s); setTimeout(() => s.remove(), 2200);
    }
    haptic();
  }
  function haptic() { try { navigator.vibrate && navigator.vibrate(12); } catch { /* */ } }

  /* ---------- Démarrage ---------- */
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { render(); runSync(); } });
  window.addEventListener("online", () => runSync());
  window.addEventListener("offline", () => syncOn() && setSyncState("offline"));
  setInterval(() => { if (!document.hidden) runSync(); }, POLL_MS);
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
  // Lien d'invitation : …/#join=MONFRIGO-xxxx
  const joinMatch = location.hash.match(/join=(MONFRIGO-[A-Za-z0-9+/=]+)/);
  if (joinMatch) { history.replaceState(null, "", location.pathname); setTimeout(() => openSyncSheet(joinMatch[1]), 400); }

  setSyncState(syncOn() ? "ok" : "off");
  render();
  runSync();

  /* ---------- Intro animée ---------- */
  const splash = $("#splash");
  if (splash) {
    let gone = false;
    document.body.classList.add("splashing");
    const end = () => {
      if (gone) return; gone = true;
      splash.remove(); document.body.classList.remove("splashing");
      render(); // rejoue les animations d'entrée de l'écran
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) end();
    splash.addEventListener("animationend", e => { if (e.target === splash) end(); });
    splash.addEventListener("click", () => { splash.style.animation = "spOut .25s ease forwards"; setTimeout(end, 260); });
    setTimeout(end, 2600);
  }
})();
