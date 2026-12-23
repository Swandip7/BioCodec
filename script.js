/* ========= CONFIG ========= */
const SOCIAL = { scholar: "", github: "", linkedin: "", kaggle: "" };

const FORMS = {
  join: {
    action: "https://docs.google.com/forms/d/e/1FAIpQLSenhO3k970tWt5eHss4Q-NCgcbh70y2c-qZspPocf8Ru6Y1qw/formResponse",
    entries: {
      name: "entry.647239256",
      email: "entry.1837406363",
      affiliation: "entry.2025629795",
      role: "entry.14897761",
      interests: "entry.1780264076",
      message: "entry.1704437572"
    }
  },
  contact: {
    action: "https://docs.google.com/forms/d/e/YOUR_CONTACT_FORM_ID/formResponse",
    entries: { name: "entry.0000000011", email: "entry.0000000012", message: "entry.0000000013" }
  }
};

/* ========= DATA =========
   Publications, people and projects now live in the /data folder
   (data/publications.json, data/people.json, data/projects.json)
   and are edited from the website at /admin. */
const LABEL = { J: "Journal", C: "Conf.", P: "Preprint", U: "Review" };

/* ========= HELPERS ========= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const E = s => esc(String(s ?? ""));
const loadJSON = url => fetch(url, { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(url); return r.json(); });
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

const yrEl = $("#yr"); if (yrEl) yrEl.textContent = new Date().getFullYear();

/* ========= NAV BURGER ========= */
const burger = $(".burger"), links = $("#links");
if (burger && links) {
  burger.addEventListener("click", () => { const o = links.classList.toggle("open"); burger.setAttribute("aria-expanded", o); });
  links.addEventListener("click", e => { if (e.target.closest("a")) { links.classList.remove("open"); burger.setAttribute("aria-expanded", false); } });
}

/* ========= MENU: About lives on Home, Projects live on Research (safety net for cached pages) ========= */
$$('#links a[href="about.html"], #links a[href="projects.html"]').forEach(a => a.remove());

/* ========= SOCIAL LINKS ========= */
$$("[data-link]").forEach(a => { const u = SOCIAL[a.dataset.link]; if (u) { a.href = u; a.target = "_blank"; a.rel = "noopener"; } else a.remove(); });

/* ========= PUBLICATIONS ========= */
const pubs = $("#pubs");
if (pubs) {
  let PUBS = [];
  const renderPubs = (f = "all") => {
    pubs.innerHTML = PUBS.filter(p => f === "all" || p.type === f).map((p, i) =>
            `<li class="glass" style="animation-delay:${i * 60}ms"><span class="tag ${E(p.type)}">${E(LABEL[p.type] || "")}</span><h3>${E(p.title)}</h3><span class="m">${E(p.authors)}</span><span class="m">${E(p.venue)}${p.link ? ` · <a href="${E(p.link)}" target="_blank" rel="noopener" class="pub-link">Read</a>` : ""}</span></li>`
    ).join("");
  };
  loadJSON("data/publications.json")
    .then(d => { PUBS = d.items || []; renderPubs($(".chip.on")?.dataset.f || "all"); })
    .catch(() => { pubs.innerHTML = `<li class="glass"><h3>Publications could not be loaded. Please refresh the page.</h3></li>`; });
  $$(".chip").forEach(c => c.addEventListener("click", () => { $$(".chip").forEach(x => x.classList.remove("on")); c.classList.add("on"); renderPubs(c.dataset.f); }));
}

/* ========= PEOPLE ========= */
const peopleList = $("#people-list");
if (peopleList) {
  const GROUP_ORDER = ["Founder", "Faculty Advisors", "Graduate Researchers", "Undergraduate Researchers", "Collaborators", "Alumni"];
  const lines = t => E(t).split(/\r?\n/).map(s => s.trim()).filter(Boolean).join("<br>");
  const card = p => {
    const cls = p.affiliation_style === false ? "person-meta" : "person-meta affiliation";
    const info = (p.details || []).filter(t => t && t.trim()).map(t => `<p class="${cls}">${lines(t)}</p>`).join("");
    const lk = (p.links || []).filter(l => l && l.url);
    return `<article class="person-card">` +
      (p.photo ? `<img class="person-photo" src="${E(p.photo)}" alt="${E(p.name)}">` : "") +
      `<div class="person-info"><h3>${E(p.name)}</h3>` +
      (p.role ? `<p class="person-meta role">${E(p.role)}</p>` : "") +
      info +
      (p.project ? `<span class="person-project">${E(p.project)}</span>` : "") +
      (lk.length ? `<p class="person-links">${lk.map(l => `<a href="${E(l.url)}" target="_blank" rel="noopener">${E(l.label)}</a>`).join("")}</p>` : "") +
      `</div></article>`;
  };
  loadJSON("data/people.json").then(d => {
    const all = d.members || [];
    const groups = [...GROUP_ORDER, ...new Set(all.map(m => m.group).filter(g => g && !GROUP_ORDER.includes(g)))];
    peopleList.innerHTML = groups.map(g => {
      const m = all.filter(x => x.group === g);
      return m.length ? `<div class="people-group"><h3 class="people-heading">${E(g)}</h3><div class="people-row">${m.map(card).join("")}</div></div>` : "";
    }).join("");
  }).catch(() => { peopleList.innerHTML = `<p class="sub">People could not be loaded. Please refresh the page.</p>`; });
}

/* ========= PROJECTS ========= */
const projList = $("#projects-list");
if (projList) {
  loadJSON("data/projects.json").then(d => {
    projList.innerHTML = (d.items || []).map(p =>
      `<article class="card glass proj-card"><h3>${E(p.title)}</h3>` +
      (p.status ? `<p class="proj-status">${E(p.status)}</p>` : "") +
      `<p>${E(p.description)}</p></article>`).join("");
  }).catch(() => { projList.innerHTML = `<p class="sub">Projects could not be loaded. Please refresh the page.</p>`; });
}

/* ========= PAGE TEXT (home, about, research, join, contact) =========
   The text already written in each HTML page is the fallback. If data/<page>.json
   loads, it replaces that text. Edit it from the website at /admin. */
const setText = (sel, v) => { const el = $(sel); if (el && typeof v === "string" && v.trim()) el.textContent = v.trim(); };
const setBtn = (sel, text, href) => { const a = $(sel); if (!a) return; if (text && text.trim()) a.textContent = text.trim(); if (href && href.trim()) a.setAttribute("href", href.trim()); };
const ICONS = {
  wave: '<svg viewBox="0 0 48 48"><path d="M2 26h8l4-14 6 28 5-20 4 6h17" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  check: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 25l7 7 13-15" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  heart: '<svg viewBox="0 0 48 48"><path d="M24 43C10 32 6 24 6 17a9 9 0 0 1 18-2 9 9 0 0 1 18 2c0 7-4 15-18 26z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>',
  attention: '<svg viewBox="0 0 48 48"><rect x="6" y="6" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><rect x="26" y="26" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M22 14h10v12M26 34H16V22" fill="none" stroke="currentColor" stroke-width="3"/></svg>',
  spark: '<svg viewBox="0 0 48 48"><path d="M24 4l5 15 15 5-15 5-5 15-5-15-15-5 15-5z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>'
};
const pageData = (sel, file, apply) => { if ($(sel)) loadJSON(file).then(apply).catch(() => { /* keep the text already in the HTML */ }); };

pageData("#home", "data/home.json", d => {
  setText(".hero .kicker", d.kicker);
  const spans = $$(".hero h1 span");
  [d.headline_1, d.headline_2, d.headline_highlight].forEach((v, i) => { if (spans[i] && v && v.trim()) spans[i].textContent = v.trim(); });
  setText(".hero .lead", d.lead);
  setBtn(".hero .actions .btn.primary", d.primary_button_text, d.primary_button_link);
  setBtn(".hero .actions .btn.ghost", d.secondary_button_text, d.secondary_button_link);
});

pageData("#about", "data/about.json", d => {
  const box = $("#about .about-text"); if (!box) return;
  setText("#about .about-text .sub", d.intro);
  $$("p:not(.sub)", box).forEach(p => p.remove());
  (d.paragraphs || []).filter(t => t && t.trim()).forEach(t => { const p = document.createElement("p"); p.textContent = t.trim(); box.appendChild(p); });
});

pageData("#research", "data/research.json", d => {
  setText("#research .sub", d.intro);
  const grid = $("#research .grid"); if (!grid || !(d.cards || []).length) return;
  grid.innerHTML = d.cards.map(c => `<article class="card glass">${ICONS[c.icon] || ICONS.spark}<h3>${E(c.title)}</h3>${c.question ? `<p style="font-style:italic;margin-bottom:.6rem">${E(c.question)}</p>` : ""}<p>${E(c.text)}</p></article>`).join("");
});

pageData("#join", "data/join.json", d => {
  setText("#join .sub", d.intro);
  setText("#join .roles-head", d.roles_heading);
  const ul = $("#join .roles"); if (!ul || !(d.roles || []).length) return;
  ul.innerHTML = d.roles.map(r => `<li class="glass"><h3>${E(r.title)}</h3><p>${E(r.description)}</p></li>`).join("");
});

pageData("#contact", "data/contact.json", d => {
  setText("#contact .sub", d.intro);
  const ul = $("#contact .contact-list"); if (!ul || !(d.items || []).length) return;
  ul.innerHTML = d.items.map(i => {
    const href = (i.link || "").trim();
    const ext = /^https?:/i.test(href) ? ` target="_blank" rel="noopener"` : "";
    const val = href ? `<a href="${E(href)}"${ext} class="contact-value">${E(i.value)}</a>` : `<span class="contact-value">${E(i.value)}</span>`;
    return `<li class="glass"><span class="contact-label">${E(i.label)}</span>${val}</li>`;
  }).join("");
});

/* ========= SCROLL REVEAL ========= */
const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); rv.unobserve(e.target); } }), { threshold: .12 });
$$("section:not(.hero) h2, section:not(.hero) .sub, .grid, .people, .pubs, .roles, .form, .about > *, .stats").forEach(el => { el.classList.add("rv"); rv.observe(el); });

/* ========= SIGNAL SCOPE ========= */
const cv = $("#wave");
if (cv) {
  const ctx = cv.getContext("2d");
  const noiseIn = $("#noise"), codecIn = $("#codec");
  const hrEl = $("#hr"), sqEl = $("#sq"), snrEl = $("#snr"), corrEl = $("#corr");

  let W, H, DPR;
  const size = () => { DPR = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); };
  size(); addEventListener("resize", size);

  const BPM = 72, PERIOD = 60 / BPM, SPEED = 120;
  const g = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
  const clean = t => { const p = ((t % PERIOD) + PERIOD) % PERIOD / PERIOD; return g(p, .2, .07) + .38 * g(p, .5, .09); };
  const motion = t => Math.sin(t * 2.3) * .55 + Math.sin(t * 5.1 + 1) * .35 + Math.sin(t * .7) * .4 + (Math.sin(t * 1.3) > .6 ? Math.sin(t * 17) * .5 : 0);
  const hash = x => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };
  const jitter = t => hash(Math.floor(t * 90)) - .5;
  const y = v => H * .72 - v * H * .5;
  const trace = (fn, color, width, alpha) => {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 2) { const t = T + x / SPEED; const v = fn(t); x ? ctx.lineTo(x, y(v)) : ctx.moveTo(x, y(v)); }
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.globalAlpha = alpha; ctx.lineJoin = "round"; ctx.stroke(); ctx.globalAlpha = 1;
  };
  let T = 0, last = performance.now(), visible = true;
  new IntersectionObserver(e => visible = e[0].isIntersecting).observe(cv);

  const frame = now => {
    requestAnimationFrame(frame);
    if (!visible) { last = now; return; }
    T += reduce ? 0 : (now - last) / 1000; last = now;
    const n = noiseIn.value / 100, on = codecIn.checked;
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(42,111,176,.08)"; ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(0, k * H / 6); ctx.lineTo(W, k * H / 6); ctx.stroke(); }
    const noisy = t => clean(t) + n * (1.1 * motion(t) + .5 * jitter(t));
    const denoised = t => clean(t) + (n * .06) * motion(t) * (n > .85 ? 2.5 : 1);
    trace(noisy, "#f08a5d", 2, on ? .5 : 1);
    if (on) { ctx.shadowColor = "rgba(23,184,162,.6)"; ctx.shadowBlur = 12; trace(denoised, "#17b8a2", 3.5, 1); ctx.shadowBlur = 0; }
    const sx = (T * SPEED) % W;
    const gr = ctx.createLinearGradient(sx - 60, 0, sx, 0);
    gr.addColorStop(0, "rgba(90,209,238,0)"); gr.addColorStop(1, "rgba(90,209,238,.12)");
    ctx.fillStyle = gr; ctx.fillRect(sx - 60, 0, 60, H);
  };
  requestAnimationFrame(frame);

  setInterval(() => {
    const n = noiseIn.value / 100, on = codecIn.checked;

    const hrErr = on ? n * 2.2 : n * 32;
    if (hrEl) hrEl.textContent = Math.round(BPM + (Math.random() - .5) * 2 * hrErr);

    const q = n < .25 ? "High" : n < .55 ? "Medium" : n < .8 ? "Low" : "Poor";
    if (sqEl) sqEl.textContent = (on && n > .85) ? "Low·gated" : q;

    const rawSnr = 32 - n * 26;
    const denoisedSnr = rawSnr + (on ? n * 18 : 0);
    if (snrEl) snrEl.textContent = Math.max(2, denoisedSnr).toFixed(1) + " dB";

    const rOn  = 0.999 - n * 0.06;
    const rOff = 0.99 - Math.pow(n, 0.7) * 0.64;
    const rVal = on ? rOn : rOff;
    if (corrEl) corrEl.textContent = Math.max(0, rVal).toFixed(3);
  }, 600);
}

/* ========= FORMS ========= */
$$(".form").forEach(form => form.addEventListener("submit", async e => {
  e.preventDefault();
  const st = $(".status", form), cfg = FORMS[form.dataset.kind], btn = $("button", form);
  st.className = "status";
  const bad = $$("[required]", form).filter(f => !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value)));
  $$("input,textarea", form).forEach(f => f.classList.toggle("invalid", bad.includes(f)));
  if (bad.length) { st.textContent = "Fill in the highlighted fields. Use a valid email address."; st.classList.add("err"); bad[0].focus(); return; }
  if (cfg.action.includes("YOUR_")) { st.textContent = "Form not connected yet. Add your Google Form ids in script.js."; st.classList.add("err"); return; }
  const body = new URLSearchParams();
  for (const [k, id] of Object.entries(cfg.entries)) if (form.elements[k]) body.append(id, form.elements[k].value);
  btn.disabled = true; st.textContent = "Sending…";
  try {
    await fetch(cfg.action, { method: "POST", mode: "no-cors", body });
    st.textContent = form.dataset.kind === "join" ? "Application sent. We will reply by email." : "Message sent. Thank you.";
    st.classList.add("ok"); form.reset();
  } catch { st.textContent = "Could not send. Check your connection or email us directly."; st.classList.add("err"); }
  btn.disabled = false;
}));
