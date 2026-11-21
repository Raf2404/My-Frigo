/* =========================================================
   Mon Frigo — logique de l'application
   Données stockées localement (localStorage) sur l'appareil.
   ========================================================= */
(() => {
  "use strict";

  /* ---------------- Constantes ---------------- */
  const STORE_KEY = "monfrigo.v1";
  const SOON_DAYS = 3;

  const ZONES = {
    freezer: { label: "Congélateur", ico: "❄️", cls: "comp-freezer" },
    shelf:   { label: "Étagères",    ico: "🧊", cls: "" },
    veg:     { label: "Bac à légumes", ico: "🥬", cls: "comp-veg" },
  };

  const CATEGORIES = [
    ["fruits", "🍎 Fruits"], ["legumes", "🥕 Légumes"], ["viande", "🥩 Viandes & poissons"],
    ["laitier", "🧀 Produits laitiers"], ["boisson", "🥤 Boissons"], ["plat", "🍱 Plats & restes"],
    ["sauce", "🫙 Sauces & condiments"], ["autre", "📦 Autre"],
  ];

  const EMOJIS = ("🍎🍐🍊🍋🍌🍉🍇🍓🫐🍒🍑🥭🍍🥥🥝🍅🥑🍆🥔🥕🌽🌶️🫑🥒🥬🥦🧄🧅🍄🥜🫘🌰" +
    "🍞🥐🥖🫓🥨🥯🥞🧇🧀🍖🍗🥩🥓🍔🍟🍕🌭🥪🌮🌯🫔🥙🧆🥚🍳🥘🍲🫕🥣🥗🍿🧈🧂🥫" +
    "🍱🍘🍙🍚🍛🍜🍝🍠🍢🍣🍤🍥🥮🍡🥟🥠🦀🦞🦐🦑🦪🐟🍦🍧🍨🍩🍪🎂🍰🧁🥧🍫🍬🍮🍯" +
    "🍼🥛☕🫖🍵🧃🥤🧋🍶🍺🍷🥂🧊🫙🥡🍽️").match(/\p{Extended_Pictographic}️?/gu);

  // Devine un emoji à partir du nom saisi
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
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/œ/g, "oe").replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean)
    .map(w => (w.length > 3 ? w.replace(/(s|x)$/, "") : w)).join(" ");
  const pastelFor = str => PASTELS[[...String(str)].reduce((a, c) => a + c.charCodeAt(0), 0) % PASTELS.length];
  const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;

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
  function daysLabel(item, short = false) {
    const d = daysLeft(item.expiry);
    if (d === null) return short ? "∞" : "Sans date";
    if (d < -1) return short ? `-${-d}j` : `Périmé (${-d} j)`;
    if (d === -1) return short ? "-1j" : "Périmé hier";
    if (d === 0) return short ? "Auj." : "Aujourd'hui";
    if (d === 1) return short ? "Demain" : "Demain";
    if (d < 31) return short ? `${d}j` : `${d} jours`;
    return short ? `${Math.round(d / 30)}m` : `${Math.round(d / 30)} mois`;
  }
  const fmtDate = iso => iso ? new Date(iso + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "—";
  const byExpiry = (a, b) => (a.expiry || "9999") < (b.expiry || "9999") ? -1 : (a.expiry || "9999") > (b.expiry || "9999") ? 1 : 0;

  function visual(obj, cls = "") {
    if (obj.photo) return `<img class="${cls}" src="${obj.photo}" alt="" loading="lazy">`;
    return esc(obj.emoji || "🍽️");
  }

  /* ---------------- Données ---------------- */
  let state = load();
  function blank() { return { items: [], recipes: [], shopping: [], stats: { consumed: 0, thrown: 0 }, createdAt: Date.now() }; }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY));
      if (s && Array.isArray(s.items)) return Object.assign(blank(), s);
    } catch (e) { /* ignore */ }
    return blank();
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
    catch (e) { toast("😬 Stockage plein : retire quelques photos"); }
  }

  const itemById = id => state.items.find(i => i.id === id);
  const recipeById = id => state.recipes.find(r => r.id === id);

  /* Correspondance ingrédients ↔ frigo */
  function itemMatches(item, ingredient) {
    const a = norm(item.name), b = norm(ingredient);
    if (!a || !b) return false;
    return (" " + b + " ").includes(" " + a + " ") || (" " + a + " ").includes(" " + b + " ");
  }
  function recipeAnalysis(r) {
    const usable = state.items.filter(i => status(i) !== "expired");
    const linked = state.items.filter(i => (i.recipeIds || []).includes(r.id));
    const ings = (r.ingredients || []).map(line => {
      const match = usable.find(i => itemMatches(i, line)) ||
        linked.find(i => status(i) !== "expired" && itemMatches(i, line));
      return { line, item: match || null };
    });
    const have = ings.filter(x => x.item).length;
    const total = ings.length;
    const usedIds = new Set(ings.filter(x => x.item).map(x => x.item.id));
    linked.forEach(i => usedIds.add(i.id));
    const urgent = [...usedIds].map(itemById).filter(i => i && ["soon", "today"].includes(status(i)));
    return { ings, have, total, ready: total > 0 && have === total, pct: total ? Math.round(have / total * 100) : (linked.length ? 100 : 0), linked, urgent };
  }

  /* ---------------- Navigation ---------------- */
  let current = "home";
  const filters = { fridge: "all", recipes: "all" };

  function go(view) {
    current = view;
    $$(".view").forEach(v => v.classList.toggle("active", v.dataset.view === view));
    $$(".tab").forEach(t => t.classList.toggle("active", t.dataset.go === view));
    $("#fab").classList.toggle("hidden", view === "shop");
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
    render();
  }
  $$(".tab").forEach(t => t.addEventListener("click", () => go(t.dataset.go)));

  $("#fab").addEventListener("click", () => {
    if (current === "recipes") openRecipeForm();
    else openItemForm();
  });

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
    $("#shop-count").textContent = todo;
  }

  /* ---------------- DASHBOARD ---------------- */
  function renderHome() {
    const h = new Date().getHours();
    $("#greeting").textContent = h < 5 ? "Bonne nuit 🌙" : h < 12 ? "Bonjour ☀️" : h < 18 ? "Coucou 👋" : "Bonsoir 🌙";
    const dt = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
    $("#today-date").textContent = dt;

    const items = state.items;
    const counts = { fresh: 0, soon: 0, expired: 0, none: 0 };
    let units = 0;
    items.forEach(i => {
      const s = status(i);
      if (s === "today" || s === "soon") counts.soon++; else counts[s]++;
      units += Number(i.qty) || 1;
    });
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
          Ton frigo est tout vide !<br>Ajoute des aliments ou découvre l'app avec des exemples.
          <div class="btn-row">
            <button class="btn btn-primary" data-act="add-item">Ajouter</button>
            <button class="btn btn-lav" data-act="demo">Exemples</button>
          </div>
        </div>`;
      return;
    }

    const msg = counts.expired ? `⚠️ ${plural(counts.expired, "aliment périmé", "aliments périmés")} à vérifier`
      : counts.soon ? `⏳ ${plural(counts.soon, "aliment", "aliments")} à manger vite`
      : total ? "🌿 Tout est bien frais, bravo !" : "Ajoute des aliments à ton frigo ✨";

    const priority = items.filter(i => i.expiry && status(i) !== "fresh").sort(byExpiry).slice(0, 5);
    const upcoming = priority.length ? priority : items.filter(i => i.expiry).sort(byExpiry).slice(0, 3);

    const scored = state.recipes.map(r => ({ r, a: recipeAnalysis(r) }))
      .map(x => ({ ...x, score: x.a.urgent.length * 100 + x.a.pct + (x.r.fav ? 5 : 0) }))
      .filter(x => x.a.pct > 0 || x.r.fav)
      .sort((a, b) => b.score - a.score).slice(0, 6);

    const { consumed, thrown } = state.stats;
    const gaspi = consumed + thrown ? Math.round(consumed / (consumed + thrown) * 100) : 100;
    const shopTodo = state.shopping.filter(s => !s.done).length;
    const ready = state.recipes.filter(r => recipeAnalysis(r).ready).length;
    const catCount = {};
    items.forEach(i => catCount[i.category || "autre"] = (catCount[i.category || "autre"] || 0) + 1);
    const topCat = Object.entries(catCount).sort((a, b) => b[1] - a[1])[0];
    const topCatLabel = topCat ? (CATEGORIES.find(c => c[0] === topCat[0]) || CATEGORIES[7])[1] : "—";

    $("#home-content").innerHTML = `
      <div class="card hero">
        <div class="hero-num" data-count="${total}">0</div>
        <div class="hero-label">${total > 1 ? "aliments" : "aliment"} dans ton frigo</div>
        <div class="hero-sub">${msg}${units > total ? ` · ${units} unités` : ""}</div>
        <div class="hero-fridge">${counts.expired ? "😵" : counts.soon ? "😬" : "😋"}</div>
        <div class="fresh-bar">
          <i style="width:${pct(counts.fresh + counts.none)}%;background:var(--mint-d)"></i>
          <i style="width:${pct(counts.soon)}%;background:var(--lemon-d)"></i>
          <i style="width:${pct(counts.expired)}%;background:var(--pink-d)"></i>
        </div>
      </div>

      <div class="stats">
        <div class="stat fresh" style="--i:1" data-goto-filter="fresh"><b>${counts.fresh + counts.none}</b><span>🌿 Frais</span></div>
        <div class="stat soon" style="--i:2" data-goto-filter="soon"><b>${counts.soon}</b><span>⏳ Bientôt</span></div>
        <div class="stat expired" style="--i:3" data-goto-filter="expired"><b>${counts.expired}</b><span>⚠️ Périmés</span></div>
      </div>

      <div class="section-title"><h2>🔥 À consommer en priorité</h2><a href="#" data-goto="fridge">Voir tout</a></div>
      <div class="list">
        ${upcoming.length ? upcoming.map((i, n) => itemRow(i, n)).join("") :
          `<div class="card empty"><span class="e-ico">✨</span>Rien d'urgent, ton frigo est au top !</div>`}
      </div>

      ${state.recipes.length ? `
      <div class="section-title"><h2>👩‍🍳 Idées recettes</h2><a href="#" data-goto="recipes">Mes recettes</a></div>
      ${scored.length ? `<div class="hscroll">${scored.map((x, n) => recipeCard(x.r, x.a, n)).join("")}</div>`
        : `<div class="card empty"><span class="e-ico">🥄</span>Relie tes aliments à tes recettes pour avoir des idées ici.</div>`}
      ` : ""}

      <div class="section-title"><h2>📊 En un coup d'œil</h2></div>
      <div class="tiles">
        <div class="tile" style="background:var(--sky);--i:0" data-goto="recipes"><div class="t-ico">✅</div><b>${ready}</b><span>${ready > 1 ? "recettes faisables" : "recette faisable"}</span></div>
        <div class="tile" style="background:var(--peach);--i:1" data-goto="shop"><div class="t-ico">🛒</div><b>${shopTodo}</b><span>à acheter</span></div>
        <div class="tile" style="background:var(--lav);--i:2" data-goto="recipes"><div class="t-ico">📖</div><b>${state.recipes.length}</b><span>recettes</span></div>
        <div class="tile" style="background:var(--lemon);--i:3" data-goto="fridge"><div class="t-ico">🏷️</div><b style="font-size:1rem;margin-top:10px">${esc(topCatLabel)}</b><span>catégorie n°1</span></div>
      </div>

      <div class="section-title"><h2>♻️ Score anti-gaspi</h2></div>
      <div class="card gaspi" style="--i:2">
        <div class="ring" style="--p:${gaspi}"><b>${gaspi}%</b></div>
        <div>
          <b>${gaspi >= 90 ? "Champion·ne anti-gaspi 🏆" : gaspi >= 70 ? "Très bien, continue 💪" : "On peut faire mieux 🌱"}</b>
          <p>${plural(consumed, "aliment consommé", "aliments consommés")} · ${plural(thrown, "jeté", "jetés")}</p>
        </div>
      </div>
    `;
    countUp($("[data-count]"));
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
      <div class="thumb" style="background:${pastelFor(i.name)}">${visual(i)}</div>
      <div class="row-main"><div class="row-title">${esc(i.name)}</div>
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

  /* ---------------- FRIGO ---------------- */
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
      const s = status(i);
      if (f === "soon" && !["soon", "today"].includes(s)) return false;
      if (f === "expired" && s !== "expired") return false;
      if (f === "fresh" && !["fresh", "none"].includes(s)) return false;
      if (q && !norm(i.name).includes(q)) return false;
      return true;
    }).sort(byExpiry);

    if (!state.items.length) {
      $("#fridge-content").innerHTML = `<div class="fridge">${["freezer", "shelf", "veg"].map(z => compartment(z, [])).join("")}</div>
        <div class="card empty" style="margin-top:22px"><span class="e-ico">🧺</span>Appuie sur <b>＋</b> pour ranger ton premier aliment.</div>`;
      return;
    }
    $("#fridge-content").innerHTML = `<div class="fridge">${["freezer", "shelf", "veg"]
      .map(z => compartment(z, list.filter(i => (i.zone || "shelf") === z))).join("")}</div>`;
  }

  function compartment(zone, items) {
    const Z = ZONES[zone];
    const perShelf = 3;
    const shelves = [];
    for (let k = 0; k < Math.max(items.length, 1); k += perShelf) shelves.push(items.slice(k, k + perShelf));
    if (zone === "shelf" && shelves.length < 2) shelves.push([]);
    let n = 0;
    return `<div class="compartment ${Z.cls}">
      <div class="comp-head"><h3>${Z.ico} ${Z.label}</h3><small>${items.length}</small></div>
      ${shelves.map(sh => `<div class="shelf">${sh.length ? sh.map(i => foodTile(i, n++)).join("")
        : `<div class="shelf-empty">${items.length ? "" : "Vide pour l'instant"}</div>`}</div>`).join("")}
    </div>`;
  }

  function foodTile(i, n) {
    const s = status(i);
    return `<div class="food ${s}" style="--i:${n}" data-item="${i.id}">
      ${(i.recipeIds || []).length ? `<span class="f-link">📖</span>` : ""}
      ${i.qty > 1 ? `<span class="f-qty">x${i.qty}</span>` : ""}
      <div class="f-ico">${visual(i)}</div>
      <div class="f-name">${esc(i.name)}</div>
      <span class="f-days badge ${s}">${daysLabel(i, true)}</span>
    </div>`;
  }

  /* ---------------- RECETTES ---------------- */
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
    }).sort((x, y) => (y.r.fav - x.r.fav) || (y.a.pct - x.a.pct) || (y.r.createdAt - x.r.createdAt));

    if (!state.recipes.length) {
      $("#recipes-content").innerHTML = `<div class="card empty"><span class="e-ico">📖</span>Ton carnet est vide.<br>Appuie sur <b>＋</b> pour enregistrer ta première recette.</div>`;
      return;
    }
    $("#recipes-content").innerHTML = list.length
      ? `<div class="recipe-grid">${list.map((x, n) => recipeCard(x.r, x.a, n)).join("")}</div>`
      : `<div class="card empty"><span class="e-ico">🔍</span>Aucune recette ne correspond.</div>`;
  }

  /* ---------------- COURSES ---------------- */
  $("#shop-form").addEventListener("submit", e => {
    e.preventDefault();
    const v = $("#shop-input").value.trim(); if (!v) return;
    addToShopping(v); $("#shop-input").value = ""; renderShop(); renderBadges();
  });
  function addToShopping(name) {
    if (state.shopping.some(s => !s.done && norm(s.name) === norm(name))) return false;
    state.shopping.unshift({ id: uid(), name, done: false }); save(); return true;
  }
  function renderShop() {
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
      <div class="list">${done.map(row).join("")}</div>` : ""}`;
  }

  /* ---------------- Délégation des clics ---------------- */
  document.addEventListener("click", e => {
    const t = e.target;
    const go_ = t.closest("[data-goto]");
    if (go_) { e.preventDefault(); return go(go_.dataset.goto); }
    const gf = t.closest("[data-goto-filter]");
    if (gf) { filters.fridge = gf.dataset.gotoFilter; syncChips("#fridge-filters", filters.fridge); return go("fridge"); }

    const sd = t.closest("[data-shop-del]");
    if (sd) { state.shopping = state.shopping.filter(s => s.id !== sd.dataset.shopDel); save(); renderShop(); renderBadges(); return; }
    const sf = t.closest("[data-shop-fridge]");
    if (sf) { const s = state.shopping.find(x => x.id === sf.dataset.shopFridge); if (s) openItemForm(null, { name: s.name, fromShop: s.id }); return; }
    const sh = t.closest("[data-shop]");
    if (sh && !t.closest("#sheet")) { const s = state.shopping.find(x => x.id === sh.dataset.shop); if (s) { s.done = !s.done; save(); renderShop(); renderBadges(); if (s.done) haptic(); } return; }

    const it = t.closest("[data-item]");
    if (it) return openItemDetail(it.dataset.item);
    const rc = t.closest("[data-recipe]");
    if (rc) return openRecipeDetail(rc.dataset.recipe);

    const act = t.closest("[data-act]");
    if (act) {
      const a = act.dataset.act;
      if (a === "add-item") openItemForm();
      if (a === "demo") { loadDemo(); }
      if (a === "clear-done") { state.shopping = state.shopping.filter(s => !s.done); save(); renderShop(); renderBadges(); toast("🧹 Panier vidé"); }
    }
  });

  /* ---------------- Sheet ---------------- */
  const sheet = $("#sheet"), backdrop = $("#sheet-backdrop"), body = $("#sheet-body");
  function openSheet(html) {
    body.innerHTML = html; body.scrollTop = 0;
    sheet.classList.add("open"); backdrop.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeSheet() {
    sheet.classList.remove("open"); backdrop.classList.remove("open");
    document.body.style.overflow = "";
  }
  backdrop.addEventListener("click", closeSheet);
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeSheet(); });
  // Glisser vers le bas pour fermer
  let dragY = null;
  $(".sheet-grip").parentElement.addEventListener("touchstart", e => { if (body.scrollTop <= 0) dragY = e.touches[0].clientY; }, { passive: true });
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
    const refresh = () => { vp.innerHTML = visual(draft); vp.style.animation = "none"; vp.offsetHeight; vp.style.animation = ""; };
    $("#vp-emoji").addEventListener("click", () => $("#emoji-grid").classList.toggle("open"));
    $("#emoji-grid").addEventListener("click", e => {
      const b = e.target.closest("[data-emo]"); if (!b) return;
      draft.emoji = b.dataset.emo; draft.photo = null; onManual && onManual(); refresh();
      $("#emoji-grid").classList.remove("open");
    });
    $("#vp-file").addEventListener("change", async e => {
      const f = e.target.files[0]; if (!f) return;
      try { draft.photo = await compressImage(f, 360); onManual && onManual(); refresh(); }
      catch { toast("Impossible de lire cette image"); }
    });
    return refresh;
  }
  function compressImage(file, max) {
    return new Promise((res, rej) => {
      const img = new Image(); const url = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", .72));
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

  /* ---------- Formulaire aliment ---------- */
  function openItemForm(id = null, preset = {}) {
    const existing = id ? itemById(id) : null;
    const draft = existing ? { ...existing, recipeIds: [...(existing.recipeIds || [])] }
      : { name: preset.name || "", emoji: guessEmoji(preset.name || "") || "🍎", photo: null, expiry: addDays(7), qty: 1, zone: "shelf", category: "autre", recipeIds: [] };
    let manualVisual = !!existing;

    openSheet(`${head(existing ? "Modifier l'aliment" : "Ranger un aliment")}
      <form id="item-form" autocomplete="off">
        ${visualPicker(draft)}
        <div class="field"><label for="f-name">Nom</label>
          <input id="f-name" required maxlength="40" placeholder="Ex : Yaourts nature" value="${esc(draft.name)}"></div>
        <div class="field"><label for="f-exp">Date de péremption</label>
          <input id="f-exp" type="date" value="${draft.expiry || ""}">
          <div class="quick-dates">
            <button type="button" data-d="0">Aujourd'hui</button><button type="button" data-d="3">+3 j</button>
            <button type="button" data-d="7">+1 sem.</button><button type="button" data-d="14">+2 sem.</button>
            <button type="button" data-d="30">+1 mois</button><button type="button" data-d="">Sans date</button>
          </div></div>
        <div class="field"><span class="label">Rangement</span>
          <div class="seg" id="f-zone">${Object.entries(ZONES).map(([k, z]) => `<button type="button" data-z="${k}" class="${draft.zone === k ? "on" : ""}">${z.ico} ${({ freezer: "Congélo", shelf: "Étagères", veg: "Légumes" })[k]}</button>`).join("")}</div></div>
        <div class="field-row">
          <div class="field"><label for="f-qty">Quantité</label><input id="f-qty" type="number" min="1" max="99" inputmode="numeric" value="${draft.qty || 1}"></div>
          <div class="field"><label for="f-cat">Catégorie</label>
            <select id="f-cat">${CATEGORIES.map(([k, l]) => `<option value="${k}" ${draft.category === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        </div>
        <div class="field"><span class="label">📖 Appartient à la recette…</span>
          ${state.recipes.length ? `<div class="pick-chips" id="f-recipes">${state.recipes.map(r =>
            `<button type="button" data-r="${r.id}" class="${draft.recipeIds.includes(r.id) ? "on" : ""}">${r.photo ? "📖" : esc(r.emoji || "📖")} ${esc(r.name)}</button>`).join("")}</div>`
            : `<p class="hint">Aucune recette pour l'instant — crée-en dans l'onglet Recettes.</p>`}
        </div>
        <button class="btn btn-primary btn-block" type="submit">${existing ? "Enregistrer" : "Ranger dans le frigo ✨"}</button>
      </form>`);

    bindVisualPicker(draft, () => manualVisual = true);
    const nameIn = $("#f-name");
    nameIn.addEventListener("input", () => {
      if (manualVisual) return;
      const g = guessEmoji(nameIn.value);
      if (g && g !== draft.emoji) { draft.emoji = g; $("#vp").textContent = g; }
    });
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
      draft.category = $("#f-cat").value;
      if (existing) Object.assign(existing, draft);
      else state.items.push({ ...draft, id: uid(), addedAt: Date.now() });
      if (preset.fromShop) state.shopping = state.shopping.filter(s => s.id !== preset.fromShop);
      save(); closeSheet(); render();
      toast(existing ? "✏️ Aliment modifié" : `${draft.photo ? "📸" : draft.emoji} ${draft.name} rangé !`);
      if (!existing) burst([draft.photo ? "✨" : draft.emoji, "✨"]);
    });
  }

  /* ---------- Détail aliment ---------- */
  function openItemDetail(id) {
    const i = itemById(id); if (!i) return;
    const s = status(i);
    const recs = (i.recipeIds || []).map(recipeById).filter(Boolean);
    const matching = state.recipes.filter(r => !recs.includes(r) && (r.ingredients || []).some(l => itemMatches(i, l)));
    const cat = (CATEGORIES.find(c => c[0] === i.category) || CATEGORIES[7])[1];
    openSheet(`${head("Détail")}
      <div class="detail-hero">
        <div class="visual-preview" style="background:${pastelFor(i.name)}">${visual(i)}</div>
        <div><h2 style="font-size:1.5rem">${esc(i.name)}</h2>
          <span class="badge ${s}" style="display:inline-block;margin-top:8px">${daysLabel(i)}</span></div>
      </div>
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
      if (a === "edit") return openItemForm(i.id);
      if (a === "shop") { toast(addToShopping(i.name) ? "🛒 Ajouté aux courses" : "Déjà dans la liste"); renderBadges(); return; }
      if (a === "eat" || a === "throw") {
        state.stats[a === "eat" ? "consumed" : "thrown"]++;
        if (i.qty > 1) i.qty--; else removeItem(i.id);
        save(); closeSheet(); render();
        if (a === "eat") { toast("😋 Bon appétit ! Zéro gaspi"); burst(["💚", "✨", "😋"]); }
        else toast("🗑️ Noté, on fera mieux la prochaine fois");
        return;
      }
      if (a === "del") { removeItem(i.id); save(); closeSheet(); render(); toast("Aliment retiré"); }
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
          <div class="field"><label for="r-serv">Personnes</label><input id="r-serv" inputmode="numeric" placeholder="4" maxlength="10" value="${esc(draft.servings || "")}"></div>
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
      let rec = existing;
      if (existing) Object.assign(existing, draft);
      else { rec = { ...draft, id: uid(), createdAt: Date.now() }; state.recipes.push(rec); }
      // Liaison bidirectionnelle avec le frigo
      state.items.forEach(i => {
        i.recipeIds = (i.recipeIds || []).filter(r => r !== rec.id);
        if (linkedNow.has(i.id)) i.recipeIds.push(rec.id);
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
    openSheet(`${head(`<span style="font-size:1rem;color:var(--ink-soft)">Recette</span>`)}
      <div class="detail-cover" style="background:${pastelFor(r.name)}">${visual(r)}</div>
      <h2 style="font-size:1.6rem">${esc(r.name)}</h2>
      <div class="meta-row">
        ${r.time ? `<span>⏱️ ${esc(r.time)}</span>` : ""}${r.servings ? `<span>👥 ${esc(r.servings)} pers.</span>` : ""}
        <span>${a.ready ? "✅ Faisable maintenant" : a.total ? `🧊 ${a.have}/${a.total} au frigo` : "📝 Sans ingrédients"}</span>
      </div>
      ${a.urgent.length ? `<p class="hint" style="font-size:.88rem;color:#A57900">⏳ Parfait pour sauver : ${a.urgent.map(i => esc(i.name)).join(", ")}</p>` : ""}

      ${a.total ? `<div class="section-title"><h2>🥕 Ingrédients</h2></div>
      <ul class="ing-list">${a.ings.map(x => `<li class="${x.item ? "have" : "miss"}">${x.item ? "✅" : "⭕"} ${esc(x.line)}
        ${x.item ? `<small>${daysLabel(x.item)}</small>` : `<small>à acheter</small>`}</li>`).join("")}</ul>` : ""}

      ${extraLinked.length ? `<div class="section-title"><h2>🧊 Aliments liés du frigo</h2></div>
      <div class="list">${extraLinked.map((i, n) => itemRow(i, n)).join("")}</div>` : ""}

      ${steps.length ? `<div class="section-title"><h2>👩‍🍳 Préparation</h2></div>
      <ol class="steps">${steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}

      <div class="btn-row" style="margin-top:22px">
        <button class="btn btn-pink" data-r-act="fav">${r.fav ? "💔 Retirer favori" : "💖 Favori"}</button>
        <button class="btn btn-lav" data-r-act="edit">✏️ Modifier</button>
        ${missing.length ? `<button class="btn btn-lemon" style="grid-column:1/-1" data-r-act="shop">🛒 Ajouter les ${missing.length} manquants aux courses</button>` : ""}
        ${a.have || a.linked.length ? `<button class="btn btn-mint" style="grid-column:1/-1" data-r-act="cook">🍳 Je l'ai cuisinée (retirer du frigo)</button>` : ""}
      </div>
      <button class="btn btn-danger btn-block" style="margin-top:10px" data-r-act="del">Supprimer la recette</button>`);

    body.querySelectorAll("[data-item]").forEach(el => el.addEventListener("click", ev => { ev.stopPropagation(); openItemDetail(el.dataset.item); }));
    body.querySelectorAll("[data-r-act]").forEach(b => b.addEventListener("click", () => {
      const act = b.dataset.rAct;
      if (act === "edit") return openRecipeForm(r.id);
      if (act === "fav") { r.fav = !r.fav; save(); render(); openRecipeDetail(r.id); if (r.fav) burst(["💖"]); return; }
      if (act === "shop") {
        const n = missing.filter(x => addToShopping(x.line)).length;
        renderBadges(); toast(n ? `🛒 ${plural(n, "article ajouté", "articles ajoutés")}` : "Déjà dans ta liste"); return;
      }
      if (act === "cook") {
        const used = new Set([...a.ings.filter(x => x.item).map(x => x.item.id), ...a.linked.map(i => i.id)]);
        used.forEach(iid => { const it = itemById(iid); if (!it) return; state.stats.consumed++; if (it.qty > 1) it.qty--; else removeItem(iid); });
        save(); closeSheet(); render(); toast(`🍳 Miam ! ${plural(used.size, "aliment utilisé", "aliments utilisés")}`); burst(["🍳", "😋", "✨"]); return;
      }
      if (act === "del") {
        if (!confirmInline(b, "Confirmer la suppression ?")) return;
        state.recipes = state.recipes.filter(x => x.id !== r.id);
        state.items.forEach(i => i.recipeIds = (i.recipeIds || []).filter(x => x !== r.id));
        save(); closeSheet(); render(); toast("Recette supprimée");
      }
    }));
  }

  // Confirmation en 2 appuis (pas de boîte de dialogue native)
  function confirmInline(btn, label) {
    if (btn.dataset.armed) return true;
    btn.dataset.armed = "1"; const old = btn.textContent; btn.textContent = label;
    setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armed; btn.textContent = old; } }, 3000);
    return false;
  }

  /* ---------- Réglages ---------- */
  $("#btn-settings").addEventListener("click", () => {
    openSheet(`${head("Réglages")}
      <div class="settings-list">
        <button class="btn btn-soft" data-s="export">💾 Sauvegarder mes données (fichier)</button>
        <label class="btn btn-soft">📥 Restaurer une sauvegarde<input type="file" accept="application/json,.json" id="import-file" hidden></label>
        <button class="btn btn-soft" data-s="demo">🎁 Ajouter des exemples</button>
        <button class="btn btn-soft" data-s="stats">♻️ Remettre le score anti-gaspi à zéro</button>
        <button class="btn btn-danger" data-s="reset">🧨 Tout effacer</button>
      </div>
      <p class="hint" style="margin-top:16px;line-height:1.5">Tes données restent sur ton téléphone. Pour installer l'app : dans Safari, touche <b>Partager</b> puis <b>Sur l'écran d'accueil</b>.</p>`);
    body.querySelectorAll("[data-s]").forEach(b => b.addEventListener("click", () => {
      const s = b.dataset.s;
      if (s === "export") exportData();
      if (s === "demo") { loadDemo(); closeSheet(); }
      if (s === "stats") { if (!confirmInline(b, "Appuie encore pour confirmer")) return; state.stats = { consumed: 0, thrown: 0 }; save(); render(); closeSheet(); toast("Score remis à zéro"); }
      if (s === "reset") { if (!confirmInline(b, "Appuie encore pour tout effacer")) return; state = blank(); save(); closeSheet(); render(); toast("Tout est effacé 🧽"); }
    }));
    $("#import-file").addEventListener("change", e => {
      const f = e.target.files[0]; if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try { const d = JSON.parse(rd.result); if (!Array.isArray(d.items)) throw 0; state = Object.assign(blank(), d); save(); closeSheet(); render(); toast("📥 Données restaurées"); }
        catch { toast("Fichier invalide"); }
      };
      rd.readAsText(f);
    });
  });
  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = `mon-frigo-${todayISO()}.json`; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000); toast("💾 Sauvegarde téléchargée");
  }

  /* ---------- Exemples ---------- */
  function loadDemo() {
    const r1 = { id: uid(), name: "Gratin de courgettes", emoji: "🥘", photo: null, time: "45 min", servings: "4", fav: true, createdAt: Date.now(),
      ingredients: ["3 courgettes", "150 g de fromage râpé", "2 œufs", "20 cl de crème"], steps: "Préchauffer le four à 180°C\nCouper les courgettes en rondelles\nMélanger œufs et crème, verser sur les courgettes\nParsemer de fromage et enfourner 35 min" };
    const r2 = { id: uid(), name: "Smoothie fraise banane", emoji: "🥤", photo: null, time: "5 min", servings: "2", fav: false, createdAt: Date.now() - 1,
      ingredients: ["1 banane", "200 g de fraises", "25 cl de lait", "1 yaourt"], steps: "Tout mettre dans le blender\nMixer 1 minute et servir bien frais" };
    const r3 = { id: uid(), name: "Pâtes carbonara", emoji: "🍝", photo: null, time: "20 min", servings: "2", fav: false, createdAt: Date.now() - 2,
      ingredients: ["250 g de pâtes", "150 g de lardons", "2 œufs", "Parmesan"], steps: "Cuire les pâtes\nFaire dorer les lardons\nMélanger œufs et parmesan hors du feu" };
    const it = (name, emoji, d, zone, category, qty = 1, rec = []) => ({ id: uid(), name, emoji, photo: null, expiry: d === null ? null : addDays(d), qty, zone, category, recipeIds: rec, addedAt: Date.now() });
    state.recipes.push(r1, r2, r3);
    state.items.push(
      it("Courgette", "🥒", 2, "veg", "legumes", 3, [r1.id]), it("Fraises", "🍓", 1, "shelf", "fruits", 1, [r2.id]),
      it("Œufs", "🥚", 12, "shelf", "laitier", 6), it("Lait", "🥛", 5, "shelf", "laitier"),
      it("Crème", "🥛", 0, "shelf", "laitier", 1, [r1.id]), it("Yaourt", "🥣", -1, "shelf", "laitier", 2),
      it("Lardons", "🥓", 4, "shelf", "viande", 1, [r3.id]), it("Banane", "🍌", 3, "shelf", "fruits", 2),
      it("Carotte", "🥕", 9, "veg", "legumes", 4), it("Glace vanille", "🍨", 90, "freezer", "autre"),
      it("Petits pois", "🫛", 120, "freezer", "legumes"), it("Moutarde", "🫙", null, "shelf", "sauce"),
    );
    addToShopping("Parmesan"); addToShopping("Pâtes");
    save(); render(); toast("🎁 Exemples ajoutés !"); burst(["🍓", "🥕", "🧀", "✨"]);
  }

  /* ---------- Feedback ---------- */
  let toastT;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2200);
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
  // Rafraîchit les jours restants au retour sur l'app
  document.addEventListener("visibilitychange", () => { if (!document.hidden) render(); });
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
  render();
})();
