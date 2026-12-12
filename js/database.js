/**
 * Configuración centralizada y catálogo evolutivo de Vector Lab.
 * Fuente única para controlar modo preapertura, visibilidad de secciones y servicios.
 */

export const siteConfig = {
    modoPreapertura: true,
    marca: 'Vector Lab',
    eslogan: 'Tus ideas. Nuestra precisión.',
    ubicacion: 'San Andrés Cholula, Puebla, México',
    estadoAviso: 'Preapertura · Aún no contamos con equipo láser instalado. No recibimos pedidos, archivos, cobros ni cotizaciones de producción.',
    permitirFormularios: false,
    permitirAdjuntos: false,
    permitirEnvioExterno: false,
    mostrarBurbujaComercial: false,
    mostrarNovedades: false,
    mostrarGaleria: false,
    cotizadorEndpoint: '',
    redesOficiales: [
        // Agregar únicamente perfiles oficiales verificados y aprobados por Carlos:
        // { nombre: 'Facebook', etiqueta: 'FB', url: 'https://...' }
    ]
};

export const promociones = [
    {
        id: 1,
        servicioId: '01',
        titulo: 'Promo Apertura: Corte Láser',
        descripcion: '15% de descuento en tus primeros grabados en acrílico.',
        activa: false,
        estado: 'archivado'
    }
];

export const galeriaConceptos = [
    // Reservar para conceptos o trabajos reales aprobados con etiqueta explícita.
];

export const servicios = [
    {
        id: '01',
        slug: 'corte-grabado-laser',
        categoria: 'principal',
        estado: 'activo',
        activo: true,
        aprobado: true,
        disponibleEnPreapertura: true,
        destacado: true,
        orden: 1,
        fecha_publicacion: '2026-12-12',
        nuevo_hasta: null,
        estadoEtiqueta: 'PRÓXIMAMENTE',
        titulo: 'Corte y Grabado Láser',
        resumen: 'Nuestro enfoque principal futuro: grabado, personalización y corte de piezas a medida con precisión técnica. Actualmente en etapa de preapertura; aún no contamos con el equipo instalado.',
        imagen: 'assets/img/letras_vl.png',
        imagenAlt: 'Monograma VL de Vector Lab para el futuro estudio de corte y grabado láser',
        etiquetas: [
            'Personalización',
            'Decoración',
            'Repostería',
            'Recuerdos',
            'Eventos',
            'Proyectos especiales'
        ],
        ejemploConceptual: true,
        notaConceptual: 'Aplicaciones previstas · Ejemplo conceptual (servicio aún no disponible).',
        cta: 'Conocer enfoque láser',
        descripcion: 'Estamos preparando nuestro estudio en San Andrés Cholula, Puebla, con el corte y grabado láser como actividad principal futura.<br><br><strong>Aplicaciones previstas (ejemplos conceptuales):</strong> personalización, decoración, toppers para repostería, recuerdos para eventos y proyectos especiales.<br><br><strong>Estado actual:</strong> Preapertura. Aún no contamos con el equipo láser ni recibimos pedidos, archivos o cotizaciones de producción.'
    },
    {
        id: '02',
        slug: 'impresion-3d',
        categoria: 'archivo',
        estado: 'archivado',
        activo: false,
        aprobado: false,
        disponibleEnPreapertura: false,
        destacado: false,
        orden: 2,
        fecha_publicacion: null,
        nuevo_hasta: null,
        estadoEtiqueta: 'ARCHIVADO',
        titulo: 'Impresión 3D',
        resumen: 'Servicio archivado fuera del catálogo actual.',
        imagen: 'assets/img/impresion_3d_bg.png',
        imagenAlt: 'Referencia histórica archivada',
        etiquetas: ['Archivado'],
        ejemploConceptual: false,
        cta: 'No disponible',
        descripcion: 'Servicio archivado fuera del catálogo público vigente.'
    },
    {
        id: '03',
        slug: 'ploteo-de-planos',
        categoria: 'archivo',
        estado: 'archivado',
        activo: false,
        aprobado: false,
        disponibleEnPreapertura: false,
        destacado: false,
        orden: 3,
        fecha_publicacion: null,
        nuevo_hasta: null,
        estadoEtiqueta: 'ARCHIVADO',
        titulo: 'Ploteo de Planos',
        resumen: 'Servicio archivado fuera del catálogo actual.',
        imagen: 'assets/img/ploteo_planos_bg.png',
        imagenAlt: 'Referencia histórica archivada',
        etiquetas: ['Archivado'],
        ejemploConceptual: false,
        cta: 'No disponible',
        descripcion: 'Servicio archivado fuera del catálogo público vigente.'
    },
    {
        id: '04',
        slug: 'impresion-digital-copiado',
        categoria: 'archivo',
        estado: 'archivado',
        activo: false,
        aprobado: false,
        disponibleEnPreapertura: false,
        destacado: false,
        orden: 4,
        fecha_publicacion: null,
        nuevo_hasta: null,
        estadoEtiqueta: 'ARCHIVADO',
        titulo: 'Impresión Digital y Copiado',
        resumen: 'Servicio archivado fuera del catálogo actual.',
        imagen: 'assets/img/impresion_digital_bg.png',
        imagenAlt: 'Referencia histórica archivada',
        etiquetas: ['Archivado'],
        ejemploConceptual: false,
        cta: 'No disponible',
        descripcion: 'Servicio archivado fuera del catálogo público vigente.'
    },
    {
        id: '05',
        slug: 'corte-impresion-vinil',
        categoria: 'archivo',
        estado: 'archivado',
        activo: false,
        aprobado: false,
        disponibleEnPreapertura: false,
        destacado: false,
        orden: 5,
        fecha_publicacion: null,
        nuevo_hasta: null,
        estadoEtiqueta: 'ARCHIVADO',
        titulo: 'Corte e Impresión de Vinil',
        resumen: 'Servicio archivado fuera del catálogo actual.',
        imagen: 'assets/img/corte_vinil_bg.png',
        imagenAlt: 'Referencia histórica archivada',
        etiquetas: ['Archivado'],
        ejemploConceptual: false,
        cta: 'No disponible',
        descripcion: 'Servicio archivado fuera del catálogo público vigente.'
    },
    {
        id: '06',
        slug: 'diseno-grafico-vectorizacion',
        categoria: 'complementario',
        estado: 'activo',
        activo: true,
        aprobado: true,
        disponibleEnPreapertura: true,
        destacado: false,
        orden: 2,
        fecha_publicacion: '2026-12-12',
        nuevo_hasta: null,
        estadoEtiqueta: 'DISCIPLINA COMPLEMENTARIA',
        titulo: 'Diseño Gráfico y Vectorización',
        resumen: 'Actividad complementaria orientada a identidad visual, trazado vectorial limpio y preparación técnica de gráficos.',
        imagen: 'assets/img/vectorlabletras.png',
        imagenAlt: 'Tipografía oficial Vector Lab como referencia de diseño vectorial',
        etiquetas: ['Vectorización', 'Identidad visual', 'Preparación técnica'],
        ejemploConceptual: true,
        notaConceptual: 'Disciplina complementaria · Sin disponibilidad comercial confirmada todavía.',
        cta: 'Ver enfoque',
        descripcion: 'El diseño gráfico aplicado y la vectorización forman parte de las disciplinas complementarias de Vector Lab para estructurar trazos limpios e identidad visual.<br><br><strong>Estado actual:</strong> Disciplina complementaria en etapa de preapertura; aún no se reciben pedidos ni cotizaciones comerciales.'
    },
    {
        id: '07',
        slug: 'sublimacion',
        categoria: 'archivo',
        estado: 'archivado',
        activo: false,
        aprobado: false,
        disponibleEnPreapertura: false,
        destacado: false,
        orden: 7,
        fecha_publicacion: null,
        nuevo_hasta: null,
        estadoEtiqueta: 'ARCHIVADO',
        titulo: 'Sublimación',
        resumen: 'Servicio archivado fuera del catálogo actual.',
        imagen: 'assets/img/diseno_grafico_bg.png',
        imagenAlt: 'Referencia histórica archivada',
        etiquetas: ['Archivado'],
        ejemploConceptual: false,
        cta: 'No disponible',
        descripcion: 'Servicio archivado fuera del catálogo público vigente.'
    },
    {
        id: '08',
        slug: 'desarrollo-web-programacion',
        categoria: 'complementario',
        estado: 'activo',
        activo: true,
        aprobado: true,
        disponibleEnPreapertura: true,
        destacado: false,
        orden: 3,
        fecha_publicacion: '2026-12-12',
        nuevo_hasta: null,
        estadoEtiqueta: 'DISCIPLINA COMPLEMENTARIA',
        titulo: 'Desarrollo Web y Programación',
        resumen: 'Actividad complementaria enfocada en sitios web, interfaces modernas y herramientas digitales a medida.',
        imagen: 'assets/img/lobo.png',
        imagenAlt: 'Emblema Vector Wolf de Vector Lab',
        etiquetas: ['Sitios web', 'Interfaces', 'Soluciones digitales'],
        ejemploConceptual: true,
        notaConceptual: 'Disciplina complementaria · Sin disponibilidad comercial confirmada todavía.',
        cta: 'Ver enfoque',
        descripcion: 'El desarrollo web y la programación integran el componente digital de Vector Lab para construir presencias web limpias, accesibles y funcionales.<br><br><strong>Estado actual:</strong> Disciplina complementaria en etapa de preapertura; aún no se reciben pedidos ni cotizaciones comerciales.'
    }
];

function esFechaVigente(fechaPublicacion, referencia = new Date()) {
    if (!fechaPublicacion) return true;
    const parsed = new Date(`${fechaPublicacion}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return false;
    return parsed <= referencia;
}

/**
 * Regla única de visibilidad para servicios en el sitio público.
 */
export function esServicioVisible(servicio, config = siteConfig) {
    if (!servicio) return false;
    if (servicio.estado !== 'activo' || servicio.activo !== true) return false;
    if (servicio.aprobado !== true) return false;
    if (!esFechaVigente(servicio.fecha_publicacion)) return false;
    if (config.modoPreapertura && servicio.disponibleEnPreapertura !== true) return false;
    return true;
}

export function obtenerServiciosVisibles(config = siteConfig) {
    return servicios
        .filter((servicio) => esServicioVisible(servicio, config))
        .sort((a, b) => (a.orden ?? 999) - (b.orden ?? 999));
}

export function obtenerPromocionesVisibles(config = siteConfig) {
    if (config.modoPreapertura || !config.mostrarNovedades) return [];
    const visiblesIds = new Set(obtenerServiciosVisibles(config).map((s) => s.id));
    return promociones.filter(
        (promo) => promo.activa === true && promo.estado === 'activo' && visiblesIds.has(promo.servicioId)
    );
}

export function obtenerGaleriaVisibles(config = siteConfig) {
    if (config.modoPreapertura || !config.mostrarGaleria) return [];
    const visiblesIds = new Set(obtenerServiciosVisibles(config).map((s) => s.id));
    return galeriaConceptos.filter(
        (item) => item.estado === 'activo' && item.aprobado === true && visiblesIds.has(item.servicioId)
    );
}
