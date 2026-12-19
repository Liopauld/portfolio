/* ---------------------------------------------------------------
   Portfolio: pulls public repos LIVE from the GitHub REST API.

   1. Fetch https://api.github.com/users/<GH_USER>/repos (one request,
      cached in localStorage for an hour).
   2. Drop forks, archived repos, and anything in BLOCKLIST.
   3. Merge each repo with a CURATED override (display name, description,
      category, tags) when one exists.
   4. Show curated repos plus any repo with a GitHub description, so new
      public repos appear on their own.
   5. If the API fails and nothing is cached, render FALLBACK.

   Private work (Arckairos, Lumen School) can't come from the API, so it
   lives as hand-written case studies in index.html.
----------------------------------------------------------------*/
const GH_USER = "Liopauld";

// Keyed by lowercased repo name. `order` sorts featured repos first.
const CURATED = {
  chiliscope: {
    order: 1, displayName: "ChiliScope", categories: ["ml", "fullstack"], tag: "Machine learning",
    desc: "Reads chili flower shape to predict how hot the fruit will be before it ripens, so growers can decide early.",
    tags: ["FastAPI", "Python", "React", "MongoDB", "Docker"],
  },
  circuitvision: {
    order: 2, displayName: "CircuitVision", categories: ["mobile", "fullstack"], tag: "Web and mobile",
    desc: "A student marketplace for ESP32, Raspberry Pi, and Arduino gear, with a mock wallet, roles, and an admin console. Ships as a native app through Capacitor.",
    tags: ["React", "Capacitor", "Express", "MongoDB", "JWT"],
  },
  heyfuturejasmine: {
    order: 3, displayName: "HeyFutureJasmine", categories: ["fullstack"], tag: "Full-stack",
    desc: "A time capsule for two: write letters, seal them, and have them delivered on a chosen day, with reliable timed delivery even without Redis.",
    tags: ["React", "Vite", "Express", "MongoDB", "BullMQ"],
  },
  itlec: {
    order: 4, displayName: "ITPathfinder", categories: ["fullstack"], tag: "Full-stack",
    desc: "AI career guidance for IT students: personalised recommendations, gamified learning tracks, and AI feedback, in a Yarn-workspaces monorepo.",
    tags: ["Next.js", "Express", "Prisma", "PostgreSQL", "TypeScript"],
  },
  schedease: {
    order: 5, displayName: "SchedEase", categories: ["fullstack"], tag: "Full-stack",
    desc: "Automated class and room scheduling for schools, with dashboards for administrators, instructors, and students.",
    tags: ["React", "TypeScript", "Express", "MySQL", "JWT"],
  },
  himighub: {
    order: 6, displayName: "HimigHub", categories: ["fullstack"], tag: "Full-stack",
    desc: "A music platform (himig means melody) with its own Node back end for sharing and playback.",
    tags: ["React", "Node", "Express"],
  },
  graphicore: {
    order: 7, displayName: "Graphicore", categories: ["fullstack"], tag: "Web app",
    desc: "A browser image editor in vanilla JavaScript: canvas rendering, tools, and a light UI with no framework.",
    tags: ["JavaScript", "Canvas"],
  },
};

// Working live sites, keyed like CURATED. Checked by hand: only list URLs that load.
const LIVE = {
  heyfuturejasmine: "https://heyfuturejasmine-web.onrender.com",
};

// Shown as big rows at the top of Work, so left out of the list below.
const FEATURED = new Set(["heyfuturejasmine"]);

// Private projects with a live site. They can't come from the API.
const EXTRA = [{
  name: "Lumen School", url: "https://lumen-school.onrender.com", live: true, isPrivate: true,
  desc: "A learning and assessment platform for a school: lessons, quizzes and exams, results with pass celebrations, and uploads kept in MongoDB GridFS so it runs on free hosting. The first load can take half a minute while the free server wakes up.",
  tag: "Full-stack", categories: ["fullstack"], language: "TypeScript", stars: 0, updated: null, order: 2.5,
}];

// Coursework, backups, older duplicates, and this site itself.
const BLOCKLIST = new Set([
  "comprog2ndyr3rdsem", "2ndyear3rdsem", "final_sadsystem",
  "sadsystem_3-23-25", "systemanalysis", "sadsystem",
  "itpathfinder-x", "himighub-backend", "portfolio", "liopauld",
]);

// Used only when the API is unreachable and nothing is cached. Public repos only.
const FALLBACK = [
  ["ChiliScope", "chiliscope", "TypeScript"],
  ["CircuitVision", "CircuitVision", "JavaScript"],
  ["HeyFutureJasmine", "HeyFutureJasmine", "JavaScript"],
  ["ITLec", "ITLec", "TypeScript"],
  ["schedease", "schedease", "TypeScript"],
  ["HimigHub", "HimigHub", "JavaScript"],
].map(([name, slug, language]) => ({
  name, html_url: `https://github.com/${GH_USER}/${slug}`, language,
  description: "", fork: false, archived: false, stargazers_count: 0, pushed_at: null,
}));

/* ---------------------------------------------------------------
   Data
----------------------------------------------------------------*/
const CACHE_KEY = `gh-repos:${GH_USER}`;
const CACHE_TTL = 60 * 60 * 1000;

function readCache() {
  try {
    const { at, data } = JSON.parse(localStorage.getItem(CACHE_KEY) || "null") || {};
    return Array.isArray(data) ? { data, fresh: Date.now() - at < CACHE_TTL } : null;
  } catch {
    return null;
  }
}

function writeCache(data) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data })); } catch { /* non-fatal */ }
}

async function fetchRepos() {
  const res = await fetch(`https://api.github.com/users/${GH_USER}/repos?per_page=100&sort=pushed`, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  return res.json();
}

function buildProjects(raw) {
  return raw
    .filter((r) => !r.fork && !r.archived && !BLOCKLIST.has(String(r.name).toLowerCase())
      && !FEATURED.has(String(r.name).toLowerCase()))
    .map((r) => {
      const key = String(r.name).toLowerCase();
      const c = CURATED[key] || {};
      const desc = c.desc || (r.description || "").trim();
      if (!desc) return null; // skip repos with nothing to say
      return {
        name: c.displayName || r.name,
        url: r.html_url,
        live: LIVE[key] || (r.homepage && /^https:\/\//.test(r.homepage) ? r.homepage : null),
        desc,
        tag: c.tag || "",
        categories: c.categories || [],
        tags: c.tags || (r.language ? [r.language] : []),
        language: r.language,
        stars: r.stargazers_count || 0,
        updated: r.pushed_at,
        order: c.order ?? 999,
      };
    })
    .filter(Boolean)
    .concat(EXTRA)
    .sort((a, b) => a.order - b.order || new Date(b.updated || 0) - new Date(a.updated || 0));
}

/* ---------------------------------------------------------------
   Render (all repo text is escaped: it comes from the network)
----------------------------------------------------------------*/
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (ch) => (
  { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]
));

function relTime(iso) {
  if (!iso) return "";
  const d = (Date.now() - new Date(iso)) / 86400000;
  if (d < 1) return "Updated today";
  if (d < 30) return `Updated ${Math.round(d)}d ago`;
  if (d < 365) return `Updated ${Math.round(d / 30)}mo ago`;
  return `Updated ${Math.round(d / 365)}y ago`;
}

function renderRepos(projects) {
  const list = document.getElementById("repoList");
  if (!projects.length) {
    list.innerHTML = `<li class="repo repo--loading"><span>No public projects to show right now.</span></li>`;
    return;
  }
  list.innerHTML = projects.map((p) => {
    const primary = p.live ? (p.live === true ? p.url : p.live) : p.url;
    const meta = [
      p.live ? `<span class="repo__live">Live site</span>` : "",
      p.isPrivate ? `<span>Code is private</span>` : "",
      p.tag ? `<span class="repo__tag">${esc(p.tag)}</span>` : "",
      p.language ? `<span class="lang">${esc(p.language)}</span>` : "",
      p.stars > 0 ? `<span>★ ${esc(p.stars)}</span>` : "",
      p.updated ? `<span>${esc(relTime(p.updated))}</span>` : "",
    ].join("");
    return `
      <li class="repo" data-categories="${esc(p.categories.join(" "))}">
        <a class="repo__link" href="${esc(primary)}" target="_blank" rel="noopener">
          <span class="repo__name">${esc(p.name)}</span>
          <span class="repo__desc">${esc(p.desc)}</span>
          <span class="repo__meta">${meta}</span>
          <span class="repo__go" aria-hidden="true">↗</span>
        </a>
        ${p.live && !p.isPrivate ? `<a class="repo__code" href="${esc(p.url)}" target="_blank" rel="noopener" aria-label="${esc(p.name)} code on GitHub">Code ↗</a>` : ""}
      </li>`;
  }).join("");
  applyFilter(currentFilter);
}

function setSourceNote(text, isError = false) {
  const el = document.getElementById("sourceNote");
  if (!el) return;
  el.textContent = text;
  el.classList.toggle("is-error", isError);
}

/* ---------------------------------------------------------------
   Interactions
----------------------------------------------------------------*/
let currentFilter = "all";

function applyFilter(filter) {
  currentFilter = filter;
  document.querySelectorAll("#repoList .repo[data-categories]").forEach((row) => {
    const cats = row.dataset.categories.split(" ");
    row.hidden = !(filter === "all" || cats.includes(filter));
  });
}

function setupFilters() {
  const chips = document.querySelectorAll(".chip");
  chips.forEach((chip) => chip.addEventListener("click", () => {
    chips.forEach((c) => {
      const on = c === chip;
      c.classList.toggle("is-active", on);
      c.setAttribute("aria-pressed", String(on));
    });
    applyFilter(chip.dataset.filter);
  }));
}

function setupTheme() {
  const root = document.documentElement;
  const btn = document.getElementById("themeToggle");
  const label = btn?.querySelector(".toggle__label");
  const meta = document.getElementById("themeColorMeta");
  const COLORS = { light: "#f4ead9", dark: "#16130f" };

  const apply = (t) => {
    root.setAttribute("data-theme", t);
    btn?.setAttribute("aria-pressed", String(t === "dark"));
    btn?.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
    if (label) label.textContent = t === "dark" ? "Light" : "Dark";
    meta?.setAttribute("content", COLORS[t]);
  };
  apply(root.getAttribute("data-theme") === "dark" ? "dark" : "light");

  btn?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", next); } catch { /* non-fatal */ }
    apply(next);
  });

  // Follow the OS setting until the visitor picks one themselves.
  matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", (e) => {
    let saved = null;
    try { saved = localStorage.getItem("theme"); } catch { /* ignore */ }
    if (!saved) apply(e.matches ? "dark" : "light");
  });
}

function setupMenu() {
  const btn = document.getElementById("menuToggle");
  const nav = document.getElementById("nav");
  if (!btn || !nav) return;

  const setOpen = (open, returnFocus = false) => {
    nav.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
    if (open) nav.querySelector("a")?.focus();
    else if (returnFocus) btn.focus();
  };

  btn.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) setOpen(false, true);
  });
  document.addEventListener("click", (e) => {
    if (nav.classList.contains("is-open") && !nav.contains(e.target) && !btn.contains(e.target)) setOpen(false);
  });
}

function setupHeader() {
  const top = document.getElementById("top");
  const onScroll = () => top.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

// Underline the nav link for the section in view.
function setupScrollSpy() {
  const links = new Map(
    [...document.querySelectorAll('.nav a[href^="#"]')].map((a) => [a.getAttribute("href").slice(1), a])
  );
  const sections = [...links.keys()].map((id) => document.getElementById(id)).filter(Boolean);
  if (!sections.length || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => { a.classList.remove("is-active"); a.removeAttribute("aria-current"); });
      const a = links.get(entry.target.id);
      a?.classList.add("is-active");
      a?.setAttribute("aria-current", "location");
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => io.observe(s));
}

// Gentle parallax: far layers move slower than near ones while a scene is on screen.
function setupParallax() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const scenes = [...document.querySelectorAll(".scene, .case__art")];
  if (!scenes.length) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    scenes.forEach((scene) => {
      const r = scene.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = (r.top + r.height / 2 - vh / 2) / vh; // about -1..1 around the middle
      scene.querySelectorAll(".sun").forEach((el) => { el.style.translate = `0 ${(p * 40).toFixed(1)}px`; });
      scene.querySelectorAll(".layer--far, .case__art .layer").forEach((el) => { el.style.translate = `0 ${(p * 22).toFixed(1)}px`; });
      scene.querySelectorAll(".layer--mtn").forEach((el) => { el.style.translate = `0 ${(p * 30).toFixed(1)}px`; });
      scene.querySelectorAll(".layer--mid").forEach((el) => { el.style.translate = `0 ${(p * 10).toFixed(1)}px`; });
    });
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
}

// Section headings: draw the brush line and raise the kanji when they come into view.
function setupReveal() {
  const heads = document.querySelectorAll(".section__head");
  if (!("IntersectionObserver" in window)) { heads.forEach((h) => h.classList.add("is-in")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { threshold: 0.4 });
  heads.forEach((h) => io.observe(h));
}

// A small burst of maple leaves from any button that gets clicked.
function setupBurst() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn, .tag-link, .chip, .repo__code");
    if (!btn) return;
    const box = btn.getBoundingClientRect();
    const x = e.clientX || box.left + box.width / 2;
    const y = e.clientY || box.top + box.height / 2;
    const frag = document.createDocumentFragment();
    const made = [];
    for (let i = 0; i < 9; i++) {
      const leaf = document.createElement("span");
      const a = (Math.PI * 2 * i) / 9 + Math.random() * 0.5;
      const d = 40 + Math.random() * 50;
      leaf.className = "burst";
      leaf.setAttribute("aria-hidden", "true");
      leaf.style.left = `${x}px`;
      leaf.style.top = `${y}px`;
      leaf.style.setProperty("--bx", `${(Math.cos(a) * d).toFixed(0)}px`);
      leaf.style.setProperty("--by", `${(Math.sin(a) * d + 20).toFixed(0)}px`);
      leaf.style.setProperty("--br", `${Math.round(Math.random() * 540 - 270)}deg`);
      frag.appendChild(leaf);
      made.push(leaf);
    }
    document.body.appendChild(frag);
    setTimeout(() => made.forEach((l) => l.remove()), 800);
  });
}

// Red progress line along the top of the page.
function setupProgress() {
  const bar = document.querySelector(".progress");
  if (!bar) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty("--p", max > 0 ? (scrollY / max).toFixed(4) : 0);
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

// A small red sun that trails the mouse and swells over anything clickable.
function setupCursor() {
  const sun = document.querySelector(".cursor-sun");
  if (!sun || !matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let x = 0, y = 0, cx = 0, cy = 0, running = false;
  const loop = () => {
    cx += (x - cx) * 0.18;
    cy += (y - cy) * 0.18;
    sun.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px)`;
    if (Math.abs(x - cx) + Math.abs(y - cy) > 0.3) requestAnimationFrame(loop);
    else running = false;
  };
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    x = e.clientX; y = e.clientY;
    sun.classList.add("is-on");
    sun.classList.toggle("is-big", !!e.target.closest("a, button"));
    if (!running) { running = true; requestAnimationFrame(loop); }
  }, { passive: true });
  document.addEventListener("pointerleave", () => sun.classList.remove("is-on"));
}

// Project cards lean toward the mouse.
function setupTilt() {
  if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll(".case").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty("--ry", `${(px * 5).toFixed(2)}deg`);
      card.style.setProperty("--rx", `${(-py * 5).toFixed(2)}deg`);
    });
    card.addEventListener("pointerleave", () => { card.style.removeProperty("--rx"); card.style.removeProperty("--ry"); });
  });
}

function setupCopyEmail() {
  const btn = document.getElementById("copyEmail");
  const label = document.getElementById("copyEmailLabel");
  if (!btn || !label) return;
  const email = btn.dataset.email;
  const original = label.textContent;
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      window.location.href = `mailto:${email}`;
      return;
    }
    label.textContent = "Copied to clipboard";
    btn.classList.add("is-copied");
    setTimeout(() => {
      label.textContent = original;
      btn.classList.remove("is-copied");
    }, 1800);
  });
}

/* ---------------------------------------------------------------
   Init
----------------------------------------------------------------*/
async function loadRepos() {
  const cached = readCache();
  if (cached) {
    renderRepos(buildProjects(cached.data));
    setSourceNote(`Fetched from github.com/${GH_USER}${cached.fresh ? "" : ", refreshing…"}`);
    if (cached.fresh) return;
  }
  try {
    const raw = await fetchRepos();
    writeCache(raw);
    const projects = buildProjects(raw);
    renderRepos(projects);
    setSourceNote(`Live from github.com/${GH_USER} · ${projects.length} public projects`);
  } catch {
    if (cached) {
      setSourceNote("Showing saved data: GitHub couldn't be reached just now.", true);
    } else {
      renderRepos(buildProjects(FALLBACK));
      setSourceNote("Showing a saved list: GitHub couldn't be reached just now.", true);
    }
  }
}

function init() {
  setupTheme();
  setupMenu();
  setupHeader();
  setupScrollSpy();
  setupFilters();
  setupCopyEmail();
  setupParallax();
  setupReveal();
  setupBurst();
  setupProgress();
  setupCursor();
  setupTilt();
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
  loadRepos();
}

document.addEventListener("DOMContentLoaded", init);
