import {
    siteConfig,
    servicios,
    promociones,
    obtenerServiciosVisibles,
    obtenerPromocionesVisibles,
    obtenerGaleriaVisibles,
    obtenerRedesOficialesValidas
} from './database.js';
import {
    crearEtiquetasHTML,
    renderizarServiciosHTML,
    obtenerTextoAriaHeroSocial,
    renderizarRedesFooterHTML
} from './templates.js';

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

const MAX_FILE_BYTES = 5 * 1024 * 1024;

function establecerVisibilidadElemento(elemento, visible) {
    if (!elemento) return;
    elemento.classList.toggle('d-none', !visible);
    elemento.toggleAttribute('hidden', !visible);
    elemento.setAttribute('aria-hidden', String(!visible));
}

function actualizarEstadoChat(statusDiv, mensaje, variante = 'warning') {
    if (!statusDiv) return;
    statusDiv.classList.remove('d-none');
    statusDiv.className = `mt-2 text-center small text-${variante}`;
    statusDiv.textContent = mensaje;
}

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
        etiquetasEl.innerHTML = crearEtiquetasHTML(servicio.etiquetas);
    }

    if (descripcionEl) {
        descripcionEl.innerHTML = servicio.descripcion;
    }

    if (notaEl) {
        const nota = siteConfig.modoPreapertura
            ? siteConfig.estadoAviso
            : (servicio.notaConceptual || '');
        notaEl.textContent = nota;
        notaEl.classList.toggle('d-none', !nota);
    }
};

document.addEventListener('DOMContentLoaded', async () => {
    // Bloquear envíos en fase de captura antes de registrar manejadores interactivos
    aplicarBloqueoPreapertura();

    await cargarComponentes();

    aplicarVisibilidadSecciones();
    renderizarServicios();
    renderizarRedesOficiales();
    configurarNavegacionMovil();
    configurarBurbujaChat();
    configurarAnimacionesScroll();
});

async function cargarComponente({ id, url }) {
    const contenedor = document.getElementById(id);
    if (!contenedor) return;

    if (contenedor.dataset.prerendered === 'true') {
        return;
    }

    try {
        const response = await fetch(url);
        if (!response.ok) {
            console.error(`Error cargando componente ${url}:`, response.status);
            return;
        }
        contenedor.innerHTML = await response.text();
    } catch (error) {
        console.error(`Error de red al cargar ${url}:`, error);
    }
}

async function cargarComponentes() {
    await Promise.all(COMPONENTES.map(cargarComponente));
}

function deshabilitarControlesFormulario(form) {
    if (!form) return;
    form.setAttribute('aria-disabled', 'true');
    form.querySelectorAll('input, textarea, select, button').forEach((ctrl) => {
        ctrl.disabled = true;
        ctrl.tabIndex = -1;
    });
}

function aplicarBloqueoPreapertura() {
    if (!siteConfig.modoPreapertura && siteConfig.permitirFormularios && siteConfig.permitirEnvioExterno) {
        return;
    }

    document.addEventListener(
        'submit',
        (event) => {
            event.preventDefault();
            event.stopImmediatePropagation();
            actualizarEstadoChat(
                document.getElementById('chat-status'),
                'Preapertura: los formularios y envíos de archivos están desactivados.',
                'warning'
            );
        },
        true
    );

    const container = document.getElementById('chat-bubble-container');
    const panel = document.getElementById('chat-panel');
    const btn = document.getElementById('chat-bubble-btn');
    const form = document.getElementById('floating-chat-form');
    const statusDiv = document.getElementById('chat-status');

    deshabilitarControlesFormulario(form);
    actualizarEstadoChat(statusDiv, siteConfig.estadoAviso, 'warning');
    establecerVisibilidadElemento(panel, false);

    if (btn) {
        btn.disabled = true;
        btn.setAttribute('aria-hidden', 'true');
        btn.tabIndex = -1;
    }

    if (siteConfig.modoPreapertura || !siteConfig.mostrarBurbujaComercial) {
        establecerVisibilidadElemento(container, false);
    }
}

function aplicarVisibilidadSecciones() {
    const hayNovedades = obtenerPromocionesVisibles(siteConfig).length > 0;
    const hayGaleria = obtenerGaleriaVisibles(siteConfig).length > 0;

    const mostrarDescuentos = !siteConfig.modoPreapertura && siteConfig.mostrarNovedades && hayNovedades;
    const mostrarGaleria = !siteConfig.modoPreapertura && siteConfig.mostrarGaleria && hayGaleria;

    establecerVisibilidadElemento(document.getElementById('comp-descuentos'), mostrarDescuentos);
    establecerVisibilidadElemento(document.getElementById('comp-galeria'), mostrarGaleria);
}

function vincularDisparadoresModal(contenedor) {
    contenedor.querySelectorAll('[data-servicio-id]').forEach((trigger) => {
        if (trigger.dataset.modalBound === 'true') return;
        trigger.dataset.modalBound = 'true';
        trigger.addEventListener('click', () => {
            window.abrirModalServicio(trigger.getAttribute('data-servicio-id'));
        });
    });
}

function renderizarServicios() {
    const contenedor = document.getElementById('servicios-grid');
    if (!contenedor) return;

    // Preservar tarjetas ya prerenderizadas en dist/ y solo vincular eventos una vez
    const yaPrerenderizado =
        contenedor.dataset.prerendered === 'true' &&
        contenedor.querySelectorAll('.service-card').length > 0;

    if (!yaPrerenderizado) {
        const visibles = obtenerServiciosVisibles(siteConfig);
        contenedor.innerHTML = renderizarServiciosHTML(visibles);
    }

    vincularDisparadoresModal(contenedor);
}

function renderizarRedesOficiales() {
    const redes = obtenerRedesOficialesValidas(siteConfig);
    const heroBtn = document.getElementById('hero-social-btn');
    const footerRedes = document.getElementById('footer-redes');
    const hayRedes = redes.length > 0;

    establecerVisibilidadElemento(heroBtn, hayRedes);
    establecerVisibilidadElemento(footerRedes, hayRedes);

    if (!hayRedes) return;

    if (heroBtn) {
        heroBtn.href = redes[0].url;
        heroBtn.target = '_blank';
        heroBtn.rel = 'noopener noreferrer';
        heroBtn.setAttribute('aria-label', obtenerTextoAriaHeroSocial(redes[0]));
    }

    if (footerRedes) {
        const yaPrerenderizado =
            footerRedes.dataset.prerendered === 'true' &&
            footerRedes.querySelectorAll('a').length === redes.length;

        if (!yaPrerenderizado) {
            footerRedes.innerHTML = renderizarRedesFooterHTML(redes);
        }
    }
}

function configurarNavegacionMovil() {
    const menu = document.getElementById('menuNavegacion');
    if (menu && window.bootstrap?.Collapse) {
        menu.querySelectorAll('a.nav-link, a.btn').forEach((link) => {
            if (link.dataset.navBound === 'true') return;
            link.dataset.navBound = 'true';
            link.addEventListener('click', () => {
                if (menu.classList.contains('show')) {
                    window.bootstrap.Collapse.getOrCreateInstance(menu).hide();
                }
            });
        });
    }

    const modalFaqLink = document.getElementById('modal-faq-link');
    const modalEl = document.getElementById('servicioModal');
    if (modalFaqLink && modalEl && window.bootstrap?.Modal && modalFaqLink.dataset.modalFaqBound !== 'true') {
        modalFaqLink.dataset.modalFaqBound = 'true';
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

    try {
        const viewportThreshold = window.innerHeight * 0.95;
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

        elements.forEach((el) => {
            if (el.getBoundingClientRect().top < viewportThreshold) {
                el.classList.add('visible');
            } else {
                observer.observe(el);
            }
        });

        // Activar ocultamiento inicial solo tras inicializar el observador correctamente
        document.documentElement.classList.add('vl-anim-ready');
    } catch {
        document.documentElement.classList.remove('vl-anim-ready');
        elements.forEach((el) => el.classList.add('visible'));
    }
}

function leerArchivoBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(',')[1]);
        reader.onerror = (err) => reject(err);
        reader.readAsDataURL(file);
    });
}

async function prepararAdjuntoChat(fileInput) {
    if (!siteConfig.permitirAdjuntos || !fileInput || fileInput.files.length === 0) {
        return { fileName: '', mimeType: '', fileData: null };
    }

    const file = fileInput.files[0];
    if (file.size > MAX_FILE_BYTES) {
        throw new Error('Error: El archivo excede los 5MB permitidos.');
    }

    return {
        fileName: file.name,
        mimeType: file.type,
        fileData: await leerArchivoBase64(file)
    };
}

function construirPayloadChat(adjunto) {
    return {
        name: document.getElementById('chat-name')?.value || '',
        email: document.getElementById('chat-email')?.value || '',
        phone: document.getElementById('chat-phone')?.value || '',
        message: document.getElementById('chat-message')?.value || '',
        ...adjunto
    };
}

function establecerEstadoBotonEnvio(submitBtn, enviando) {
    if (!submitBtn) return;
    submitBtn.disabled = enviando;
    submitBtn.innerHTML = enviando
        ? '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Enviando...'
        : 'Enviar a VectorLab';
}

async function enviarSolicitudChat(payload) {
    const response = await fetch(siteConfig.cotizadorEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }
}

function configurarBurbujaChat() {
    if (
        siteConfig.modoPreapertura ||
        !siteConfig.permitirFormularios ||
        !siteConfig.mostrarBurbujaComercial ||
        !siteConfig.permitirEnvioExterno
    ) {
        return;
    }

    const btn = document.getElementById('chat-bubble-btn');
    const panel = document.getElementById('chat-panel');
    const closeBtn = document.getElementById('chat-close-btn');
    const form = document.getElementById('floating-chat-form');
    const statusDiv = document.getElementById('chat-status');
    const submitBtn = document.getElementById('chat-submit-btn');

    if (!btn || !panel || !form) return;

    btn.addEventListener('click', () => panel.classList.toggle('d-none'));
    closeBtn?.addEventListener('click', () => panel.classList.add('d-none'));

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (
            siteConfig.modoPreapertura ||
            !siteConfig.permitirFormularios ||
            !siteConfig.permitirEnvioExterno ||
            !siteConfig.cotizadorEndpoint
        ) {
            actualizarEstadoChat(statusDiv, 'Canal de solicitudes no habilitado todavía.', 'warning');
            return;
        }

        establecerEstadoBotonEnvio(submitBtn, true);
        actualizarEstadoChat(statusDiv, 'Procesando solicitud...', 'info');

        try {
            const adjunto = await prepararAdjuntoChat(document.getElementById('chat-file'));
            await enviarSolicitudChat(construirPayloadChat(adjunto));
            actualizarEstadoChat(statusDiv, '¡Solicitud enviada con éxito!', 'success');
            form.reset();
        } catch (error) {
            console.error('Error:', error);
            const mensaje = error?.message?.startsWith('Error:')
                ? error.message
                : 'Hubo un error de red al enviar.';
            actualizarEstadoChat(statusDiv, mensaje, 'danger');
        } finally {
            establecerEstadoBotonEnvio(submitBtn, false);
        }
    });
}
