import {
    siteConfig,
    servicios,
    promociones,
    obtenerServiciosVisibles,
    obtenerPromocionesVisibles,
    obtenerGaleriaVisibles
} from './database.js';

const COMPONENTES = [
    { id: 'comp-navbar', url: 'components/navbar.html' },
    { id: 'comp-hero', url: 'components/hero.html' },
    { id: 'comp-servicios', url: 'components/servicios.html' },
    { id: 'comp-descuentos', url: 'components/descuentos.html' },
    { id: 'comp-galeria', url: 'components/galeria.html' },
    { id: 'comp-nosotros', url: 'components/nosotros.html' },
    { id: 'comp-mision', url: 'components/mision.html' },
    { id: 'comp-beneficios', url: 'components/beneficios.html' },
    { id: 'comp-faq', url: 'components/faq.html' },
    { id: 'comp-footer', url: 'components/footer.html' },
    { id: 'comp-modal', url: 'components/modal.html' }
];

function buscarServicioVisible(identificador) {
    const visibles = obtenerServiciosVisibles(siteConfig);
    const porId = visibles.find((item) => item.id === String(identificador));
    if (porId) return porId;

    if (typeof identificador === 'number' && visibles[identificador]) {
        return visibles[identificador];
    }

    const legado = servicios[identificador];
    if (legado && visibles.some((item) => item.id === legado.id)) {
        return legado;
    }
    return null;
}

/**
 * Expone la apertura del modal para contratos HTML y navegación con teclado.
 */
window.abrirModalServicio = function (identificador) {
    const servicio = buscarServicioVisible(identificador);
    if (!servicio) return;

    const tituloEl = document.getElementById('servicioModalLabel');
    const etiquetasEl = document.getElementById('modal-etiquetas');
    const descripcionEl = document.getElementById('modal-descripcion');
    const notaEl = document.getElementById('modal-preapertura-nota');

    if (tituloEl) {
        tituloEl.textContent = `${servicio.id} · ${servicio.titulo}`;
    }

    if (etiquetasEl) {
        etiquetasEl.innerHTML = servicio.etiquetas
            .map((etiqueta) => `<span class="badge vl-tag-badge">${etiqueta}</span>`)
            .join('');
    }

    if (descripcionEl) {
        descripcionEl.innerHTML = servicio.descripcion;
    }

    if (notaEl) {
        notaEl.textContent = siteConfig.modoPreapertura
            ? siteConfig.estadoAviso
            : (servicio.notaConceptual || '');
        notaEl.classList.toggle('d-none', !notaEl.textContent);
    }
};

document.addEventListener('DOMContentLoaded', async () => {
    // Bloquear cualquier envío nativo o interactivo antes de registrar manejadores de negocio
    aplicarBloqueoPreapertura();

    await cargarComponentes();

    aplicarVisibilidadSecciones();
    renderizarServicios();
    renderizarRedesOficiales();
    configurarNavegacionMovil();
    configurarBurbujaChat();
    configurarAnimacionesScroll();
});

async function cargarComponentes() {
    await Promise.all(
        COMPONENTES.map(async (comp) => {
            const contenedor = document.getElementById(comp.id);
            if (!contenedor) return;
            try {
                const response = await fetch(comp.url);
                if (response.ok) {
                    contenedor.innerHTML = await response.text();
                } else {
                    console.error(`Error cargando componente ${comp.url}:`, response.status);
                }
            } catch (error) {
                console.error(`Error de red al cargar ${comp.url}:`, error);
            }
        })
    );
}

function aplicarBloqueoPreapertura() {
    if (!siteConfig.modoPreapertura && siteConfig.permitirFormularios && siteConfig.permitirEnvioExterno) {
        return;
    }

    // Intercepta cualquier submit en fase de captura (incluso con Enter)
    document.addEventListener(
        'submit',
        (event) => {
            event.preventDefault();
            event.stopImmediatePropagation();
            const statusDiv = document.getElementById('chat-status');
            if (statusDiv) {
                statusDiv.classList.remove('d-none');
                statusDiv.className = 'mt-2 text-center small text-warning';
                statusDiv.textContent = 'Preapertura: los formularios y envíos de archivos están desactivados.';
            }
        },
        true
    );

    const container = document.getElementById('chat-bubble-container');
    const panel = document.getElementById('chat-panel');
    const btn = document.getElementById('chat-bubble-btn');
    const form = document.getElementById('floating-chat-form');
    const statusDiv = document.getElementById('chat-status');

    if (form) {
        form.setAttribute('aria-disabled', 'true');
        form.querySelectorAll('input, textarea, select, button').forEach((ctrl) => {
            ctrl.disabled = true;
            ctrl.tabIndex = -1;
        });
    }

    if (statusDiv) {
        statusDiv.classList.remove('d-none');
        statusDiv.className = 'mt-2 text-center small text-warning';
        statusDiv.textContent = siteConfig.estadoAviso;
    }

    if (panel) {
        panel.classList.add('d-none');
        panel.setAttribute('aria-hidden', 'true');
    }

    if (btn) {
        btn.disabled = true;
        btn.setAttribute('aria-hidden', 'true');
        btn.tabIndex = -1;
    }

    if (container && (siteConfig.modoPreapertura || !siteConfig.mostrarBurbujaComercial)) {
        container.classList.add('d-none');
        container.setAttribute('hidden', '');
        container.setAttribute('aria-hidden', 'true');
    }
}

function aplicarVisibilidadSecciones() {
    const descuentosComp = document.getElementById('comp-descuentos');
    const galeriaComp = document.getElementById('comp-galeria');

    const hayNovedades = obtenerPromocionesVisibles(siteConfig).length > 0;
    const hayGaleria = obtenerGaleriaVisibles(siteConfig).length > 0;

    if (descuentosComp) {
        const ocultarDescuentos = siteConfig.modoPreapertura || !siteConfig.mostrarNovedades || !hayNovedades;
        descuentosComp.classList.toggle('d-none', ocultarDescuentos);
        descuentosComp.toggleAttribute('hidden', ocultarDescuentos);
        descuentosComp.setAttribute('aria-hidden', String(ocultarDescuentos));
    }

    if (galeriaComp) {
        const ocultarGaleria = siteConfig.modoPreapertura || !siteConfig.mostrarGaleria || !hayGaleria;
        galeriaComp.classList.toggle('d-none', ocultarGaleria);
        galeriaComp.toggleAttribute('hidden', ocultarGaleria);
        galeriaComp.setAttribute('aria-hidden', String(ocultarGaleria));
    }
}

function renderizarServicios() {
    const contenedor = document.getElementById('servicios-grid');
    if (!contenedor) return;

    const visibles = obtenerServiciosVisibles(siteConfig);
    contenedor.innerHTML = '';

    if (visibles.length === 0) {
        contenedor.innerHTML = `
            <div class="col-12">
                <div class="card service-card p-4 text-center">
                    <p class="mb-0 text-light">Estamos preparando nuestra oferta de servicios. Vuelve pronto.</p>
                </div>
            </div>
        `;
        return;
    }

    const principal = visibles.find((s) => s.destacado) || visibles[0];
    const secundarios = visibles.filter((s) => s.id !== principal.id);

    const renderTags = (etiquetas) =>
        etiquetas.map((etiqueta) => `<span class="badge vl-tag-badge">${etiqueta}</span>`).join('');

    const notaPrincipal = principal.notaConceptual
        ? `<p class="small vl-conceptual-note mb-3">${principal.notaConceptual}</p>`
        : '';

    const principalHTML = `
        <div class="col-12">
            <article class="card service-card vl-service-feature overflow-hidden">
                <div class="row g-0 align-items-stretch">
                    <div class="col-lg-7 p-4 p-md-5 d-flex flex-column justify-content-between">
                        <div>
                            <div class="d-flex flex-wrap align-items-center gap-2 mb-3">
                                <span class="vl-eyebrow mb-0">${principal.id} · SERVICIO PRINCIPAL</span>
                                <span class="badge vl-status-badge">${principal.estadoEtiqueta}</span>
                            </div>
                            <h3 class="display-6 fw-bold text-white mb-3">${principal.titulo}</h3>
                            <p class="vl-text-secondary mb-3">${principal.resumen}</p>
                            <div class="d-flex flex-wrap gap-2 mb-3" aria-label="Aplicaciones previstas">
                                ${renderTags(principal.etiquetas)}
                            </div>
                            ${notaPrincipal}
                        </div>
                        <div class="pt-2">
                            <button
                                type="button"
                                class="btn btn-vl-primary px-4 py-2"
                                data-bs-toggle="modal"
                                data-bs-target="#servicioModal"
                                data-servicio-id="${principal.id}">
                                ${principal.cta}
                            </button>
                        </div>
                    </div>
                    <div class="col-lg-5 vl-feature-visual d-flex flex-column align-items-center justify-content-center p-4 p-md-5 text-center">
                        <div class="vl-reticle-box mb-3">
                            <img
                                src="${principal.imagen}"
                                alt="${principal.imagenAlt}"
                                width="1128"
                                height="523"
                                class="img-fluid vl-feature-img"
                                loading="lazy">
                        </div>
                        <span class="vl-concept-pill">Ejemplo conceptual · En preparación</span>
                    </div>
                </div>
            </article>
        </div>
    `;

    contenedor.insertAdjacentHTML('beforeend', principalHTML);

    secundarios.forEach((servicio) => {
        const nota = servicio.notaConceptual
            ? `<p class="small vl-conceptual-note mb-3">${servicio.notaConceptual}</p>`
            : '';

        const cardHTML = `
            <div class="col-md-6">
                <article class="card service-card vl-service-secondary h-100 p-4 d-flex flex-column justify-content-between">
                    <div>
                        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                            <span class="vl-eyebrow mb-0">${servicio.id} · COMPLEMENTARIO</span>
                            <span class="badge vl-status-badge-subtle">${servicio.estadoEtiqueta}</span>
                        </div>
                        <div class="d-flex align-items-center gap-3 mb-3">
                            <img
                                src="${servicio.imagen}"
                                alt="${servicio.imagenAlt}"
                                width="64"
                                height="64"
                                class="vl-secondary-thumb flex-shrink-0"
                                loading="lazy">
                            <h3 class="card-title h4 mb-0 text-white">${servicio.titulo}</h3>
                        </div>
                        <p class="vl-text-secondary small mb-3">${servicio.resumen}</p>
                        <div class="d-flex flex-wrap gap-2 mb-3">
                            ${renderTags(servicio.etiquetas)}
                        </div>
                        ${nota}
                    </div>
                    <div class="pt-3 border-top border-secondary-subtle d-flex justify-content-between align-items-center">
                        <span class="small vl-text-muted">Bajo consulta futura</span>
                        <button
                            type="button"
                            class="btn btn-vl-link p-0"
                            data-bs-toggle="modal"
                            data-bs-target="#servicioModal"
                            data-servicio-id="${servicio.id}">
                            ${servicio.cta} <span aria-hidden="true">&rarr;</span>
                        </button>
                    </div>
                </article>
            </div>
        `;

        contenedor.insertAdjacentHTML('beforeend', cardHTML);
    });

    contenedor.querySelectorAll('[data-servicio-id]').forEach((trigger) => {
        trigger.addEventListener('click', () => {
            window.abrirModalServicio(trigger.getAttribute('data-servicio-id'));
        });
    });
}

function renderizarRedesOficiales() {
    const redes = Array.isArray(siteConfig.redesOficiales)
        ? siteConfig.redesOficiales.filter((r) => r && r.url && /^https?:\/\//i.test(r.url))
        : [];

    const heroBtn = document.getElementById('hero-social-btn');
    const footerRedes = document.getElementById('footer-redes');

    if (redes.length === 0) {
        if (heroBtn) {
            heroBtn.classList.add('d-none');
            heroBtn.setAttribute('hidden', '');
        }
        if (footerRedes) {
            footerRedes.classList.add('d-none');
            footerRedes.setAttribute('hidden', '');
        }
        return;
    }

    if (heroBtn) {
        heroBtn.href = redes[0].url;
        heroBtn.classList.remove('d-none');
        heroBtn.removeAttribute('hidden');
    }

    if (footerRedes) {
        footerRedes.classList.remove('d-none');
        footerRedes.removeAttribute('hidden');
        footerRedes.innerHTML = redes
            .map(
                (red) => `
                <a href="${red.url}" target="_blank" rel="noopener noreferrer" class="btn btn-vl-outline btn-sm px-3">
                    ${red.nombre}
                </a>`
            )
            .join('');
    }
}

function configurarNavegacionMovil() {
    const menu = document.getElementById('menuNavegacion');
    if (menu && window.bootstrap?.Collapse) {
        menu.querySelectorAll('a.nav-link, a.btn').forEach((link) => {
            link.addEventListener('click', () => {
                if (menu.classList.contains('show')) {
                    const instance = window.bootstrap.Collapse.getOrCreateInstance(menu);
                    instance.hide();
                }
            });
        });
    }

    const modalFaqLink = document.getElementById('modal-faq-link');
    const modalEl = document.getElementById('servicioModal');
    if (modalFaqLink && modalEl && window.bootstrap?.Modal) {
        modalFaqLink.addEventListener('click', () => {
            window.bootstrap.Modal.getOrCreateInstance(modalEl).hide();
        });
    }
}

function configurarAnimacionesScroll() {
    const elements = document.querySelectorAll('.fade-in-element');
    if (elements.length === 0) return;

    const prefersReducedMotion =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
        elements.forEach((el) => el.classList.add('visible'));
        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.08 }
    );

    elements.forEach((el) => observer.observe(el));
}

function configurarBurbujaChat() {
    if (siteConfig.modoPreapertura || !siteConfig.mostrarBurbujaComercial || !siteConfig.permitirEnvioExterno) {
        return;
    }

    const btn = document.getElementById('chat-bubble-btn');
    const panel = document.getElementById('chat-panel');
    const closeBtn = document.getElementById('chat-close-btn');
    const form = document.getElementById('floating-chat-form');
    const statusDiv = document.getElementById('chat-status');
    const submitBtn = document.getElementById('chat-submit-btn');

    if (!btn || !panel || !form) return;

    btn.addEventListener('click', () => {
        panel.classList.toggle('d-none');
    });

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            panel.classList.add('d-none');
        });
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (!siteConfig.permitirEnvioExterno || !siteConfig.cotizadorEndpoint) {
            if (statusDiv) {
                statusDiv.classList.remove('d-none');
                statusDiv.className = 'mt-2 text-center small text-warning';
                statusDiv.textContent = 'Canal de solicitudes no habilitado todavía.';
            }
            return;
        }

        const name = document.getElementById('chat-name')?.value || '';
        const email = document.getElementById('chat-email')?.value || '';
        const phone = document.getElementById('chat-phone')?.value || '';
        const message = document.getElementById('chat-message')?.value || '';
        const fileInput = document.getElementById('chat-file');

        if (submitBtn) {
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Enviando...';
            submitBtn.disabled = true;
        }
        if (statusDiv) {
            statusDiv.classList.remove('d-none');
            statusDiv.className = 'mt-2 text-center small text-info';
            statusDiv.textContent = 'Procesando solicitud...';
        }

        let fileData = null;
        let fileName = '';
        let mimeType = '';

        if (siteConfig.permitirAdjuntos && fileInput && fileInput.files.length > 0) {
            const file = fileInput.files[0];
            if (file.size > 5 * 1024 * 1024) {
                if (statusDiv) {
                    statusDiv.textContent = 'Error: El archivo excede los 5MB permitidos.';
                    statusDiv.className = 'mt-2 text-center small text-danger';
                }
                if (submitBtn) {
                    submitBtn.textContent = 'Enviar a VectorLab';
                    submitBtn.disabled = false;
                }
                return;
            }

            fileName = file.name;
            mimeType = file.type;
            fileData = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(String(reader.result).split(',')[1]);
                reader.onerror = (err) => reject(err);
                reader.readAsDataURL(file);
            });
        }

        const payload = { name, email, phone, message, fileName, mimeType, fileData };

        try {
            const response = await fetch(siteConfig.cotizadorEndpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            if (statusDiv) {
                statusDiv.textContent = '¡Solicitud enviada con éxito!';
                statusDiv.className = 'mt-2 text-center small text-success';
            }
            form.reset();
        } catch (error) {
            console.error('Error:', error);
            if (statusDiv) {
                statusDiv.textContent = 'Hubo un error de red al enviar.';
                statusDiv.className = 'mt-2 text-center small text-danger';
            }
        }

        if (submitBtn) {
            submitBtn.textContent = 'Enviar a VectorLab';
            submitBtn.disabled = false;
        }
    });
}
