/* ---------------------------------------------------------------
   Portfolio — pulls repos LIVE from the GitHub REST API.

   How it works:
   1. Fetch https://api.github.com/users/<GH_USER>/repos (one request).
   2. Drop forks, archived repos, and anything in BLOCKLIST (coursework/dupes).
   3. Merge each repo with a CURATED override (nice description, badge,
      category, custom tags) when one exists.
   4. Show curated repos + any other repo that has a GitHub description,
      so brand-new repos appear automatically.
   5. If the API fails (offline / rate-limited), fall back to FALLBACK
      so the page always renders.

   To feature a new repo, just add an entry to CURATED below — or push a
   repo with a description and it shows up on its own.
----------------------------------------------------------------*/
const GH_USER = "Liopauld";

// Curated metadata, keyed by lowercased repo name. `order` sorts featured
// repos to the front (lower = earlier).
const CURATED = {
  heyfuturejasmine: {
    order: 1,
    badge: "Full-Stack", kind: "fullstack", categories: ["fullstack"],
    desc: "A One Piece–themed time-capsule for two: write letters to your future self or partner, seal them, and let them wash ashore on a chosen day — with reliable timed delivery even without Redis.",
    tags: ["React", "Vite", "Express", "MongoDB", "BullMQ", "Redis"],
  },
  chiliscope: {
    order: 2,
    badge: "Machine Learning", kind: "ml", categories: ["ml", "fullstack"],
    desc: "An ML system that reads chili flower morphology to predict fruit heat levels before maturation — giving farmers and gardeners early, data-driven decisions.",
    tags: ["FastAPI", "Python", "React", "MongoDB", "Docker"],
  },
  circuitvision: {
    order: 3,
    badge: "Mobile", kind: "mobile", categories: ["mobile", "fullstack"],
    desc: "A student-focused marketplace for electronics — ESP32, Raspberry Pi, and Arduino gear — with a mock wallet, role-based access, and an admin console, wrappable into a native app.",
    tags: ["React", "Capacitor", "Express", "MongoDB", "JWT"],
  },
  itlec: {
    order: 4,
    displayName: "ITPathfinder",
    badge: "Full-Stack", kind: "fullstack", categories: ["fullstack"],
    desc: "An AI career-guidance platform with personalized IT recommendations, gamified learning tracks, and AI feedback — built as a Yarn-workspaces monorepo.",
    tags: ["Next.js", "Express", "Prisma", "PostgreSQL", "TypeScript"],
  },
  schedease: {
    order: 5,
    displayName: "SchedEase",
    badge: "Full-Stack", kind: "fullstack", categories: ["fullstack"],
    desc: "An automated class-and-room scheduling system for academic institutions, with role-based dashboards for administrators, instructors, and students.",
    tags: ["React", "TypeScript", "Express", "MySQL", "JWT"],
  },
  himighub: {
    order: 6,
    displayName: "HimigHub",
    badge: "Full-Stack", kind: "fullstack", categories: ["fullstack"],
    desc: "A music-focused web platform (himig = melody) with a dedicated Node backend — exploring media sharing and a clean React front end.",
    tags: ["React", "Node", "Express", "JavaScript"],
  },
  graphicore: {
    order: 7,
    badge: "Web App", kind: "fullstack", categories: ["fullstack"],
    desc: "A browser-based graphics / image-editing tool built in vanilla JavaScript — canvas rendering, tools, and a lightweight UI with no framework.",
    tags: ["JavaScript", "Canvas", "HTML", "CSS"],
  },
};

// Repos to hide: coursework, backups, and older duplicates.
const BLOCKLIST = new Set([
  "comprog2ndyr3rdsem", "2ndyear3rdsem", "final_sadsystem",
  "sadsystem_3-23-25", "systemanalysis", "sadsystem",
  "itpathfinder-x",     // superseded by ITLec / ITPathfinder
  "himighub-backend",   // shown as part of HimigHub
]);

// Used only if the GitHub API can't be reached. PUBLIC repos only — a
// fallback must never render a link a visitor can't open. (graphicore is
// still private, so it's intentionally not here; it'll appear automatically
// from the live fetch if you make it public.)
const FALLBACK = [
  { name: "HeyFutureJasmine", url: "https://github.com/Liopauld/HeyFutureJasmine", language: "JavaScript", stars: 0, updated: null, ...CURATED.heyfuturejasmine },
  { name: "ChiliScope",    url: "https://github.com/Liopauld/chiliscope",    language: "TypeScript", stars: 0, updated: null, ...CURATED.chiliscope },
  { name: "CircuitVision", url: "https://github.com/Liopauld/CircuitVision", language: "JavaScript", stars: 0, updated: null, ...CURATED.circuitvision },
  { name: "ITPathfinder",  url: "https://github.com/Liopauld/ITLec",         language: "TypeScript", stars: 0, updated: null, ...CURATED.itlec },
  { name: "SchedEase",     url: "https://github.com/Liopauld/schedease",     language: "TypeScript", stars: 0, updated: null, ...CURATED.schedease },
  { name: "HimigHub",      url: "https://github.com/Liopauld/HimigHub",      language: "JavaScript", stars: 0, updated: null, ...CURATED.himighub },
];

const SKILLS = [
  "JavaScript", "TypeScript", "React", "Next.js",
  "Node / Express", "Python / FastAPI", "MongoDB",
  "PostgreSQL", "MySQL", "Prisma", "Tailwind CSS",
  "Docker", "Capacitor", "Machine Learning",
];

// GitHub-style language colors for the little dot on each card.
const LANG_COLORS = {
  JavaScript: "#f1e05a", TypeScript: "#3178c6", Python: "#3572A5",
  PHP: "#4F5D95", HTML: "#e34c26", CSS: "#563d7c", "Jupyter Notebook": "#DA5B0B",
  Dockerfile: "#384d54", Shell: "#89e051", Hack: "#878787",
};

/* ---------------------------------------------------------------
   Fetch + normalize
----------------------------------------------------------------*/
async function fetchRepos() {
  const res = await fetch(
    `https://api.github.com/users/${GH_USER}/repos?per_page=100&sort=pushed`,
    { headers: { Accept: "application/vnd.github+json" } }
  );
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  return res.json();
}

/* Cache the raw API response in localStorage so reloads are instant and a
   rate-limit / offline blip still shows real data instead of the static
   fallback. */
const CACHE_KEY = `gh-repos:${GH_USER}`;
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { at, data } = JSON.parse(raw);
    if (!Array.isArray(data)) return null;
    return { data, fresh: Date.now() - at < CACHE_TTL };
  } catch {
    return null;
  }
}

function writeCache(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data }));
  } catch {
    /* storage full or unavailable — non-fatal */
  }
}

// Turn raw API repos into the shape the renderer wants.
function buildProjects(raw) {
  const projects = raw
    .filter((r) => !r.fork && !r.archived && !BLOCKLIST.has(r.name.toLowerCase()))
    .map((r) => {
      const c = CURATED[r.name.toLowerCase()] || {};
      const hasDesc = c.desc || (r.description && r.description.trim());
      if (!hasDesc) return null; // skip low-signal, description-less repos
      return {
        name: c.displayName || r.name,
        url: r.html_url,
        homepage: r.homepage && r.homepage.trim() ? r.homepage : null,
        desc: c.desc || r.description,
        badge: c.badge || (r.language || "Code"),
        kind: c.kind || "code",
        categories: c.categories || [],
        tags: c.tags || (r.language ? [r.language] : []),
        language: r.language,
        stars: r.stargazers_count,
        updated: r.pushed_at,
        order: c.order != null ? c.order : 999,
        featured: c.order != null,
      };
    })
    .filter(Boolean);

  // Featured first (by curated order), then everything else by recency.
  projects.sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    if (a.featured && b.featured) return a.order - b.order;
    return new Date(b.updated || 0) - new Date(a.updated || 0);
  });
  return projects;
}

/* ---------------------------------------------------------------
   Render
----------------------------------------------------------------*/
function relTime(iso) {
  if (!iso) return "";
  const d = (Date.now() - new Date(iso)) / 86400000; // days
  if (d < 1) return "updated today";
  if (d < 30) return `updated ${Math.round(d)}d ago`;
  if (d < 365) return `updated ${Math.round(d / 30)}mo ago`;
  return `updated ${Math.round(d / 365)}y ago`;
}

function renderProjects(projects) {
  const grid = document.getElementById("projectGrid");
  grid.innerHTML = projects.map((p) => {
    const dot = LANG_COLORS[p.language] || "#8b94a7";
    const meta = [
      p.language ? `<span class="card__meta-item"><span class="lang-dot" style="background:${dot}"></span>${p.language}</span>` : "",
      p.stars > 0 ? `<span class="card__meta-item">★ ${p.stars}</span>` : "",
      p.updated ? `<span class="card__meta-item">${relTime(p.updated)}</span>` : "",
    ].filter(Boolean).join("");
    const live = p.homepage
      ? `<a class="card__demo" href="${p.homepage}" target="_blank" rel="noopener" onclick="event.stopPropagation()">Live ↗</a>` : "";
    return `
    <a class="card" href="${p.url}" target="_blank" rel="noopener"
       data-categories="${p.categories.join(" ")}">
      <div class="card__top">
        <span class="card__badge" data-kind="${p.kind}">${p.badge}</span>
        <span class="card__link" aria-hidden="true">↗</span>
      </div>
      <h3 class="card__title">${p.name}</h3>
      <p class="card__desc">${p.desc}</p>
      <div class="card__tags">
        ${p.tags.map((t) => `<span class="tag">${t}</span>`).join("")}
      </div>
      <div class="card__meta">${meta}${live}</div>
    </a>`;
  }).join("");

  grid.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });
}

function renderSkills() {
  document.getElementById("skills-grid").innerHTML = SKILLS
    .map((s) => `<div class="skill"><span class="skill__dot"></span>${s}</div>`)
    .join("");
}

function renderStats({ repoCount, langCount, featuredCount }) {
  const set = (id, n) => {
    const el = document.getElementById(id);
    if (el) el.dataset.count = n;
  };
  set("statRepos", repoCount);
  set("statLangs", langCount);
  set("statFeatured", featuredCount);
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
function setupFilters() {
  const chips = document.querySelectorAll(".chip");
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      const filter = chip.dataset.filter;
      document.querySelectorAll(".card").forEach((card) => {
        const cats = card.dataset.categories.split(" ");
        const show = filter === "all" || cats.includes(filter);
        card.classList.toggle("is-hidden", !show);
      });
    });
  });
}

function setupReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
}

function setupNav() {
  const nav = document.getElementById("nav");
  const bar = document.getElementById("scrollProgress");
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 24);
    if (bar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = `${max > 0 ? (y / max) * 100 : 0}%`;
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  onScroll();
}

// Light/dark toggle. Persists choice in localStorage, defaults to the OS theme.
function setupTheme() {
  const root = document.documentElement;
  const toggle = document.getElementById("themeToggle");
  const icon = document.getElementById("themeIcon");
  const meta = document.getElementById("themeColorMeta");
  const COLORS = { dark: "#0a0b0f", light: "#f7f8fc" };

  const saved = localStorage.getItem("theme");
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  let theme = saved || (prefersLight ? "light" : "dark");

  const apply = (t) => {
    root.setAttribute("data-theme", t);
    if (icon) icon.textContent = t === "light" ? "☀️" : "🌙";
    if (meta) meta.setAttribute("content", COLORS[t]);
  };
  apply(theme);

  toggle?.addEventListener("click", () => {
    theme = theme === "light" ? "dark" : "light";
    localStorage.setItem("theme", theme);
    apply(theme);
  });
}

// Hamburger menu for narrow screens.
function setupMobileNav() {
  const btn = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  if (!btn || !links) return;

  const setOpen = (open) => {
    links.classList.toggle("is-open", open);
    btn.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };

  btn.addEventListener("click", () => setOpen(!links.classList.contains("is-open")));
  links.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
}

// Highlights the nav link whose section is currently in view.
function setupScrollSpy() {
  const links = new Map(
    [...document.querySelectorAll('.nav__links a[href^="#"]')].map((a) => [a.getAttribute("href").slice(1), a])
  );
  const sections = [...links.keys()].map((id) => document.getElementById(id)).filter(Boolean);
  if (!sections.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => a.classList.remove("is-active"));
      links.get(entry.target.id)?.classList.add("is-active");
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => io.observe(s));
}

// Copy email to clipboard with a transient "Copied!" state.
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
    label.textContent = "Copied to clipboard ✓";
    btn.classList.add("is-copied");
    setTimeout(() => {
      label.textContent = original;
      btn.classList.remove("is-copied");
    }, 1600);
  });
}

// Animates any .stat__num once it scrolls into view, reading its data-count.
function animateCounter(el) {
  const target = +el.dataset.count || 0;
  const dur = 1100, start = performance.now();
  const tick = (now) => {
    const t = Math.min((now - start) / dur, 1);
    el.textContent = Math.round((1 - Math.pow(1 - t, 3)) * target);
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function setupCounters() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      io.unobserve(entry.target);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll(".stat__num").forEach((s) => io.observe(s));
}

/* ---------------------------------------------------------------
   Init
----------------------------------------------------------------*/
// Render one batch of raw API repos: cards, stats, and source note.
function paint(raw, note) {
  const projects = buildProjects(raw);
  const owned = raw.filter((r) => !r.fork && !r.archived);
  const langs = new Set(owned.map((r) => r.language).filter(Boolean));
  renderStats({
    repoCount: owned.length,
    langCount: langs.size,
    featuredCount: projects.filter((p) => p.featured).length,
  });
  renderProjects(projects);
  setSourceNote(note || `Live from GitHub · @${GH_USER} · ${projects.length} projects`);
  return projects;
}

async function init() {
  renderSkills();
  setupFilters();
  setupNav();
  setupTheme();
  setupMobileNav();
  setupScrollSpy();
  setupCopyEmail();
  document.getElementById("year").textContent = new Date().getFullYear();

  // Show cached repos immediately (if any), then refresh from the network.
  const cached = readCache();
  let painted = false;
  if (cached) {
    paint(cached.data, cached.fresh ? null : `Cached · @${GH_USER} · refreshing…`);
    painted = true;
  }

  try {
    const raw = await fetchRepos();
    writeCache(raw);
    paint(raw);
  } catch (err) {
    if (!painted) {
      // No network AND no cache — fall back to the static snapshot.
      const projects = FALLBACK.map((p) => ({ ...p, featured: true, categories: p.categories || [], tags: p.tags || [] }));
      renderStats({ repoCount: 13, langCount: 3, featuredCount: FALLBACK.length });
      renderProjects(projects);
      setSourceNote("Showing a cached snapshot — GitHub API was unreachable.", true);
    } else if (!cached.fresh) {
      setSourceNote(`Showing cached data — GitHub API was unreachable.`, true);
    } else {
      setSourceNote(`Live from GitHub · @${GH_USER} · cached`);
    }
  }

  // These depend on rendered content, so run them last.
  setupReveal();
  setupCounters();
}

document.addEventListener("DOMContentLoaded", init);
