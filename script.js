/* =========================================================
   CLON YOUTUBE
   LÓGICA
========================================================= */

let appData = null;
let currentCategory = "Todos";


document.addEventListener("DOMContentLoaded", loadData);


/* =========================================================
   DATA
========================================================= */

async function loadData() {

    try {

        const response = await fetch("data.json?v=2026.08.26");

        if (!response.ok) {
            throw new Error("No se pudo cargar data.json");
        }

        appData = await response.json();

        renderCategories();
        renderVideos();
        renderShorts();
        setupEvents();

    } catch (error) {

        console.error(error);

        showToast(
            "No se pudo cargar data.json. Abre el proyecto mediante un servidor local."
        );
    }
}


/* =========================================================
   CATEGORÍAS
========================================================= */

function renderCategories() {

    const container =
        document.getElementById("categoryBar");

    container.innerHTML = "";

    appData.categorias.forEach(category => {

        const button =
            document.createElement("button");

        button.className =
            `category ${
                category === currentCategory ? "active" : ""
            }`;

        button.textContent = category;

        button.addEventListener("click", () => {

            currentCategory = category;

            document.querySelectorAll(".category")
                .forEach(item =>
                    item.classList.remove("active")
                );

            button.classList.add("active");

            renderVideos();
        });

        container.appendChild(button);
    });
}


/* =========================================================
   VIDEOS
========================================================= */

function getFilteredVideos() {

    if (currentCategory === "Todos") {
        return appData.videos;
    }

    return appData.videos.filter(video =>
        video.categorias.includes(currentCategory)
    );
}


function renderVideos() {

    const container =
        document.getElementById("videoGrid");

    const videos =
        getFilteredVideos();

    container.innerHTML = "";

    if (!videos.length) {

        container.innerHTML = `
            <p style="grid-column:1/-1;color:#606060;">
                No hay videos para esta categoría.
            </p>
        `;

        return;
    }

    videos.forEach(video => {

        const card =
            document.createElement("article");

        card.className = "video-card";

        card.innerHTML = `

            <div class="thumbnail-wrap">

                <img
                    class="thumbnail"
                    src="${video.portada}"
                    alt="${escapeHTML(video.titulo)}"
                    loading="lazy"
                >

                ${
                    video.duracion
                    ? `<span class="video-duration">${video.duracion}</span>`
                    : ""
                }

            </div>

            <div class="video-info">

                <img
                    class="channel-avatar"
                    src="${video.logo}"
                    alt="${escapeHTML(video.canal)}"
                    loading="lazy"
                >

                <div>

                    <h2 class="video-title">
                        ${escapeHTML(video.titulo)}
                    </h2>

                    <p class="channel-name">
                        ${escapeHTML(video.canal)}
                    </p>

                    <p class="video-meta">
                        ${escapeHTML(video.vistas)}
                        •
                        ${escapeHTML(video.fecha)}
                    </p>

                </div>

            </div>
        `;

        card.addEventListener("click", () => {

            if (video.video) {

                showToast(
                    `Video: ${video.titulo}`
                );

            } else {

                showToast(
                    "Este contenido no tiene video asociado."
                );
            }

        });

        container.appendChild(card);
    });
}


/* =========================================================
   SHORTS
========================================================= */

function renderShorts() {

    const container =
        document.getElementById("shortsGrid");

    container.innerHTML = "";

    appData.shorts.forEach(short => {

        const card =
            document.createElement("article");

        card.className = "short-card";

        card.innerHTML = `

            <img
                class="short-thumbnail"
                src="${short.portada}"
                alt="${escapeHTML(short.titulo)}"
                loading="lazy"
            >

            <h3 class="short-title">
                ${escapeHTML(short.titulo)}
            </h3>

            <p class="short-views">
                ${escapeHTML(short.vistas)}
            </p>
        `;

        card.addEventListener("click", () => {

            if (short.video) {
                showToast(`Short: ${short.titulo}`);
            }
        });

        container.appendChild(card);
    });
}


/* =========================================================
   EVENTOS
========================================================= */

function setupEvents() {

    const searchInput =
        document.getElementById("searchInput");

    const searchButton =
        document.getElementById("searchButton");

    const menuButton =
        document.getElementById("menuButton");

    const notificationButton =
        document.getElementById("notificationButton");

    const createButton =
        document.getElementById("createButton");

    const micButton =
        document.getElementById("micButton");

    const shortsMore =
        document.getElementById("shortsMore");


    searchButton.addEventListener(
        "click",
        () => searchVideos(searchInput.value)
    );


    searchInput.addEventListener(
        "keydown",
        event => {

            if (event.key === "Enter") {
                searchVideos(searchInput.value);
            }

        }
    );


    searchInput.addEventListener(
        "input",
        () => {

            if (searchInput.value.trim() === "") {
                renderVideos();
            }

        }
    );


    menuButton.addEventListener(
        "click",
        () => {

            document
                .getElementById("sidebar")
                .classList.toggle("open");

        }
    );


    notificationButton.addEventListener(
        "click",
        () => showToast("No tienes notificaciones nuevas.")
    );


    createButton.addEventListener(
        "click",
        () => showToast("Aquí se abrirá el menú Crear.")
    );


    micButton.addEventListener(
        "click",
        () => showToast("Búsqueda por voz.")
    );


    shortsMore.addEventListener(
        "click",
        () => showToast("Mostrando todos los Shorts.")
    );


    document.querySelectorAll(".mobile-nav-item")
        .forEach(item => {

            item.addEventListener("click", () => {

                document
                    .querySelectorAll(".mobile-nav-item")
                    .forEach(nav =>
                        nav.classList.remove("active")
                    );

                item.classList.add("active");
            });

        });
}


/* =========================================================
   BUSCADOR
========================================================= */

function searchVideos(query) {

    const normalized =
        query.trim().toLowerCase();

    if (!normalized) {
        renderVideos();
        return;
    }

    const results =
        appData.videos.filter(video => {

            const text = [
                video.titulo,
                video.canal,
                ...video.categorias
            ]
                .join(" ")
                .toLowerCase();

            return text.includes(normalized);
        });


    const container =
        document.getElementById("videoGrid");

    container.innerHTML = "";

    results.forEach(video => {

        const card =
            document.createElement("article");

        card.className = "video-card";

        card.innerHTML = `
            <div class="thumbnail-wrap">
                <img
                    class="thumbnail"
                    src="${video.portada}"
                    alt="${escapeHTML(video.titulo)}"
                    loading="lazy"
                >
                ${
                    video.duracion
                    ? `<span class="video-duration">${video.duracion}</span>`
                    : ""
                }
            </div>

            <div class="video-info">
                <img
                    class="channel-avatar"
                    src="${video.logo}"
                    alt="${escapeHTML(video.canal)}"
                >

                <div>
                    <h2 class="video-title">
                        ${escapeHTML(video.titulo)}
                    </h2>

                    <p class="channel-name">
                        ${escapeHTML(video.canal)}
                    </p>

                    <p class="video-meta">
                        ${escapeHTML(video.vistas)}
                        •
                        ${escapeHTML(video.fecha)}
                    </p>
                </div>
            </div>
        `;

        container.appendChild(card);
    });


    if (!results.length) {

        container.innerHTML = `
            <p style="
                grid-column:1/-1;
                color:#606060;
                padding:20px 0;
            ">
                No encontramos resultados para
                "<strong>${escapeHTML(query)}</strong>".
            </p>
        `;
    }
}


/* =========================================================
   UTILIDADES
========================================================= */

function escapeHTML(value) {

    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}


let toastTimer;

function showToast(message) {

    const toast =
        document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer =
        setTimeout(() => {
            toast.classList.remove("show");
        }, 2500);
}
