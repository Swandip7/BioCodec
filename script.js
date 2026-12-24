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

/* ========= FOUNDER PAGE (data/founder.json, edited at /admin) ========= */
const founderRoot = $("#founder-root");
if (founderRoot) {
  const FI = {
    "Google Scholar": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z"/></svg>',
    "ResearchGate": '<svg viewBox="0 0 24 24" aria-hidden="true"><text x="6.2" y="17.2" font-size="13" font-weight="700" font-family="Arial,Helvetica,sans-serif" fill="currentColor">R</text><text x="14.6" y="11.6" font-size="7.4" font-weight="700" font-family="Arial,Helvetica,sans-serif" fill="currentColor">G</text></svg>',
    "ORCID": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zM7.369 4.378c.525 0 .947.431.947.947s-.422.947-.947.947a.95.95 0 0 1-.947-.947c0-.525.422-.947.947-.947zm-.722 3.038h1.444v10.041H6.647V7.416zm3.562 0h3.9c3.712 0 5.344 2.653 5.344 5.025 0 2.578-2.016 5.025-5.325 5.025h-3.919V7.416zm1.444 1.303v7.444h2.297c3.272 0 4.022-2.484 4.022-3.722 0-2.016-1.284-3.722-4.097-3.722h-2.222z"/></svg>',
    "LinkedIn": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
    "GitHub": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>',
    "Kaggle": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.825 23.859c-.022.092-.117.141-.281.141h-3.139c-.187 0-.351-.082-.492-.248l-5.178-6.589-1.448 1.374v5.111c0 .235-.117.352-.351.352H5.505c-.236 0-.354-.117-.354-.352V.353c0-.233.118-.353.354-.353h2.431c.234 0 .351.12.351.353v14.343l6.203-6.272c.165-.165.33-.246.495-.246h3.239c.144 0 .236.06.281.18.046.149.034.255-.036.315l-6.555 6.344 6.836 8.507c.095.104.117.208.07.358"/></svg>',
    "Email": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>',
    "Website": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm6.93 6h-2.95a15.65 15.65 0 0 0-1.38-3.56A8.03 8.03 0 0 1 18.92 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2s.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56A7.99 7.99 0 0 1 5.08 16zm2.95-8H5.08a7.99 7.99 0 0 1 4.33-3.56A15.65 15.65 0 0 0 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2s.07-1.35.16-2h4.68c.09.65.16 1.32.16 2s-.07 1.34-.16 2zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 0 1-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2s-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z"/></svg>'
  };
  const FCLASS = { "Google Scholar": "scholar", "ResearchGate": "researchgate", "ORCID": "orcid", "LinkedIn": "linkedin", "GitHub": "github", "Kaggle": "kaggle", "Email": "email", "Website": "website" };
  const QUOTE = /^\s*[“"]([\s\S]+?)[”"]\s*[—–-]+\s*([^\n]+?)\s*$/;
  const paras = a => (a || []).filter(t => t && t.trim()).map(t => {
    const q = t.match(QUOTE);
    return q ? `<blockquote class="f-quote"><p>“${E(q[1].trim())}”</p><cite>— ${E(q[2].trim())}</cite></blockquote>` : `<p>${E(t)}</p>`;
  }).join("");
  const meta = (...x) => x.filter(Boolean).join(" · ");
  const sec = (title, inner) => inner ? `<div class="f-sec glass"><h3 class="f-h">${E(title)}</h3>${inner}</div>` : "";
  const renderFounder = d => {
    const icons = (d.links || []).filter(l => l && l.url).map(l => {
      const isMail = l.label === "Email";
      const href = isMail && /^mailto:/i.test(l.url) ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(l.url.replace(/^mailto:/i, "").trim())}` : l.url;
      const ext = /^https?:/i.test(href) ? ` target="_blank" rel="noopener"` : "";
      return `<a class="f-icon f-${FCLASS[l.label] || "website"}" href="${E(href)}"${ext} aria-label="${E(l.label)}" title="${E(l.label)}">${FI[l.label] || FI.Website}</a>`;
    }).join("");
    const initials = String(d.name || "").split(/\s+/).map(w => w[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
    const photo = d.photo ? `<img class="f-photo" src="${E(d.photo)}" alt="${E(d.name)}">` : `<div class="f-photo f-photo-empty" aria-hidden="true">${E(initials)}</div>`;
    const cv = d.cv ? `<a class="btn primary" href="${E(d.cv)}" target="_blank" rel="noopener">Download CV (PDF)</a>` : "";
    const actions = `<div class="f-actions">${cv}<a class="btn ghost" href="publications.html">View publications</a></div>`;
    const head = `<div class="f-head glass">${photo}<div class="f-intro"><h1 class="f-name">${E(d.name)}</h1>` +
      (d.headline ? `<p class="f-role">${E(d.headline)}</p>` : "") +
      (d.subtitle ? `<p class="f-meta f-sub">${E(d.subtitle)}</p>` : "") +
      (d.status && d.status.trim() ? `<p class="f-status">${E(d.status.trim())}</p>` : "") +
      (icons ? `<div class="f-links">${icons}</div>` : "") + actions + `</div></div>`;

    const tags = (d.interests || []).filter(Boolean).length ? `<ul class="f-tags">${d.interests.filter(Boolean).map(t => `<li>${E(t)}</li>`).join("")}</ul>` : "";
    const edu = (d.education || []).filter(e => e && e.degree).map(e =>
      `<div class="f-item"><div class="f-item-top"><strong>${E(e.degree)}</strong><span class="f-meta">${E(e.period)}</span></div><div class="f-meta">${E(e.institution)}</div>${e.note ? `<p class="f-note">${E(e.note)}</p>` : ""}</div>`).join("");
    const exp = (d.experience || []).filter(x => x && x.role).map(x => {
      const pts = (x.points || []).filter(Boolean);
      return `<div class="f-item"><div class="f-item-top"><strong>${E(x.role)}</strong><span class="f-meta">${E(x.period)}</span></div>` +
        `<div class="f-meta">${E(meta(x.organization, x.location))}</div>` +
        (x.supervisor ? `<div class="f-meta">Supervisor: ${E(x.supervisor)}</div>` : "") +
        (pts.length ? `<ul class="f-points">${pts.map(p => `<li>${E(p)}</li>`).join("")}</ul>` : "") + `</div>`;
    }).join("");
    const list = (a, split) => { const r = (a || []).filter(h => h && h.title).map(h => split
      ? `<li><strong>${E(h.title)}</strong>${h.year ? `<span class="f-meta"> — ${E(h.year)}</span>` : ""}${h.detail ? `<div class="f-meta f-paper">${E(h.detail)}</div>` : ""}</li>`
      : `<li><strong>${E(h.title)}</strong>${(h.year || h.detail) ? `<span class="f-meta"> — ${E(meta(h.year, h.detail))}</span>` : ""}</li>`).join(""); return r ? `<ul class="f-list">${r}</ul>` : ""; };
    const skills = (d.skills || []).filter(s => s && s.group).map(s => `<p class="f-skill"><strong>${E(s.group)}:</strong> ${E(s.items)}</p>`).join("");

    founderRoot.innerHTML = `<div class="f-wrap">` + head +
      sec("About", paras(d.bio)) +
      sec("Why BioCodec Lab Was Founded", paras(d.founding)) +
      sec("Long-Term Vision", paras(d.vision)) +
      sec("Research Interests", tags) +
      sec("Education", edu) +
      sec("Research Experience", exp) +
      sec("Honors & Awards", list(d.honors)) +
      sec("Presentations & Service", list(d.service, true)) +
      sec("Skills", skills) + `</div>`;
  };
  if (!founderRoot.children.length) founderRoot.innerHTML = `<p class="sub">Loading…</p>`;
  loadJSON("data/founder.json").then(renderFounder).catch(() => { /* keep the page content already in the HTML */ });
}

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
