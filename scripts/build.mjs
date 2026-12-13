import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    siteConfig,
    obtenerServiciosVisibles,
    obtenerPromocionesVisibles,
    obtenerGaleriaVisibles,
    obtenerUrlPublica,
    obtenerRedesOficialesValidas
} from '../js/database.js';
import {
    escaparHTML,
    renderizarServiciosHTML,
    obtenerTextoAriaHeroSocial,
    renderizarRedesFooterHTML
} from '../js/templates.js';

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
    'assets/img/mascota_hero.png',
    'assets/img/vectorlab-og-v1.png',
    'googlee7479e8db155df51.html'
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

function escribirArchivo(baseDir, relPath, content) {
    const target = path.join(baseDir, relPath);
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

function recolectarArchivosPublicos(serviciosVisibles) {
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

function prerenderizarServicios(content, serviciosVisibles) {
    if (serviciosVisibles.length === 0) {
        throw new Error('Debe existir al menos un servicio visible para el build estático.');
    }

    const marcador = '<div class="row g-4" id="servicios-grid"></div>';
    if (!content.includes(marcador)) {
        throw new Error('No se encontró el contenedor #servicios-grid en components/servicios.html.');
    }

    const gridHTML = renderizarServiciosHTML(serviciosVisibles);
    const totalTarjetas = (gridHTML.match(/class="card service-card/g) || []).length;
    if (totalTarjetas !== serviciosVisibles.length) {
        throw new Error(`Cantidad de tarjetas (${totalTarjetas}) no coincide con servicios visibles (${serviciosVisibles.length}).`);
    }

    for (const servicio of serviciosVisibles) {
        if (!gridHTML.includes(`data-servicio-id="${escaparHTML(servicio.id)}"`)) {
            throw new Error(`No se generó tarjeta prerenderizada para el servicio ${servicio.id}.`);
        }
    }

    return content.replace(
        marcador,
        `<div class="row g-4" id="servicios-grid" data-prerendered="true">\n${gridHTML}\n</div>`
    );
}

function prerenderizarHeroSocial(content, redes) {
    const heroBtnRegex = /<a id="hero-social-btn"[^>]*>.*?<\/a>/s;
    if (!heroBtnRegex.test(content)) {
        throw new Error('No se encontró #hero-social-btn en components/hero.html.');
    }

    if (redes.length === 0) {
        return content;
    }

    const principal = redes[0];
    const ariaLabel = obtenerTextoAriaHeroSocial(principal);
    const replacement = `<a id="hero-social-btn" href="${escaparHTML(principal.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escaparHTML(ariaLabel)}" class="btn btn-vl-outline btn-lg px-4">Síguenos</a>`;
    return content.replace(heroBtnRegex, replacement);
}

function prerenderizarFooterSocial(content, redes) {
    const footerRedesRegex = /<div id="footer-redes"[^>]*>.*?<\/div>/s;
    if (!footerRedesRegex.test(content)) {
        throw new Error('No se encontró #footer-redes en components/footer.html.');
    }

    if (redes.length === 0) {
        return content;
    }

    const linksHTML = renderizarRedesFooterHTML(redes);
    const replacement = `<div id="footer-redes" class="d-flex flex-wrap gap-2 justify-content-lg-end" data-prerendered="true">${linksHTML}</div>`;
    return content.replace(footerRedesRegex, replacement);
}

function actualizarJsonLd(html, redes) {
    const jsonLdRegex = /(<script type="application\/ld\+json">\s*)([\s\S]*?)(\s*<\/script>)/;
    const match = html.match(jsonLdRegex);
    if (!match) {
        throw new Error('No se encontró bloque JSON-LD en index.html.');
    }

    const canonicalUrl = obtenerUrlPublica('', siteConfig);
    const ogImageUrl = obtenerUrlPublica(siteConfig.ogImagePath, siteConfig);
    const logoUrl = obtenerUrlPublica('assets/img/vectorlabletras.png', siteConfig);

    const parsed = JSON.parse(match[2]);
    const graph = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [];
    const sameAsUrls = redes.map((r) => r.url);

    for (const node of graph) {
        if (node['@type'] === 'Organization') {
            node['@id'] = `${canonicalUrl}#organization`;
            node.url = canonicalUrl;
            node.logo = logoUrl;
            node.image = ogImageUrl;
            if (sameAsUrls.length > 0) {
                node.sameAs = sameAsUrls;
            } else {
                delete node.sameAs;
            }
        }
        if (node['@type'] === 'WebSite') {
            node['@id'] = `${canonicalUrl}#website`;
            node.url = canonicalUrl;
            node.publisher = { '@id': `${canonicalUrl}#organization` };
        }
    }

    const serialized = JSON.stringify(parsed, null, 2)
        .split('\n')
        .map((line) => `    ${line}`)
        .join('\n')
        .trimStart();

    return html.replace(jsonLdRegex, `$1${serialized}$3`);
}

function aplicarMetadatosPublicos(html, redes) {
    const canonicalUrl = obtenerUrlPublica('', siteConfig);
    const ogImageUrl = obtenerUrlPublica(siteConfig.ogImagePath, siteConfig);

    const conUrls = html
        .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${canonicalUrl}$2`)
        .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${canonicalUrl}$2`)
        .replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${ogImageUrl}$2`)
        .replace(/(<meta name="twitter:image" content=")[^"]*(")/, `$1${ogImageUrl}$2`);

    return actualizarJsonLd(conUrls, redes);
}

function generarRobotsTxt() {
    const sitemapUrl = obtenerUrlPublica('sitemap.xml', siteConfig);
    return `User-agent: *\nAllow: /\n\nSitemap: ${sitemapUrl}\n`;
}

function generarSitemapXml() {
    const homeUrl = obtenerUrlPublica('', siteConfig);
    const lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        '  <url>',
        `    <loc>${homeUrl}</loc>`
    ];

    if (typeof siteConfig.sitemapLastMod === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(siteConfig.sitemapLastMod)) {
        lines.push(`    <lastmod>${siteConfig.sitemapLastMod}</lastmod>`);
    }

    lines.push('    <changefreq>weekly</changefreq>');
    lines.push('    <priority>1.0</priority>');
    lines.push('  </url>');
    lines.push('</urlset>');
    lines.push('');

    return lines.join('\n');
}

function verificarManifiestoDist(archivosEsperados) {
    const prohibidos = [
        'AGENTS.md',
        'image.png',
        'docs',
        '.vectorlab',
        '.git',
        'components',
        'scripts',
        'src',
        'package.json',
        'wrangler.jsonc'
    ];

    for (const rel of prohibidos) {
        if (fs.existsSync(path.join(DIST_DIR, rel))) {
            throw new Error(`Elemento privado o interno detectado en dist/: ${rel}`);
        }
    }

    const reales = fs
        .readdirSync(DIST_DIR, { recursive: true })
        .filter((f) => fs.statSync(path.join(DIST_DIR, f)).isFile())
        .map((f) => f.replace(/\\/g, '/'))
        .sort();

    const esperados = new Set(['index.html', 'robots.txt', 'sitemap.xml', ...archivosEsperados]);
    if (reales.length !== esperados.size || reales.some((f) => !esperados.has(f))) {
        throw new Error(`Manifiesto de dist/ inesperado: ${reales.join(', ')}`);
    }

    const ogImg = fs.readFileSync(path.join(DIST_DIR, siteConfig.ogImagePath));
    if (ogImg.readUInt32BE(16) !== 1200 || ogImg.readUInt32BE(20) !== 630) {
        throw new Error(`Dimensiones inesperadas en ${siteConfig.ogImagePath}: se esperaba 1200x630.`);
    }

    return reales;
}

function build() {
    fs.rmSync(DIST_DIR, { recursive: true, force: true });
    fs.mkdirSync(DIST_DIR, { recursive: true });

    const serviciosVisibles = obtenerServiciosVisibles(siteConfig);
    const redesValidas = obtenerRedesOficialesValidas(siteConfig);
    const mostrarDescuentos = !siteConfig.modoPreapertura && siteConfig.mostrarNovedades && obtenerPromocionesVisibles(siteConfig).length > 0;
    const mostrarGaleria = !siteConfig.modoPreapertura && siteConfig.mostrarGaleria && obtenerGaleriaVisibles(siteConfig).length > 0;

    let html = aplicarMetadatosPublicos(leerTexto('index.html'), redesValidas);

    for (const part of PARTIALS) {
        let visible = part.alwaysRender;
        if (part.id === 'comp-descuentos') visible = mostrarDescuentos;
        if (part.id === 'comp-galeria') visible = mostrarGaleria;

        let content = visible ? leerTexto(part.file).trim() : '';
        if (visible && part.id === 'comp-servicios') {
            content = prerenderizarServicios(content, serviciosVisibles);
        } else if (visible && part.id === 'comp-hero') {
            content = prerenderizarHeroSocial(content, redesValidas);
        } else if (visible && part.id === 'comp-footer') {
            content = prerenderizarFooterSocial(content, redesValidas);
        }

        html = reemplazarContenedor(html, part.id, content, visible);
    }

    const robotsTxt = generarRobotsTxt();
    const sitemapXml = generarSitemapXml();

    escribirArchivo(DIST_DIR, 'index.html', html);
    escribirArchivo(DIST_DIR, 'robots.txt', robotsTxt);
    escribirArchivo(DIST_DIR, 'sitemap.xml', sitemapXml);

    // Mantener sincronizados los archivos de referencia en raíz con la salida de dist/
    escribirArchivo(ROOT_DIR, 'robots.txt', robotsTxt);
    escribirArchivo(ROOT_DIR, 'sitemap.xml', sitemapXml);

    const archivosPublicos = recolectarArchivosPublicos(serviciosVisibles);
    copiarListaBlanca(archivosPublicos);
    const manifiesto = verificarManifiestoDist(archivosPublicos);

    console.log(`Build estático completado en dist/ (${manifiesto.length} archivos públicos).`);
}

build();
