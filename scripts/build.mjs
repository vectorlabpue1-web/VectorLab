import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    siteConfig,
    obtenerServiciosVisibles,
    obtenerPromocionesVisibles,
    obtenerGaleriaVisibles,
    obtenerUrlPublica
} from '../js/database.js';
import { renderizarServiciosHTML } from '../js/templates.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const STATIC_ASSETS = [
    'css/bootstrap.min.css',
    'css/styles.css',
    'js/bootstrap.bundle.min.js',
    'js/database.js',
    'js/templates.js',
    'js/main.js',
    'assets/img/lobo.png',
    'assets/img/vectorlabletras.png',
    'assets/img/letras_vl.png',
    'assets/img/mascota_hero.png'
];

const PARTIALS = [
    { id: 'comp-navbar', file: 'components/navbar.html', alwaysRender: true },
    { id: 'comp-hero', file: 'components/hero.html', alwaysRender: true },
    { id: 'comp-servicios', file: 'components/servicios.html', alwaysRender: true },
    { id: 'comp-descuentos', file: 'components/descuentos.html', alwaysRender: false },
    { id: 'comp-galeria', file: 'components/galeria.html', alwaysRender: false },
    { id: 'comp-nosotros', file: 'components/nosotros.html', alwaysRender: true },
    { id: 'comp-mision', file: 'components/mision.html', alwaysRender: true },
    { id: 'comp-beneficios', file: 'components/beneficios.html', alwaysRender: true },
    { id: 'comp-faq', file: 'components/faq.html', alwaysRender: true },
    { id: 'comp-footer', file: 'components/footer.html', alwaysRender: true },
    { id: 'comp-modal', file: 'components/modal.html', alwaysRender: true }
];

function leerTexto(relPath) {
    return fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
}

function escribirArchivo(relPath, content) {
    const target = path.join(DIST_DIR, relPath);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content, 'utf8');
}

function copiarListaBlanca(archivos) {
    for (const relPath of archivos) {
        const src = path.join(ROOT_DIR, relPath);
        const dst = path.join(DIST_DIR, relPath);
        if (!fs.existsSync(src)) {
            throw new Error(`Falta archivo requerido para build: ${relPath}`);
        }
        fs.mkdirSync(path.dirname(dst), { recursive: true });
        fs.copyFileSync(src, dst);
    }
}

function recolectarImagenesActivas(serviciosVisibles) {
    const rutas = new Set(STATIC_ASSETS);
    if (siteConfig.ogImagePath) rutas.add(siteConfig.ogImagePath);
    for (const servicio of serviciosVisibles) {
        if (servicio.imagen) rutas.add(servicio.imagen);
    }
    return Array.from(rutas);
}

function reemplazarContenedor(html, id, innerHtml, visible = true) {
    const regex = new RegExp(`<div id="${id}"[^>]*>\\s*</div>`);
    if (!regex.test(html)) {
        throw new Error(`No se encontró contenedor esperado en index.html: #${id}`);
    }

    const attrs = visible
        ? `id="${id}" data-prerendered="true"`
        : `id="${id}" class="d-none" hidden aria-hidden="true" data-prerendered="true"`;

    return html.replace(regex, `<div ${attrs}>\n${innerHtml}\n</div>`);
}

function aplicarUrlsPublicas(html) {
    const canonicalUrl = obtenerUrlPublica('', siteConfig);
    const ogImageUrl = obtenerUrlPublica(siteConfig.ogImagePath, siteConfig);
    const logoUrl = obtenerUrlPublica('assets/img/vectorlabletras.png', siteConfig);

    return html
        .replace(
            /(<link rel="canonical" href=")[^"]*(")/,
            `$1${canonicalUrl}$2`
        )
        .replace(
            /(<meta property="og:url" content=")[^"]*(")/,
            `$1${canonicalUrl}$2`
        )
        .replace(
            /(<meta property="og:image" content=")[^"]*(")/,
            `$1${ogImageUrl}$2`
        )
        .replace(
            /(<meta name="twitter:image" content=")[^"]*(")/,
            `$1${ogImageUrl}$2`
        )
        .replace(/https:\/\/vectorlab\.vectorlabpue1\.workers\.dev\/assets\/img\/vectorlabletras\.png/g, logoUrl)
        .replace(/https:\/\/vectorlab\.vectorlabpue1\.workers\.dev\/assets\/img\/mascota_hero\.png/g, ogImageUrl)
        .replace(/https:\/\/vectorlab\.vectorlabpue1\.workers\.dev\//g, canonicalUrl);
}

function generarRobotsTxt() {
    const sitemapUrl = obtenerUrlPublica('sitemap.xml', siteConfig);
    return `User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`;
}

function generarSitemapXml() {
    const homeUrl = obtenerUrlPublica('', siteConfig);
    const fecha = new Date().toISOString().slice(0, 10);
    return [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        '  <url>',
        `    <loc>${homeUrl}</loc>`,
        `    <lastmod>${fecha}</lastmod>`,
        '    <changefreq>weekly</changefreq>',
        '    <priority>1.0</priority>',
        '  </url>',
        '</urlset>',
        ''
    ].join('\n');
}

function verificarLimpiezaDist() {
    const prohibidos = [
        'AGENTS.md',
        'image.png',
        'docs',
        '.vectorlab',
        '.git',
        'components',
        'scripts',
        'package.json',
        'wrangler.jsonc'
    ];

    for (const rel of prohibidos) {
        if (fs.existsSync(path.join(DIST_DIR, rel))) {
            throw new Error(`Elemento privado o interno detectado en dist/: ${rel}`);
        }
    }
}

function build() {
    fs.rmSync(DIST_DIR, { recursive: true, force: true });
    fs.mkdirSync(DIST_DIR, { recursive: true });

    const serviciosVisibles = obtenerServiciosVisibles(siteConfig);
    const mostrarDescuentos = !siteConfig.modoPreapertura && siteConfig.mostrarNovedades && obtenerPromocionesVisibles(siteConfig).length > 0;
    const mostrarGaleria = !siteConfig.modoPreapertura && siteConfig.mostrarGaleria && obtenerGaleriaVisibles(siteConfig).length > 0;

    let html = aplicarUrlsPublicas(leerTexto('index.html'));

    for (const part of PARTIALS) {
        let visible = part.alwaysRender;
        if (part.id === 'comp-descuentos') visible = mostrarDescuentos;
        if (part.id === 'comp-galeria') visible = mostrarGaleria;

        let content = visible ? leerTexto(part.file).trim() : '';
        if (part.id === 'comp-servicios') {
            content = content.replace(
                '<div class="row g-4" id="servicios-grid"></div>',
                `<div class="row g-4" id="servicios-grid">\n${renderizarServiciosHTML(serviciosVisibles)}\n</div>`
            );
        }

        html = reemplazarContenedor(html, part.id, content, visible);
    }

    escribirArchivo('index.html', html);
    escribirArchivo('robots.txt', generarRobotsTxt());
    escribirArchivo('sitemap.xml', generarSitemapXml());

    const archivosPublicos = recolectarImagenesActivas(serviciosVisibles);
    copiarListaBlanca(archivosPublicos);
    verificarLimpiezaDist();

    const totalFiles = fs.readdirSync(DIST_DIR, { recursive: true }).filter((f) => {
        const full = path.join(DIST_DIR, f);
        return fs.statSync(full).isFile();
    });

    console.log(`Build estático completado en dist/ (${totalFiles.length} archivos públicos).`);
}

build();
