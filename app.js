(() => {
  const cfg = window.NUGRAHA_CONFIG || {};
  const configured = cfg.supabaseUrl && !cfg.supabaseUrl.includes("PROJECT-ID") &&
    cfg.supabaseAnonKey && !cfg.supabaseAnonKey.includes("SUPABASE_ANON");
  const db = configured && window.supabase ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;
  const $ = id => document.getElementById(id);
  let products = [];
  let currentUser = null;
  let editingImageUrl = "";

  $("year").textContent = new Date().getFullYear();
  $("menuToggle").addEventListener("click", () => $("mainNav").classList.toggle("open"));
  document.querySelectorAll("#mainNav a").forEach(a => a.addEventListener("click", () => $("mainNav").classList.remove("open")));

  function toast(message) {
    const el = $("toast"); el.textContent = message; el.classList.add("show");
    setTimeout(() => el.classList.remove("show"), 3200);
  }
  function openModal() { $("adminModal").classList.add("open"); $("adminModal").setAttribute("aria-hidden","false"); }
  function closeModal() { $("adminModal").classList.remove("open"); $("adminModal").setAttribute("aria-hidden","true"); }
  $("loginOpen").addEventListener("click", openModal);
  $("modalClose").addEventListener("click", closeModal);
  $("adminModal").addEventListener("click", e => { if(e.target === $("adminModal")) closeModal(); });

  function safeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  function renderProducts() {
    const grid = $("productGrid");
    if (!products.length) { grid.innerHTML = '<div class="empty-products">Koleksi produk akan segera hadir.</div>'; return; }
    grid.innerHTML = products.map(p => `<article class="product-card">
      ${p.image_url ? `<img src="${safeText(p.image_url)}" alt="${safeText(p.name)}" loading="lazy">` : '<div class="product-placeholder"></div>'}
      <div class="product-info"><h3>${safeText(p.name)}</h3>
      ${p.price ? `<div class="product-price">${safeText(p.price)}</div>` : ""}
      <p>${safeText(p.description)}</p>
      <a href="https://wa.me/6285111362253?text=${encodeURIComponent("Halo, saya tertarik dengan produk " + p.name + ". Mohon informasi lebih lanjut.")}" target="_blank" rel="noopener">Tanya / Pesan via WhatsApp ↗</a></div></article>`).join("");
  }
  async function loadProducts() {
    if (!db) { products=[]; renderProducts(); return; }
    const {data,error} = await db.from("products").select("*").order("created_at",{ascending:false});
    if (error) { console.error(error); toast("Katalog belum dapat dimuat. Periksa pengaturan database."); return; }
    products = data || []; renderProducts(); renderAdminProducts();
  }
  function renderAdminProducts() {
    $("adminProducts").innerHTML = products.length ? products.map(p => `<div class="admin-product">
      ${p.image_url ? `<img src="${safeText(p.image_url)}" alt="">` : ""}
      <div><strong>${safeText(p.name)}</strong><small>${safeText(p.price || "Harga belum diisi")}</small></div>
      <div class="mini-actions"><button data-edit="${safeText(p.id)}">Edit</button><button data-delete="${safeText(p.id)}">Hapus</button></div>
    </div>`).join("") : '<p class="form-note">Belum ada produk.</p>';
    $("adminProducts").querySelectorAll("[data-edit]").forEach(b => b.addEventListener("click",()=>editProduct(b.dataset.edit)));
    $("adminProducts").querySelectorAll("[data-delete]").forEach(b => b.addEventListener("click",()=>deleteProduct(b.dataset.delete)));
  }
  function showDashboard() {
    $("loginPanel").hidden = true; $("dashboardPanel").hidden = false;
    $("loginOpen").textContent = "Dashboard Admin"; renderAdminProducts();
  }
  function showLogin() {
    $("loginPanel").hidden = false; $("dashboardPanel").hidden = true;
    $("loginOpen").textContent = "Login Admin";
  }
  async function checkSession() {
    if (!db) return;
    const {data} = await db.auth.getSession();
    currentUser = data.session?.user || null;
    if (currentUser && currentUser.email === cfg.adminEmail) showDashboard();
    else if (currentUser) await db.auth.signOut();
  }
  $("loginForm").addEventListener("submit", async e => {
    e.preventDefault();
    if (!db) { $("loginStatus").textContent = "Website belum terhubung ke Supabase. Isi konfigurasi di config.js terlebih dahulu."; return; }
    $("loginStatus").textContent = "Memeriksa akun...";
    const {data,error} = await db.auth.signInWithPassword({email:$("adminEmail").value.trim(),password:$("adminPassword").value});
    if (error) { $("loginStatus").textContent = "Login gagal: " + error.message; return; }
    if (data.user.email !== cfg.adminEmail) { await db.auth.signOut(); $("loginStatus").textContent = "Akun ini tidak memiliki akses admin."; return; }
    currentUser=data.user; $("loginStatus").textContent=""; showDashboard(); await loadProducts();
  });
  $("logoutButton").addEventListener("click", async()=>{ if(db) await db.auth.signOut(); currentUser=null; showLogin(); $("loginForm").reset(); toast("Anda telah keluar."); });
  function resetForm() {
    $("productForm").reset(); $("productId").value=""; editingImageUrl="";
    $("saveProduct").textContent="Simpan Produk";
  }
  $("resetProduct").addEventListener("click",resetForm);
  function editProduct(id) {
    const p=products.find(x=>String(x.id)===String(id)); if(!p)return;
    $("productId").value=p.id; $("productName").value=p.name; $("productPrice").value=p.price||"";
    $("productDescription").value=p.description; editingImageUrl=p.image_url||"";
    $("saveProduct").textContent="Perbarui Produk";
    $("productForm").scrollIntoView({behavior:"smooth",block:"start"});
  }
  async function uploadImage(file) {
    if (!file) return editingImageUrl;
    if (file.size > 5*1024*1024) throw new Error("Ukuran foto maksimal 5 MB.");
    if (!["image/jpeg","image/png","image/webp"].includes(file.type)) throw new Error("Gunakan foto JPG, PNG, atau WEBP.");
    const ext = file.name.split(".").pop().toLowerCase().replace(/[^a-z0-9]/g,"") || "jpg";
    const path = `${crypto.randomUUID()}.${ext}`;
    const {error} = await db.storage.from("product-images").upload(path,file,{upsert:false,contentType:file.type});
    if(error) throw error;
    const {data} = db.storage.from("product-images").getPublicUrl(path);
    return data.publicUrl;
  }
  $("productForm").addEventListener("submit", async e => {
    e.preventDefault();
    if (!db || !currentUser) { toast("Silakan login sebagai admin terlebih dahulu."); return; }
    const btn=$("saveProduct"); btn.disabled=true; btn.textContent="Menyimpan...";
    try {
      const imageUrl=await uploadImage($("productImage").files[0]);
      const payload={name:$("productName").value.trim(),price:$("productPrice").value.trim(),description:$("productDescription").value.trim(),image_url:imageUrl};
      const id=$("productId").value;
      const result=id ? await db.from("products").update(payload).eq("id",id) : await db.from("products").insert(payload);
      if(result.error) throw result.error;
      resetForm(); await loadProducts(); toast(id ? "Produk berhasil diperbarui." : "Produk berhasil ditambahkan.");
    } catch(err) { toast("Gagal menyimpan: "+err.message); }
    finally { btn.disabled=false; btn.textContent=$("productId").value ? "Perbarui Produk" : "Simpan Produk"; }
  });
  async function deleteProduct(id) {
    const p=products.find(x=>String(x.id)===String(id)); if(!p || !confirm(`Hapus produk "${p.name}"?`))return;
    const {error}=await db.from("products").delete().eq("id",id);
    if(error){toast("Gagal menghapus: "+error.message);return;}
    await loadProducts(); toast("Produk telah dihapus.");
  }
  loadProducts(); checkSession();
})();
