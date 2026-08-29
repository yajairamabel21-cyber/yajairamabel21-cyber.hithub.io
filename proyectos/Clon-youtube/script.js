let appData = null;
let activeCategory = "Todos";

const asset = (path) => `../../Clon-youtube/${path}?v=2026.08.26`;

async function loadData() {
    try {
        const response = await fetch("data.json?v=2026.08.26");
        if (!response.ok) throw new Error("data.json no disponible");
        appData = await response.json();
        renderCategories();
        renderChannels();
        renderFeatured();
        renderVideos();
        renderShorts();
        bindInteractions();
    } catch (error) {
        document.getElementById("mainContent").innerHTML = `<div class="empty-state"><h2>No se pudo cargar la página</h2><p>Abre el proyecto con un servidor local para cargar data.json.</p></div>`;
        console.error(error);
    }
}

function renderCategories() {
    const row = document.getElementById("categoryRow");
    row.innerHTML = appData.categorias.map((category, index) => `<button class="category ${index === 0 ? "active" : ""}" data-category="${category}">${category}</button>`).join("");
}

function renderChannels() {
    document.getElementById("channelNav").innerHTML = appData.canales.map(channel => `<a class="channel-link" href="#canal-${channel.id}"><img src="${asset(channel.logo)}" alt=""><span>${channel.nombre}</span>${channel.nuevo ? '<i class="live-dot"></i>' : ""}</a>`).join("");
}

function channelById(id) { return appData.canales.find(channel => channel.id === id) || appData.canales[0]; }

function mediaMarkup(item, featured = false) {
    const source = item.video ? asset(item.video) : asset(item.imagen);
    const media = item.video ? `<video src="${source}" muted loop playsinline preload="metadata"></video>` : `<img src="${source}" alt="${item.titulo}" loading="lazy">`;
    return `<div class="${featured ? "featured-media" : "thumbnail"}">${media}${!featured && item.duracion ? `<span class="duration">${item.duracion}</span>` : ""}</div>`;
}

function renderFeatured() {
    const item = appData.destacado;
    const channel = channelById(item.canalId);
    document.getElementById("featuredSection").innerHTML = `${mediaMarkup(item, true)}<div class="featured-info"><span class="eyebrow">Selección para ti</span><h2>${item.titulo}</h2><p>${item.descripcion}</p><div class="featured-meta"><img src="${asset(channel.logo)}" alt=""><span>${channel.nombre} · ${item.vistas} · ${item.fecha}</span></div></div>`;
}

function renderVideos() {
    const query = document.getElementById("searchInput").value.trim().toLowerCase();
    const items = appData.videos.filter(item => (activeCategory === "Todos" || item.categoria === activeCategory) && (!query || `${item.titulo} ${channelById(item.canalId).nombre}`.toLowerCase().includes(query)));
    document.getElementById("videoGrid").innerHTML = items.length ? items.map((item, index) => {
        const channel = channelById(item.canalId);
        return `<article class="video-card" style="animation-delay:${index * 45}ms"><div class="video-link">${mediaMarkup(item)}</div><div class="video-details"><img class="channel-avatar" src="${asset(channel.logo)}" alt="${channel.nombre}"><div><h3 class="video-title">${item.titulo}</h3><p class="video-channel">${channel.nombre}</p><p class="video-stats">${item.vistas} · ${item.fecha}</p></div></div></article>`;
    }).join("") : '<p class="empty-state">No encontramos videos con esa búsqueda.</p>';
}

function renderShorts() {
    document.getElementById("shortsGrid").innerHTML = appData.shorts.map(item => `<article class="short-card"><div class="thumbnail"><img src="${asset(item.imagen || "IMG/short.png")}" alt="${item.titulo}" loading="lazy"></div><h3 class="video-title">${item.titulo}</h3><p class="video-stats">${item.vistas} visualizaciones</p></article>`).join("");
}

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("visible");
    window.setTimeout(() => toast.classList.remove("visible"), 2200);
}

function bindInteractions() {
    document.getElementById("categoryRow").addEventListener("click", event => {
        const button = event.target.closest("[data-category]");
        if (!button) return;
        activeCategory = button.dataset.category;
        document.querySelectorAll(".category").forEach(item => item.classList.toggle("active", item === button));
        renderVideos();
    });
    document.getElementById("searchForm").addEventListener("submit", event => { event.preventDefault(); renderVideos(); });
    document.getElementById("searchInput").addEventListener("input", renderVideos);
    document.getElementById("sortButton").addEventListener("click", () => showToast("Orden: más recientes"));
    document.getElementById("createButton").addEventListener("click", () => showToast("El menú de creación está listo"));
    document.getElementById("notificationsButton").addEventListener("click", () => showToast("No tienes notificaciones nuevas"));
    document.getElementById("closeShorts").addEventListener("click", () => document.getElementById("shortsSection").hidden = true);
    document.getElementById("menuButton").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));
}

loadData();
