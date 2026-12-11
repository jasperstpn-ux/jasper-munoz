(() => {
  const cfg = window.PORTFOLIO_CONFIG;
  const db = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY);
  const $ = id => document.getElementById(id);
  const mk = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); kids.forEach(k => n.append(k)); return n; };

  async function route() {
    const { data: { session } } = await db.auth.getSession();
    $("login-view").classList.toggle("show", !session);
    $("app-view").classList.toggle("show", !!session);
    $("logout").hidden = !session;
    if (session) { loadProjects(); loadMessages(); loadAbout(); }
  }

  $("login-form").addEventListener("submit", async e => {
    e.preventDefault();
    const { error } = await db.auth.signInWithPassword({ email: $("email").value, password: $("password").value });
    if (error) { $("login-status").className = "err"; $("login-status").textContent = "Login failed. Check your email and password."; return; }
    route();
  });
  $("logout").addEventListener("click", async () => { await db.auth.signOut(); route(); });

  // ----- projects -----
  async function loadProjects() {
    const { data, error } = await db.from("projects").select("*").order("sort").order("year", { ascending: false });
    const list = $("p-list"); list.innerHTML = "";
    if (error) { list.textContent = "Could not load projects."; return; }
    if (!data.length) list.textContent = "No projects yet. Add your first one above.";
    data.forEach(p => {
      const edit = mk("button", { className: "ghost", textContent: "Edit" });
      const del = mk("button", { className: "ghost danger", textContent: "Delete" });
      edit.onclick = () => fillForm(p);
      del.onclick = async () => {
        if (!confirm(`Delete “${p.title}”?`)) return;
        const { error } = await db.from("projects").delete().eq("id", p.id);
        if (error) alert("Delete failed: " + error.message); else loadProjects();
      };
      list.append(mk("div", { className: "row" },
        mk("div", {}, mk("strong", { textContent: p.title }), mk("small", { textContent: `${p.year ?? ""} · ${(p.tech || []).join(", ")}` })),
        mk("div", { className: "btns" }, edit, del)));
    });
  }

  function fillForm(p) {
    $("form-title").textContent = "Edit project";
    $("p-id").value = p.id; $("p-title").value = p.title; $("p-summary").value = p.summary || "";
    $("p-tech").value = (p.tech || []).join(", "); $("p-year").value = p.year ?? "";
    $("p-image-url").value = p.image_url || ""; $("p-image-note").textContent = p.image_url ? "Current image kept unless you choose a new file." : "No image yet."; $("p-live").value = p.live_url || ""; $("p-repo").value = p.repo_url || ""; $("p-sort").value = p.sort ?? 0;
    $("p-cancel").hidden = false; window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function resetForm() { $("project-form").reset(); $("p-id").value = ""; $("p-image-url").value = ""; $("form-title").textContent = "Add project"; $("p-cancel").hidden = true; }
  $("p-cancel").onclick = resetForm;

  // ----- about text -----
  async function loadAbout() {
    const status = $("about-status");
    $("about-bio").value = cfg.bio;
    const { data, error } = await db.from("site_content").select("value").eq("key", "about").maybeSingle();
    if (error) {
      status.className = "err";
      status.textContent = "Could not load About text: " + error.message;
      return;
    }
    $("about-bio").value = data?.value ?? cfg.bio;
  }

  $("about-form").addEventListener("submit", async e => {
    e.preventDefault();
    const status = $("about-status");
    const button = $("about-save");
    const value = $("about-bio").value.trim();
    if (!value) {
      status.className = "err";
      status.textContent = "About text cannot be empty.";
      return;
    }

    status.className = "";
    status.textContent = "";
    button.disabled = true;
    const { error } = await db.from("site_content").upsert({ key: "about", value }, { onConflict: "key" });
    button.disabled = false;
    if (error) {
      status.className = "err";
      status.textContent = "About text was not saved: " + error.message;
      return;
    }
    status.className = "ok";
    status.textContent = "About text saved.";
  });

  $("project-form").addEventListener("submit", async e => {
    e.preventDefault();
    const row = {
      title: $("p-title").value.trim(),
      summary: $("p-summary").value.trim(),
      tech: $("p-tech").value.split(",").map(s => s.trim()).filter(Boolean),
      year: $("p-year").value ? Number($("p-year").value) : null,
      live_url: $("p-live").value.trim() || null,
      repo_url: $("p-repo").value.trim() || null,
      sort: Number($("p-sort").value) || 0
    };
    const s = $("p-status"); s.className = ""; s.textContent = "";
    row.image_url = $("p-image-url").value || null;
    const file = $("p-image").files[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) { s.className = "err"; s.textContent = "Image is larger than 3 MB. Choose a smaller file."; return; }
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
      const path = `${crypto.randomUUID()}.${ext}`;
      s.textContent = "Uploading image…";
      const up = await db.storage.from("project-images").upload(path, file, { contentType: file.type });
      if (up.error) { s.className = "err"; s.textContent = "Image upload failed: " + up.error.message; return; }
      row.image_url = db.storage.from("project-images").getPublicUrl(path).data.publicUrl;
    }
    const id = $("p-id").value;
    const { error } = id ? await db.from("projects").update(row).eq("id", id) : await db.from("projects").insert(row);
    if (error) { s.className = "err"; s.textContent = "Not saved: " + error.message + " (is your account in the admins table?)"; return; }
    s.className = "ok"; s.textContent = "Project saved."; resetForm(); loadProjects();
  });

  // ----- messages -----
  async function loadMessages() {
    const { data, error } = await db.from("messages").select("*").order("created_at", { ascending: false });
    const list = $("m-list"); list.innerHTML = "";
    if (error) { list.textContent = "Could not load messages."; return; }
    if (!data.length) list.textContent = "No messages yet.";
    data.forEach(m => {
      const del = mk("button", { className: "ghost danger", textContent: "Delete" });
      del.onclick = async () => { if (confirm("Delete this message?")) { await db.from("messages").delete().eq("id", m.id); loadMessages(); } };
      list.append(mk("div", { className: "msg" },
        mk("strong", { textContent: m.name }), document.createTextNode(" "),
        mk("a", { href: "mailto:" + m.email, textContent: m.email }),
        mk("small", { textContent: " · " + new Date(m.created_at).toLocaleString(), style: "color:var(--muted)" }),
        mk("p", { textContent: m.message }), del));
    });
  }

  route();
})();
