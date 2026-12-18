/* Cerveau public — graphe de connaissances de Sasha Marie te Rehorst.
   Le graphe vient de brain-data.json, régénéré par tools/brain-sync.py (git + mémoire). */
(() => {
  const LANG = (document.documentElement.lang || "fr").toLowerCase().startsWith("en") ? "en" : "fr";
  const T = {
    fr: { nodes: "neurones", growth: "dernière pousse", since: "en ligne depuis", updated: "maj", close: "fermer" },
    en: { nodes: "neurons", growth: "last growth", since: "online since", updated: "updated", close: "close" },
  }[LANG];

  const GROUPS = {
    root:     { fr: "identité",   en: "identity",    color: "#ffffff", at: [0.50, 0.50] },
    me:       { fr: "moi",         en: "me",           color: "#fb923c", at: [0.15, 0.50] },
    soft:     { fr: "savoir-être", en: "soft skills", color: "#f472b6", at: [0.50, 0.90] },
    study:    { fr: "formation",  en: "education",   color: "#e2e8f0", at: [0.50, 0.10] },
    systems:  { fr: "systèmes",   en: "systems",     color: "#4ade80", at: [0.16, 0.32] },
    network:  { fr: "réseaux",    en: "networks",    color: "#38bdf8", at: [0.84, 0.32] },
    dev:      { fr: "dev",        en: "dev",         color: "#fbbf24", at: [0.18, 0.74] },
    projects: { fr: "projets",    en: "projects",    color: "#c084fc", at: [0.82, 0.74] },
  };

  // Le graphe est chargé depuis brain-data.json, régénéré par tools/brain-sync.py.
  function boot(NODES, LINKS, UPDATED) {
    const canvas = document.getElementById("brain");
    const panel = document.getElementById("brain-panel");
    const legend = document.getElementById("brain-legend");
    const stats = document.getElementById("brain-stats");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0, H = 0, dpr = 1, hover = null, selected = null, filter = null;
    let field = { x0: 60, y0: 220, x1: 900, y1: 500 };

    const nodes = NODES.map(n => ({ ...n, x: 0, y: 0, vx: 0, vy: 0, r: 8, deg: 0 }));
    const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
    const edges = LINKS.filter(([a, b]) => byId[a] && byId[b]).map(([a, b]) => ({ a: byId[a], b: byId[b] }));
    edges.forEach(e => { e.a.deg++; e.b.deg++; });
    nodes.forEach(n => { n.r = n.g === "root" ? 15 : 6 + Math.min(4, n.deg * 0.6) + (n.g === "me" ? 1.5 : 0); });

    function anchor(n) {
      const a = GROUPS[n.g].at;
      return { x: field.x0 + a[0] * (field.x1 - field.x0), y: field.y0 + a[1] * (field.y1 - field.y0) };
  }

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const head = document.querySelector(".head");
    const top = (head ? head.getBoundingClientRect().bottom : 170) + 10;
    const lg = legend.getBoundingClientRect();
    const bottom = lg.height ? lg.top - 10 : H - 74;
    field = { x0: 60, y0: top, x1: W - 60, y1: Math.max(top + 120, bottom) };
    if (field.y1 < field.y0 + 120) field.y1 = field.y0 + 120;
    for (const n of nodes) {
      if (!n.placed) { const p = anchor(n); n.x = p.x + (Math.random() - 0.5) * 60; n.y = p.y + (Math.random() - 0.5) * 60; n.placed = true; }
      else { n.x = Math.min(field.x1, Math.max(field.x0, n.x)); n.y = Math.min(field.y1, Math.max(field.y0, n.y)); }
    }
  }

  function step() {
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        let dx = b.x - a.x, dy = b.y - a.y;
        let d2 = dx * dx + dy * dy;
        if (d2 < 64) { d2 = 64; }
        const d = Math.sqrt(d2);
        const f = Math.min(2.4, 4200 / d2);
        a.vx -= (dx / d) * f; a.vy -= (dy / d) * f;
        b.vx += (dx / d) * f; b.vy += (dy / d) * f;
      }
    }
    for (const e of edges) {
      const { a, b } = e;
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      const target = a.g === b.g ? 84 : 150;
      const f = Math.max(-3, Math.min(3, (d - target) * 0.014));
      a.vx += (dx / d) * f; a.vy += (dy / d) * f;
      b.vx -= (dx / d) * f; b.vy -= (dy / d) * f;
    }
    for (const n of nodes) {
      const p = anchor(n);
      n.vx += (p.x - n.x) * 0.028;
      n.vy += (p.y - n.y) * 0.028;
      n.vx *= 0.82; n.vy *= 0.82;
      n.x += n.vx; n.y += n.vy;
      n.x = Math.min(field.x1, Math.max(field.x0, n.x));
      n.y = Math.min(field.y1, Math.max(field.y0, n.y));
    }
  }

  function settle(times) { for (let i = 0; i < times; i++) step(); }

  function neighbors(n) {
    const s = new Set([n.id]);
    for (const e of edges) { if (e.a.id === n.id) s.add(e.b.id); if (e.b.id === n.id) s.add(e.a.id); }
    return s;
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const active = selected || hover;
    const hot = active ? neighbors(active) : null;
    const dim = (n) => (filter && n.g !== filter && n.g !== "root") || (hot && !hot.has(n.id));

    for (const e of edges) {
      const linked = active && (e.a.id === active.id || e.b.id === active.id);
      const on = !active || (hot.has(e.a.id) && hot.has(e.b.id));
      ctx.strokeStyle = linked ? GROUPS[e.a.g].color : on ? "rgba(120,150,180,.28)" : "rgba(120,150,180,.07)";
      ctx.globalAlpha = linked ? 0.6 : 1;
      ctx.lineWidth = linked ? 1.6 : 1;
      ctx.beginPath(); ctx.moveTo(e.a.x, e.a.y); ctx.lineTo(e.b.x, e.b.y); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    for (const n of nodes) {
      const g = GROUPS[n.g];
      const d = dim(n);
      ctx.globalAlpha = d ? 0.16 : 1;
      const glow = ctx.createRadialGradient(n.x, n.y, 1, n.x, n.y, n.r * 3.2);
      glow.addColorStop(0, g.color + "bb");
      glow.addColorStop(1, "transparent");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r * 3.2, 0, 7); ctx.fill();
      ctx.fillStyle = g.color;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 7); ctx.fill();
      ctx.fillStyle = "#070b10";
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r * 0.42, 0, 7); ctx.fill();
      ctx.globalAlpha = d ? 0.12 : 1;
      if (n.deg > 4 || n.g === "root" || n.g === "me" || n === active || (hot && hot.has(n.id))) {
        ctx.fillStyle = "rgba(219,228,238,.94)";
        ctx.font = '11px ui-monospace, Menlo, Consolas, monospace';
        ctx.textAlign = "center";
        ctx.fillText(n.label[LANG], n.x, n.y + n.r + 14);
      }
      ctx.globalAlpha = 1;
    }
  }

  function nearest(mx, my) {
    let best = null, bd = 28;
    for (const n of nodes) {
      const d = Math.hypot(n.x - mx, n.y - my);
      if (d < Math.max(bd, n.r + 9)) { best = n; bd = d; }
    }
    return best;
  }

  function openPanel(n) {
    selected = n;
    const g = GROUPS[n.g];
    panel.innerHTML =
      '<button class="x" aria-label="' + T.close + '">&times;</button>' +
      '<p class="k" style="color:' + g.color + '">$ ' + g[LANG] + "</p>" +
      "<h2>" + n.label[LANG] + "</h2>" +
      '<p class="d">' + (n.desc[LANG] || "") + "</p>" +
      (n.tags.length ? '<div class="tags">' + n.tags.map(t => '<span class="tag">' + t + "</span>").join("") + "</div>" : "") +
      (n.links.length ? '<div class="links">' + n.links.map(([h, l]) => '<a href="' + h + '" target="_blank" rel="noopener">' + l + " &#8599;</a>").join("") + "</div>" : "") +
      '<p class="since">' + T.since + " " + n.since + (n.updated && n.updated !== n.since ? " · " + T.updated + " " + n.updated : "") + "</p>";
    panel.classList.add("on");
    panel.querySelector(".x").onclick = () => { panel.classList.remove("on"); selected = null; draw(); };
    draw();
  }

  canvas.addEventListener("pointermove", (ev) => {
    const r = canvas.getBoundingClientRect();
    const n = nearest(ev.clientX - r.left, ev.clientY - r.top);
    if (n !== hover) { hover = n; canvas.style.cursor = n ? "pointer" : "default"; draw(); }
  });
  canvas.addEventListener("pointerleave", () => { hover = null; draw(); });
  canvas.addEventListener("pointerdown", (ev) => {
    const r = canvas.getBoundingClientRect();
    const n = nearest(ev.clientX - r.left, ev.clientY - r.top);
    if (n) openPanel(n);
  });
  canvas.addEventListener("touchstart", (ev) => {
    const t = ev.touches[0], r = canvas.getBoundingClientRect();
    const n = nearest(t.clientX - r.left, t.clientY - r.top);
    if (n) { openPanel(n); ev.preventDefault(); }
  }, { passive: false });

  function buildLegend() {
    legend.innerHTML = Object.keys(GROUPS).map(k => '<button data-g="' + k + '" style="--c:' + GROUPS[k].color + '"><i></i>' + GROUPS[k][LANG] + "</button>").join("");
    legend.querySelectorAll("button").forEach(b => {
      b.onclick = () => {
        filter = filter === b.dataset.g ? null : b.dataset.g;
        legend.querySelectorAll("button").forEach(x => x.classList.toggle("on", x.dataset.g === filter));
        draw();
      };
    });
  }

  function buildStats() {
    const newest = UPDATED || NODES.reduce((a, n) => (n.since > a ? n.since : a), "0000-00-00");
    stats.innerHTML = "<span><b>" + NODES.length + "</b> " + T.nodes + "</span><span>" + T.growth + " <b>" + newest + "</b></span>";
  }

  function tick() { step(); step(); draw(); if (!reduce) requestAnimationFrame(tick); }

  addEventListener("resize", () => { resize(); if (reduce) { settle(120); draw(); } });
  resize(); buildLegend(); buildStats();
  settle(reduce ? 500 : 220);
  draw();
  const deep = decodeURIComponent((location.hash || "").slice(1));
  if (deep && byId[deep]) openPanel(byId[deep]);
  if (!reduce) requestAnimationFrame(tick);
  }

  /* Le graphe est chargé depuis brain-data.json, régénéré par tools/brain-sync.py. */
  fetch("/brain-data.json?v=" + Math.round(Date.now() / 60000), { cache: "no-store" })
    .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then((d) => boot(d.nodes || [], d.links || [], d.updated))
    .catch(() => { const el = document.getElementById("brain-stats"); if (el) el.textContent = LANG === "en" ? "graph unavailable" : "graphe indisponible"; });
})();
