/* Cerveau public — graphe de connaissances de Sasha Marie te Rehorst.
   FR/EN. Pour faire grandir le cerveau : un objet dans NODES + une ligne dans LINKS. */
(() => {
  const LANG = (document.documentElement.lang || "fr").toLowerCase().startsWith("en") ? "en" : "fr";
  const T = {
    fr: { nodes: "neurones", growth: "dernière pousse", since: "en ligne depuis", close: "fermer" },
    en: { nodes: "neurons", growth: "last growth", since: "online since", close: "close" },
  }[LANG];

  const GROUPS = {
    root:     { fr: "identité",   en: "identity",    color: "#ffffff", at: [0.50, 0.50] },
    study:    { fr: "formation",  en: "education",   color: "#e2e8f0", at: [0.50, 0.10] },
    systems:  { fr: "systèmes",   en: "systems",     color: "#4ade80", at: [0.16, 0.32] },
    network:  { fr: "réseaux",    en: "networks",    color: "#38bdf8", at: [0.84, 0.32] },
    dev:      { fr: "dev",        en: "dev",         color: "#fbbf24", at: [0.18, 0.74] },
    projects: { fr: "projets",    en: "projects",    color: "#c084fc", at: [0.82, 0.74] },
    soft:     { fr: "savoir-être", en: "soft skills", color: "#f472b6", at: [0.50, 0.90] },
  };

  const N = (id, g, fr, en, descFr, descEn, links, since, tags) => ({ id, g, label: { fr, en }, desc: { fr: descFr, en: descEn }, links: links || [], since, tags: tags || [] });

  const NODES = [
    N("sasha", "root", "Sasha", "Sasha",
      "Sasha Marie te Rehorst — étudiante en informatique, systèmes et réseaux. Ce cerveau est ma façon de me présenter : chaque neurone est un projet, une compétence ou une étape, relié aux autres.",
      "Sasha Marie te Rehorst — computing student, systems and networks. This brain is how I introduce myself: every neuron is a project, a skill or a step, wired to the others.",
      [["/portfolio.html", "portfolio"], ["/CV-Sasha-Marie-te-Rehorst-2027.pdf", "CV"]], "2026-12-18", []),
    N("contact", "root", "Contact", "Contact",
      "Une question, une alternance à proposer ? Écris-moi, je réponds vite.",
      "A question, a work-study offer? Write to me, I answer fast.",
      [["/portfolio.html#contact", "portfolio / contact"]], "2026-12-18", []),

    N("ciel", "study", "BTS CIEL", "BTS CIEL (French HND)",
      "BTS Informatique et Réseaux : systèmes, réseaux, développement d'applications. Projets en C et C++ (CTris, SporeSimulation).",
      "French two-year degree in IT and networks: systems, networking, app development. C and C++ projects (CTris, SporeSimulation).",
      [], "2026-12-18", ["formation"]),
    N("ats", "study", "Prépa ATS", "ATS prep",
      "Préparation au parcours d'ingénieur, en cours. Objectif : une formation en alternance dans les systèmes et réseaux.",
      "Engineering-track preparation, in progress. Goal: a work-study degree in systems and networks.",
      [], "2026-12-18", ["formation", "en cours"]),
    N("alt2027", "study", "Alternance 2027", "Work-study 2027",
      "Recherche une alternance pour septembre 2027 : administration systèmes et réseaux, infrastructure, cybersécurité, région toulousaine.",
      "Looking for a September 2027 work-study placement: systems and network administration, infrastructure, cybersecurity, Toulouse area.",
      [["mailto:contact@sasha-marieterehorst.me", "e-mail"]], "2026-12-18", ["objectif"]),

    N("arch", "systems", "Arch / CachyOS", "Arch / CachyOS",
      "Mon poste quotidien : Arch Linux et CachyOS, tenus à jour, scriptés, avec timers systemd pour que rien ne tombe.",
      "My daily driver: Arch Linux and CachyOS, kept current, scripted, with systemd timers so nothing goes down.",
      [], "2026-12-18", ["Linux"]),
    N("nixos", "systems", "NixOS", "NixOS",
      "Environnements reproductibles : une configuration déclarée, reconstruite à l'identique à chaque fois.",
      "Reproducible environments: one declared config, rebuilt identically every time.",
      [], "2026-12-18", ["Linux", "déclaratif"]),
    N("aur", "systems", "Packaging AUR", "AUR packaging",
      "Je maintiens des paquets Arch (PKGBUILD, publication AUR) construits automatiquement depuis les dépôts amont.",
      "I maintain Arch packages (PKGBUILD, AUR publishing) built automatically from upstream repos.",
      [["https://aur.archlinux.org/packages/opencode-git", "AUR"]], "2026-12-18", ["PKGBUILD"]),
    N("systemd", "systems", "systemd", "systemd",
      "Services, timers, watchdogs et anti-veille : l'infrastructure qui tourne toute seule, vérifiée par des logs.",
      "Services, timers, watchdogs and anti-sleep units: infrastructure that runs itself, proven by logs.",
      [], "2026-12-18", ["automatisation"]),
    N("hardening", "systems", "Durcissement", "Hardening",
      "Durcissement SSH et système : moindre privilège, mises à jour suivies, exposition minimale.",
      "SSH and system hardening: least privilege, tracked updates, minimal exposure.",
      [], "2026-12-18", ["sécurité"]),

    N("tailscale", "network", "Tailscale", "Tailscale",
      "Maillage privé entre mes machines et mon téléphone, joignable partout sans ouvrir de ports.",
      "Private mesh between my machines and my phone, reachable anywhere without opening ports.",
      [], "2026-12-18", ["VPN"]),
    N("vpn", "network", "VPN perso", "Personal VPN",
      "Xray VLESS+Reality et Hysteria2, servi à mon téléphone : accès distant permanent, testé et surveillé.",
      "Xray VLESS+Reality and Hysteria2, served to my phone: permanent remote access, tested and monitored.",
      [], "2026-12-18", ["Xray", "Hysteria2"]),
    N("nextcloud", "network", "Nextcloud", "Nextcloud",
      "Auto-hébergement de mes fichiers et calendriers sur mon propre serveur.",
      "Self-hosted files and calendars on my own server.",
      [], "2026-12-18", ["auto-hébergement"]),
    N("wsus", "network", "Diagnostic WSUS", "WSUS diagnosis",
      "Stage Sensitive Lab : cascade de mises à jour WSUS défaillante, diagnostiquée jusqu'à la panne racine.",
      "Sensitive Lab internship: a broken WSUS update cascade, diagnosed down to the root cause.",
      [], "2026-12-18", ["Windows Server", "stage"]),

    N("c", "dev", "C", "C",
      "Programmation système et jeux, de façon modulaire : Tetris en C pour le BTS.",
      "Systems and game programming, modular style: Tetris in C for my degree.",
      [["https://github.com/SashaMTR/CTris", "CTris"]], "2026-12-18", ["C"]),
    N("cpp", "dev", "C++20 / SFML", "C++20 / SFML",
      "Simulation d'écosystème 2D où des créatures évoluent et survivent.",
      "2D ecosystem simulation where creatures evolve and survive.",
      [["https://github.com/SashaMTR/SporeSimulation", "SporeSimulation"]], "2026-12-18", ["C++"]),
    N("qml", "dev", "QML / Quickshell", "QML / Quickshell",
      "Shell de bureau entièrement personnalisé, réglable depuis sa propre application de paramètres.",
      "Fully custom desktop shell, configurable from its own settings app.",
      [["https://github.com/SashaMTR/lyne-dots", "lyne-dots"]], "2026-12-18", ["QML"]),
    N("bash", "dev", "Bash", "Bash",
      "Scripts du quotidien : builds, sauvegardes, bump de version, surveillance.",
      "Everyday scripts: builds, backups, version bumps, monitoring.",
      [], "2026-12-18", ["scripting"]),
    N("git", "dev", "Git", "Git",
      "Versionnement au quotidien, commits courts en anglais, historique propre.",
      "Daily version control, short English commits, clean history.",
      [["https://github.com/SashaMTR", "GitHub"]], "2026-12-18", ["Git"]),
    N("ci", "dev", "GitHub Actions", "GitHub Actions",
      "Pipelines CI : détection de commits amont, build en conteneur propre, release et publication automatique.",
      "CI pipelines: upstream commit detection, clean container builds, automatic release and publishing.",
      [], "2026-12-18", ["CI/CD"]),

    N("opencode-git", "projects", "opencode-git", "opencode-git",
      "Paquet AUR d'OpenCode construit depuis la branche dev amont : bump automatique, build isolé, publication du binaire.",
      "AUR package of OpenCode built from the upstream dev branch: automatic bump, isolated build, binary publishing.",
      [["https://github.com/SashaMTR/opencode-git", "GitHub"], ["https://aur.archlinux.org/packages/opencode-git", "AUR"]], "2026-12-18", ["AUR", "CI"]),
    N("opencode-desktop", "projects", "opencode-desktop", "opencode-desktop",
      "Paquet AUR du client desktop OpenCode, reconstruit après son import dans le monorepo amont.",
      "AUR package of the OpenCode desktop client, rebuilt after it moved into the upstream monorepo.",
      [["https://github.com/SashaMTR/opencode-desktop", "GitHub"], ["https://aur.archlinux.org/packages/opencode-desktop-git", "AUR"]], "2026-12-18", ["AUR"]),
    N("lyne-dots", "projects", "lyne-dots", "lyne-dots",
      "Bureau Hyprland sur mesure pour Arch : barres, widgets, thème, tout réglable dans l'app.",
      "Custom Hyprland desktop for Arch: bars, widgets, theme, all configurable in-app.",
      [["https://github.com/SashaMTR/lyne-dots", "GitHub"]], "2026-12-18", ["Hyprland"]),
    N("spore", "projects", "SporeSimulation", "SporeSimulation",
      "Écosystème artificiel en C++20 / SFML 3 : des créatures évoluent et survivent.",
      "Artificial ecosystem in C++20 / SFML 3: creatures evolve and survive.",
      [["https://github.com/SashaMTR/SporeSimulation", "GitHub"]], "2026-12-18", ["C++"]),
    N("ctris", "projects", "CTris", "CTris",
      "Tetris écrit en C, modulaire et structuré, projet du BTS CIEL.",
      "Tetris written in C, modular and structured, a BTS CIEL project.",
      [["https://github.com/SashaMTR/CTris", "GitHub"]], "2026-12-18", ["C"]),
    N("homelab", "projects", "homelab", "homelab",
      "Infrastructure personnelle documentée publiquement : poste, serveur auto-hébergé, accès distant permanent.",
      "Publicly documented personal infrastructure: workstation, self-hosted server, permanent remote access.",
      [["https://github.com/SashaMTR/homelab", "GitHub"]], "2026-12-18", ["infra"]),
    N("site", "projects", "site", "website",
      "Ce site : terminal, statique, bilingue, servi depuis un petit serveur maison synchronisé par git.",
      "This site: terminal style, static, bilingual, served from a small home server synced by git.",
      [["/portfolio.html", "portfolio"]], "2026-12-18", ["HTML", "CSS"]),
    N("librairie", "projects", "Infrastructure librairie", "Bookshop infrastructure",
      "Projet de groupe BTS : mise en place et administration de l'infrastructure d'une librairie indépendante — poste, réseau, services, au quotidien.",
      "BTS group project: setting up and running the IT infrastructure of an independent bookshop — workstation, network, services, day to day.",
      [], "2026-12-18", ["BTS", "Scrum"]),

    N("scrum", "soft", "Chef de groupe", "Team lead",
      "Projet de groupe BTS : j'organisais les tâches selon les préférences de chacun, méthode Scrum, suivi sur Jira.",
      "BTS group project: I organised tasks around each person's preferences, Scrum method, tracked in Jira.",
      [], "2026-12-18", ["Scrum", "Jira"]),
    N("curiosity", "soft", "Curiosité", "Curiosity",
      "Je comprends un système en le cassant et en le reconstruisant : c'est comme ça que je suis arrivée au packaging, aux VPN et à l'auto-hébergement.",
      "I understand a system by breaking it and rebuilding it: that is how I got into packaging, VPNs and self-hosting.",
      [], "2026-12-18", ["apprentissage"]),
  ];

  const LINKS = [
    ["sasha","ciel"],["sasha","ats"],["sasha","alt2027"],["sasha","contact"],["sasha","curiosity"],["sasha","scrum"],
    ["ciel","ctris"],["ciel","spore"],["ats","alt2027"],
    ["sasha","arch"],["sasha","nixos"],["arch","aur"],["arch","systemd"],["arch","hardening"],["nixos","hardening"],
    ["sasha","tailscale"],["sasha","vpn"],["sasha","nextcloud"],["vpn","hardening"],["tailscale","homelab"],["nextcloud","homelab"],
    ["sasha","c"],["sasha","cpp"],["sasha","qml"],["sasha","bash"],["sasha","git"],["git","ci"],["bash","systemd"],
    ["ci","opencode-git"],["ci","opencode-desktop"],["aur","opencode-git"],["aur","opencode-desktop"],
    ["qml","lyne-dots"],["cpp","spore"],["c","ctris"],
    ["homelab","arch"],["homelab","vpn"],["site","homelab"],["site","git"],
    ["opencode-git","git"],["opencode-desktop","git"],["lyne-dots","arch"],["opencode-desktop","arch"],
    ["wsus","hardening"],["wsus","sasha"],
    ["scrum","librairie"],["librairie","sasha"],
    ["curiosity","aur"],["curiosity","vpn"],["curiosity","ci"],
  ];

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
  nodes.forEach(n => { n.r = n.g === "root" ? 15 : 6 + Math.min(4, n.deg * 0.6); });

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
      if (n.deg > 4 || n.g === "root" || n === active || (hot && hot.has(n.id))) {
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
      '<p class="since">' + T.since + " " + n.since + "</p>";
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
    const newest = NODES.reduce((a, n) => (n.since > a ? n.since : a), "0000-00-00");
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
})();
