(() => {
  const cfg = window.PORTFOLIO_CONFIG;
  const configured = cfg.SUPABASE_URL && !cfg.SUPABASE_URL.includes("YOUR-PROJECT") && cfg.SUPABASE_KEY && !cfg.SUPABASE_KEY.includes("YOUR_");
  const db = configured ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY) : null;
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); kids.forEach(k => n.append(k)); return n; };

  // static content
  document.querySelectorAll("[data-bind]").forEach(n => { const v = cfg[n.dataset.bind]; if (v) n.textContent = v; });
  document.title = `${cfg.name} · ${cfg.role}`;
  document.getElementById("year").textContent = new Date().getFullYear();
  cfg.social.forEach(s => document.getElementById("social").append(el("a", { href: s.url, textContent: s.label, rel: "noopener" })));

  const portrait = document.getElementById("portrait-image");
  const portraitPlaceholder = document.getElementById("portrait-placeholder");
  portrait.alt = `Portrait of ${cfg.name}`;
  portrait.addEventListener("load", () => {
    portrait.hidden = false;
    portraitPlaceholder.hidden = true;
  }, { once: true });
  portrait.addEventListener("error", () => {
    portrait.hidden = true;
    portraitPlaceholder.hidden = false;
  }, { once: true });
  portrait.src = "profile.jpg";

  async function loadAbout() {
    if (!db) return;
    const { data, error } = await db.from("site_content").select("value").eq("key", "about").maybeSingle();
    if (error) { console.error("Could not load About text:", error); return; }
    if (data) document.querySelector('[data-bind="bio"]').textContent = data.value;
  }

  // active nav link
  const links = [...document.querySelectorAll(".side nav a")];
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-40% 0px -55% 0px" });
  document.querySelectorAll("section.block").forEach(s => io.observe(s));

  const scrollMotion = new IntersectionObserver(entries => entries.forEach(entry => {
    entry.target.classList.toggle("scroll-visible", entry.isIntersecting);
  }), { threshold: 0.05 });
  document.querySelectorAll(".hero, section.block, footer").forEach(section => {
    section.classList.add("scroll-motion");
    scrollMotion.observe(section);
  });

  // projects
  const sample = [
    { title: "Equipment Borrowing System", summary: "Inventory and borrowing tracker with role-based access for staff and admins.", tech: ["JavaScript", "Supabase", "RLS"], year: 2026 },
    { title: "Small Business Landing Page", summary: "Responsive marketing site with a working contact form.", tech: ["HTML", "CSS", "Vercel"], year: 2025 }
  ];

  function projectItem(p) {
    const shot = p.image_url
      ? el("figure", { className: "shot" }, el("img", { src: p.image_url, alt: `Screenshot of ${p.title}`, loading: "lazy" }))
      : el("figure", { className: "shot none", textContent: (p.title || "?").charAt(0).toUpperCase() });
    const actions = el("div", { className: "actions" });
    if (p.live_url) actions.append(el("a", { href: p.live_url, textContent: "Live site ↗", target: "_blank", rel: "noopener" }));
    if (p.repo_url) actions.append(el("a", { href: p.repo_url, textContent: "Code ↗", target: "_blank", rel: "noopener" }));
    const info = el("div", { className: "info" },
      el("h3", { textContent: p.title }),
      el("span", { className: "year", textContent: p.year ?? "" }),
      el("p", { textContent: p.summary ?? "" }),
      el("ul", { className: "tech" }, ...(p.tech || []).map(t => el("li", { textContent: t }))),
      actions);
    return el("li", {}, el("article", { className: "proj" }, shot, info));
  }

  async function loadProjects() {
    const list = document.getElementById("projects");
    let rows = sample;
    if (db) {
      const { data, error } = await db.from("projects").select("*").order("sort").order("year", { ascending: false });
      if (error) { list.replaceChildren(el("li", { className: "empty", textContent: "Projects could not be loaded. Please refresh." })); console.error(error); return; }
      rows = data;
    }
    list.replaceChildren(...(rows.length ? rows.map(projectItem) : [el("li", { className: "empty", textContent: "No projects yet." })]));
  }

  // contact form
  const form = document.getElementById("contact-form"), statusEl = document.getElementById("form-status");
  form.addEventListener("submit", async e => {
    e.preventDefault(); statusEl.className = ""; statusEl.textContent = "";
    const fd = new FormData(form);
    if (fd.get("website")) return;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    if (!db) { statusEl.className = "err"; statusEl.textContent = "Supabase isn’t configured yet. Add your keys in js/config.js."; return; }
    const btn = form.querySelector("button"); btn.disabled = true; btn.textContent = "Sending…";
    const { error } = await db.from("messages").insert({ name: fd.get("name").trim(), email: fd.get("email").trim(), message: fd.get("message").trim() });
    btn.disabled = false; btn.textContent = "Send message →";
    if (error) { statusEl.className = "err"; statusEl.textContent = "Message not sent. Check your details and try again."; console.error(error); return; }
    form.reset(); statusEl.className = "ok"; statusEl.textContent = "Message sent. Thank you!";
  });

  loadAbout();
  loadProjects();
})();
