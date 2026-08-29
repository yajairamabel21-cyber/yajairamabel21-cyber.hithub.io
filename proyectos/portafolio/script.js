const themeButton = document.getElementById("themeButton");
const themeTransition = document.getElementById("themeTransition");
const dataUrl = "data.json?v=2026.08.28";

function setTheme(isDark) {
    document.body.classList.toggle("dark-mode", isDark);
    themeButton.setAttribute("aria-label", isDark ? "Activar modo claro" : "Activar modo oscuro");
    themeButton.title = isDark ? "Activar modo claro" : "Activar modo oscuro";
}

setTheme(localStorage.getItem("portfolio-theme") !== "light");
themeButton.addEventListener("click", () => {
    const isDark = !document.body.classList.contains("dark-mode");
    setTheme(isDark);
    localStorage.setItem("portfolio-theme", isDark ? "dark" : "light");
    themeTransition.classList.add("is-visible");
    window.setTimeout(() => themeTransition.classList.remove("is-visible"), 450);
});

const projectGrid = document.getElementById("projectGrid");
const projectFilters = document.getElementById("projectFilters");
const projectCountLabel = document.getElementById("projectCountLabel");
const track = document.getElementById("sliderTrack");
const dotsContainer = document.getElementById("dotsContainer");
let projects = [];
let currentIndex = 0;
let slideInterval;

function projectCard(project) {
    return `<a class="project-card ${project.id === "03" ? "featured" : ""}" data-category="${project.categoria}" href="${project.href}">
        <div class="project-image"><img src="${project.imagen}" alt="Vista previa del proyecto ${project.nombre}" loading="lazy" decoding="async"><span class="project-number">${project.id}</span></div>
        <div class="project-card-body"><small>${project.categoria}</small><h3>${project.nombre}</h3><p>${project.descripcion}</p><div class="tag-row">${project.tags.map(tag => `<span>${tag}</span>`).join("")}</div></div>
        <span class="arrow" aria-hidden="true">↗</span>
    </a>`;
}

function slideMarkup(project) {
    return `<article class="slide"><img src="${project.imagen}" alt="Proyecto destacado: ${project.nombre}" loading="lazy" decoding="async"><div class="slide-caption"><small>Proyecto ${project.id} · ${project.categoria}</small><strong>${project.nombre}</strong><p>${project.descripcion}</p><a href="${project.href}">Abrir proyecto ↗</a></div></article>`;
}

function updateSlider() {
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
    [...dotsContainer.children].forEach((dot, index) => dot.classList.toggle("active", index === currentIndex));
}
function goToSlide(index, restart = true) {
    currentIndex = (index + projects.length) % projects.length;
    updateSlider();
    if (restart) {
        clearInterval(slideInterval);
        slideInterval = window.setInterval(() => goToSlide(currentIndex + 1, false), 4500);
    }
}
function buildSlider() {
    track.innerHTML = projects.map(slideMarkup).join("");
    dotsContainer.innerHTML = projects.map((project, index) => `<button class="dot${index === 0 ? " active" : ""}" type="button" aria-label="Ir al proyecto ${project.id}"></button>`).join("");
    [...dotsContainer.children].forEach((dot, index) => dot.addEventListener("click", () => goToSlide(index)));
    goToSlide(0, false);
    slideInterval = window.setInterval(() => goToSlide(currentIndex + 1, false), 4500);
}

document.getElementById("nextBtn").addEventListener("click", () => goToSlide(currentIndex + 1));
document.getElementById("prevBtn").addEventListener("click", () => goToSlide(currentIndex - 1));

document.getElementById("sliderContainer").addEventListener("mouseenter", () => clearInterval(slideInterval));
document.getElementById("sliderContainer").addEventListener("mouseleave", () => {
    clearInterval(slideInterval);
    slideInterval = window.setInterval(() => goToSlide(currentIndex + 1, false), 4500);
});

function buildProjects() {
    const categories = ["Todos", ...new Set(projects.map(project => project.categoria))];
    projectFilters.innerHTML = categories.map((category, index) => `<button class="project-filter${index === 0 ? " active" : ""}" type="button" data-filter="${category}" aria-pressed="${index === 0}">${category}</button>`).join("");
    projectFilters.querySelectorAll(".project-filter").forEach(filter => filter.addEventListener("click", () => {
        projectFilters.querySelectorAll(".project-filter").forEach(item => { const active = item === filter; item.classList.toggle("active", active); item.setAttribute("aria-pressed", String(active)); });
        const value = filter.dataset.filter;
        projectGrid.querySelectorAll(".project-card").forEach(card => card.hidden = value !== "Todos" && card.dataset.category !== value);
    }));
    projectGrid.innerHTML = projects.map(projectCard).join("");
    projectCountLabel.textContent = `${String(projects.length).padStart(2, "0")} proyectos`;
}

const flipbookBook = document.getElementById("flipbookBook");
const flipbookLeft = document.getElementById("flipbookLeft");
const flipbookRight = document.getElementById("flipbookRight");
const flipbookTurn = document.getElementById("flipbookTurn");
const flipbookCounter = document.getElementById("flipbookCounter");
let flipbookPages = [];
let flipbookIndex = 0;
let flipbookStartX = 0;
let flipbookDragging = false;
let flipbookBusy = false;

function pageMarkup(page, side) {
    return `<span class="book-page-number">${page.numero}</span><span class="book-page-kicker">${page.kicker}</span><h3>${page.titulo}</h3><p>${page.texto}</p><span class="book-page-side">${side === "left" ? "Yajaira / proceso" : "Portafolio 2026"}</span>`;
}
function renderFlipbook() {
    if (!flipbookPages.length) return;
    const leftPage = flipbookPages[flipbookIndex];
    const rightPage = flipbookPages[flipbookIndex + 1] || flipbookPages[0];
    flipbookLeft.innerHTML = pageMarkup(leftPage, "left");
    flipbookRight.innerHTML = pageMarkup(rightPage, "right");
    flipbookCounter.textContent = `${String(flipbookIndex + 1).padStart(2, "0")} / ${String(flipbookPages.length).padStart(2, "0")}`;
}
function turnFlipbook(direction) {
    if (flipbookBusy) return;
    const nextIndex = flipbookIndex + direction * 2;
    if (nextIndex < 0 || nextIndex >= flipbookPages.length) return;
    flipbookBusy = true;
    flipbookTurn.innerHTML = pageMarkup(direction > 0 ? flipbookPages[flipbookIndex + 1] : flipbookPages[flipbookIndex], direction > 0 ? "right" : "left");
    flipbookBook.classList.remove("turn-next", "turn-prev");
    void flipbookBook.offsetWidth;
    flipbookBook.classList.add(direction > 0 ? "turn-next" : "turn-prev");
    window.setTimeout(() => {
        flipbookIndex = nextIndex;
        renderFlipbook();
        flipbookBook.classList.remove("turn-next", "turn-prev");
        flipbookBusy = false;
    }, 620);
}
function bindFlipbook() {
    document.getElementById("flipbookPrev").addEventListener("click", () => turnFlipbook(-1));
    document.getElementById("flipbookNext").addEventListener("click", () => turnFlipbook(1));
    flipbookBook.addEventListener("pointerdown", event => { flipbookStartX = event.clientX; flipbookDragging = true; flipbookBook.setPointerCapture(event.pointerId); });
    flipbookBook.addEventListener("pointerup", event => { if (!flipbookDragging) return; flipbookDragging = false; const distance = event.clientX - flipbookStartX; if (Math.abs(distance) > 70) turnFlipbook(distance < 0 ? 1 : -1); });
    flipbookBook.addEventListener("pointercancel", () => { flipbookDragging = false; });
}

function buildSkills(skills) {
    document.getElementById("skillsGrid").innerHTML = skills.map(skill => `<article class="skill-card"><span>${skill.numero}</span><h3>${skill.titulo}</h3><p>${skill.texto}</p><div class="tag-row">${skill.tags.map(tag => `<span>${tag}</span>`).join("")}</div></article>`).join("");
}
function buildCertificates(certificates) {
    document.getElementById("certificateGrid").innerHTML = certificates.map(item => `<article class="certificate-card ${item.placeholder ? "placeholder" : ""}"><span>${item.anio}</span><h3>${item.nombre}</h3><p>${item.institucion}</p>${item.placeholder ? "<small>Reemplaza este contenido con tu certificado real.</small>" : ""}</article>`).join("");
}
function buildSocials(socials) {
    document.getElementById("socialLinks").innerHTML = socials.map(item => `<a href="${item.url}" target="_blank" rel="noopener noreferrer" aria-label="${item.nombre}" title="${item.nombre}"><span class="social-icon">${item.icono === "github" ? "GH" : item.icono === "linkedin" ? "in" : "◎"}</span><span>${item.nombre}</span></a>`).join("");
}

async function init() {
    try {
        const response = await fetch(dataUrl);
        if (!response.ok) throw new Error("No se pudo cargar data.json");
        const portfolioData = await response.json();
        projects = portfolioData.proyectos || [];
        buildProjects();
        buildSlider();
        buildSkills(portfolioData.habilidades || []);
        buildCertificates(portfolioData.certificados || []);
        buildSocials(portfolioData.redes || []);
        flipbookPages = portfolioData.flipbook || [];
        renderFlipbook();
        bindFlipbook();
    } catch (error) {
        console.error(error);
        projectGrid.innerHTML = `<p class="load-error">No se pudo cargar el contenido del portafolio. Abre el proyecto mediante un servidor local.</p>`;
    }
}

const profileImage = document.getElementById("profileImage");
const profileCoin = profileImage.querySelector(".profile-coin");
let coinTimeout;
function startCoinFlip() {
    profileCoin.classList.remove("coin-forward", "coin-back");
    void profileCoin.offsetWidth;
    profileCoin.classList.add("coin-forward");
    profileCoin.addEventListener("animationend", showInformalSide, { once: true });
}
function showInformalSide() {
    coinTimeout = window.setTimeout(() => {
        profileCoin.classList.remove("coin-forward");
        void profileCoin.offsetWidth;
        profileCoin.classList.add("coin-back");
        profileCoin.addEventListener("animationend", showMainSide, { once: true });
    }, 15000);
}
function showMainSide() {
    profileCoin.classList.remove("coin-forward", "coin-back");
    coinTimeout = window.setTimeout(startCoinFlip, 15000);
}
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) coinTimeout = window.setTimeout(startCoinFlip, 15000);

init();
