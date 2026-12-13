/**
 * Plantillas puras compartidas entre el renderizado en navegador y el build estático.
 */

export function escaparHTML(valor) {
    return String(valor ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function crearEtiquetasHTML(etiquetas = []) {
    return etiquetas
        .map((etiqueta) => `<span class="badge vl-tag-badge">${escaparHTML(etiqueta)}</span>`)
        .join('');
}

export function crearTarjetaPrincipalHTML(servicio) {
    const nota = servicio.notaConceptual
        ? `<p class="small vl-conceptual-note mb-3">${escaparHTML(servicio.notaConceptual)}</p>`
        : '';

    return `
        <div class="col-12">
            <article class="card service-card vl-service-feature overflow-hidden">
                <div class="row g-0 align-items-stretch">
                    <div class="col-lg-7 p-4 p-md-5 d-flex flex-column justify-content-between">
                        <div>
                            <div class="d-flex flex-wrap align-items-center gap-2 mb-3">
                                <span class="vl-eyebrow mb-0">${escaparHTML(servicio.id)} · SERVICIO PRINCIPAL</span>
                                <span class="badge vl-status-badge">${escaparHTML(servicio.estadoEtiqueta)}</span>
                            </div>
                            <h3 class="display-6 fw-bold text-white mb-3">${escaparHTML(servicio.titulo)}</h3>
                            <p class="vl-text-secondary mb-3">${escaparHTML(servicio.resumen)}</p>
                            <div class="d-flex flex-wrap gap-2 mb-3" aria-label="Aplicaciones previstas">
                                ${crearEtiquetasHTML(servicio.etiquetas)}
                            </div>
                            ${nota}
                        </div>
                        <div class="pt-2">
                            <button
                                type="button"
                                class="btn btn-vl-primary px-4 py-2"
                                data-bs-toggle="modal"
                                data-bs-target="#servicioModal"
                                data-servicio-id="${escaparHTML(servicio.id)}">
                                ${escaparHTML(servicio.cta)}
                            </button>
                        </div>
                    </div>
                    <div class="col-lg-5 vl-feature-visual d-flex flex-column align-items-center justify-content-center p-4 p-md-5 text-center">
                        <div class="vl-reticle-box mb-3">
                            <img
                                src="${escaparHTML(servicio.imagen)}"
                                alt="${escaparHTML(servicio.imagenAlt)}"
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
}

export function crearTarjetaSecundariaHTML(servicio) {
    const nota = servicio.notaConceptual
        ? `<p class="small vl-conceptual-note mb-3">${escaparHTML(servicio.notaConceptual)}</p>`
        : '';

    return `
        <div class="col-md-6">
            <article class="card service-card vl-service-secondary h-100 p-4 d-flex flex-column justify-content-between">
                <div>
                    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                        <span class="vl-eyebrow mb-0">${escaparHTML(servicio.id)} · COMPLEMENTARIO</span>
                        <span class="badge vl-status-badge-subtle">${escaparHTML(servicio.estadoEtiqueta)}</span>
                    </div>
                    <div class="d-flex align-items-center gap-3 mb-3">
                        <img
                            src="${escaparHTML(servicio.imagen)}"
                            alt="${escaparHTML(servicio.imagenAlt)}"
                            width="64"
                            height="64"
                            class="vl-secondary-thumb flex-shrink-0"
                            loading="lazy">
                        <h3 class="card-title h4 mb-0 text-white">${escaparHTML(servicio.titulo)}</h3>
                    </div>
                    <p class="vl-text-secondary small mb-3">${escaparHTML(servicio.resumen)}</p>
                    <div class="d-flex flex-wrap gap-2 mb-3">
                        ${crearEtiquetasHTML(servicio.etiquetas)}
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
                        data-servicio-id="${escaparHTML(servicio.id)}">
                        ${escaparHTML(servicio.cta)} <span aria-hidden="true">&rarr;</span>
                    </button>
                </div>
            </article>
        </div>
    `;
}

export function renderizarServiciosHTML(visibles = []) {
    if (visibles.length === 0) {
        return `
            <div class="col-12">
                <div class="card service-card p-4 text-center">
                    <p class="mb-0 text-light">Estamos preparando nuestra oferta de servicios. Vuelve pronto.</p>
                </div>
            </div>
        `;
    }

    const principal = visibles.find((s) => s.destacado) || visibles[0];
    const secundarios = visibles.filter((s) => s.id !== principal.id);

    return [
        crearTarjetaPrincipalHTML(principal),
        ...secundarios.map(crearTarjetaSecundariaHTML)
    ].join('');
}

export function obtenerTextoAriaHeroSocial(red) {
    return `Síguenos en ${red.nombre} oficial de Vector Lab (se abre en una pestaña nueva)`;
}

export function renderizarRedesFooterHTML(redes = []) {
    return redes
        .map(
            (red) => `<a href="${escaparHTML(red.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escaparHTML(`Visitar ${red.nombre} oficial de Vector Lab (se abre en una pestaña nueva)`)}" class="btn btn-vl-outline btn-sm px-3">${escaparHTML(red.nombre)}</a>`
        )
        .join('');
}
