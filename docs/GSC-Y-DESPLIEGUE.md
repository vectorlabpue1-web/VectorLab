# Guía de despliegue limpio y Google Search Console (Vector Lab)

## 1. Configuración en Cloudflare Workers (`wrangler.jsonc`)
- **Archivo fuente:** `wrangler.jsonc` (`name: "vectorlab"`, `compatibility_date: "2026-12-12"`).
- **Build sin duplicación:** `wrangler.jsonc` ya declara `"build": { "command": "node scripts/build.mjs" }`. En el panel de **Cloudflare Workers → Settings → Builds & Deployments**:
  - **Build command:** dejar **vacío** (o no repetir `npm run build` / `node scripts/build.mjs`) para que no se ejecute dos veces.
  - **Deploy command:** `npx wrangler deploy`.
  - **Directorio servido:** `./dist` (leído automáticamente desde `assets.directory` en `wrangler.jsonc`, con `not_found_handling: "none"`).
- **Preview protegida (ramas de prueba):**
  - En ramas distintas de `main` usar vista previa (`npx wrangler versions upload`) protegida mediante **Cloudflare Access** o restringiendo indexación con cabecera HTTP `X-Robots-Tag: noindex` antes de cualquier prueba pública.
- **Qué incluye `dist/` (13 archivos):** `index.html` prerenderizado, `robots.txt`, `sitemap.xml`, `css/bootstrap.min.css`, `css/styles.css`, `js/bootstrap.bundle.min.js`, `js/database.js`, `js/templates.js`, `js/main.js` y únicamente los 4 recursos de identidad activos en `assets/img/`.
- **Qué queda excluido de `dist/`:** `AGENTS.md`, `docs/`, `.vectorlab/`, `.git/`, `components/` sueltos, `scripts/`, `package.json`, `wrangler.jsonc`, mapas `.map` e imágenes históricas archivadas.
- **Validación posterior al despliegue:** comprobar HTTP `200` en `/`, `/robots.txt`, `/sitemap.xml`, `/assets/img/mascota_hero.png`, enlace oficial de Facebook (`https://www.facebook.com/profile.php?id=61597128433005`), `canonical`, `og:url`, `og:image`, `sameAs` en `JSON-LD`, y HTTP `404` en `/AGENTS.md`, `/docs/SEO-PLAN.md`, `/.vectorlab/`, `/.git/HEAD`, `/image.png`.
- **Reversión rápida (rollback):** en Cloudflare Workers → *Deployments* → seleccionar el deployment verificado anterior y pulsar *Rollback* (o `npx wrangler rollback`), o en Git revertir con `git revert <sha>` (sin `reset --hard` ni force push).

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
