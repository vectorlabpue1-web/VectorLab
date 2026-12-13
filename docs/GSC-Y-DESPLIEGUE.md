# Guía de despliegue limpio y Google Search Console (Vector Lab)

## 1. Despliegue estático en Cloudflare Workers (`wrangler.jsonc`)
- **Comando de build:** `node scripts/build.mjs` (o `npm run build`).
- **Directorio servido:** `./dist` (definido en `wrangler.jsonc` con `not_found_handling: "none"`).
- **Qué incluye `dist/`:** `index.html` prerenderizado, `robots.txt`, `sitemap.xml`, `css/bootstrap.min.css`, `css/styles.css`, `js/bootstrap.bundle.min.js`, `js/database.js`, `js/templates.js`, `js/main.js` y únicamente los 4 recursos de identidad activos en `assets/img/`.
- **Qué queda excluido de `dist/`:** `AGENTS.md`, `docs/`, `.vectorlab/`, `.git/`, `components/` sueltos, `scripts/`, `package.json`, `wrangler.jsonc`, mapas `.map` e imágenes históricas archivadas.
- **Reversión rápida (rollback):** en Cloudflare Workers → *Deployments* → seleccionar el deployment verificado anterior y pulsar *Rollback*, o en Git revertir el último commit con `git revert <sha>` (sin `reset --hard` ni force push).

## 2. Migración futura a dominio propio
1. Actualizar `siteConfig.baseUrl` en `js/database.js` con el dominio definitivo HTTPS (sin slash final).
2. Ejecutar `node scripts/build.mjs` para regenerar `dist/index.html` (`canonical`, `og:url`, `og:image`, `JSON-LD`), `dist/robots.txt` y `dist/sitemap.xml` (y sincronizar `robots.txt` / `sitemap.xml` en raíz).
3. En el subdominio temporal `*.workers.dev`, restringir indexación con cabecera HTTP `X-Robots-Tag: noindex` (o Cloudflare Access) cuando el dominio definitivo esté activo.

## 3. Alta y verificación en Google Search Console (cuando Carlos autorice)
1. Entrar a Google Search Console con la cuenta del negocio y añadir la propiedad (`URL prefix` para `https://vectorlab.vectorlabpue1.workers.dev/` o `Domain` cuando exista dominio propio).
2. Verificar propiedad por registro DNS TXT (recomendado para dominio propio) o etiqueta `<meta name="google-site-verification" content="...">` autorizada por Carlos en `index.html`.
3. Enviar `sitemap.xml` desde la sección **Sitemaps** (`https://vectorlab.vectorlabpue1.workers.dev/sitemap.xml`).
4. Ejecutar **Inspección de URLs** sobre la portada para confirmar renderizado, canonical e indexabilidad.
5. Google Business Profile y Google Analytics quedan pendientes para cuando existan ubicación física abierta al público, autorización de Carlos e instrumento de privacidad.

## 4. Plan de páginas futuras por servicio (solo tras apertura)
Cuando Carlos autorice la apertura comercial y existan servicios activos confirmados, evaluar páginas dedicadas sin activarlas todavía en preapertura:
- `/corte-grabado-laser/` (servicio protagonista)
- `/diseno-grafico-vectorizacion/` (complementario)
- `/desarrollo-web/` (complementario)
