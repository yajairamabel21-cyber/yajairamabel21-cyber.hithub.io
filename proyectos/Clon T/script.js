const fallbackData = {
    usuario: { nombre: 'Yajaira Mora', telefono: '55 1234 5678' },
    banners: [
        { etiqueta: 'Oferta exclusiva', titulo: 'Duplica tus GB hoy', enlace: 'Conoce más' },
        { etiqueta: 'Nuevo beneficio', titulo: 'Apps sin límite', enlace: 'Descúbrelo' },
        { etiqueta: 'Para compartir', titulo: 'Regala datos a quien quieras', enlace: 'Ver detalles' }
    ],
    saldo: { monto: '$120.00', vence: 'Vence 30/08/2026', combo: 'Incluye un combo' },
    consumo: [
        { tipo: 'DATOS', valor: '6.4 GB', progreso: 64, color: '#16a085' },
        { tipo: 'VOZ', valor: '120 min', progreso: 48, color: '#f6b83f' },
        { tipo: 'SMS', valor: '80', progreso: 80, color: '#ee6685' }
    ]
};

async function loadData() {
    try {
        const response = await fetch('data.json?v=2026.08.26');
        if (!response.ok) throw new Error('No se pudo cargar data.json');
        return await response.json();
    } catch (error) {
        return fallbackData;
    }
}

function renderApp(data) {
    document.getElementById('userName').textContent = data.usuario.nombre;
    document.getElementById('userPhone').textContent = data.usuario.telefono;
    document.getElementById('balanceAmount').textContent = data.saldo.monto;
    document.getElementById('expiration').textContent = data.saldo.vence;
    document.getElementById('planName').textContent = data.saldo.combo;

    document.getElementById('bannerTrack').innerHTML = data.banners.map((banner) => `
        <article class="banner">
            <p>${banner.etiqueta}</p>
            <h2>${banner.titulo}</h2>
            <a href="#beneficios">${banner.enlace}</a>
        </article>
    `).join('');

    document.getElementById('usageGrid').innerHTML = data.consumo.map((item) => `
        <article class="usage-item">
            <div class="usage-ring" style="--progress: ${item.progreso}%; --ring-color: ${item.color};">
                <span class="usage-value">${item.valor}</span>
            </div>
            <span class="usage-label">${item.tipo}</span>
        </article>
    `).join('');
}

loadData().then(renderApp);
