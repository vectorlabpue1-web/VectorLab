/**
 * Worker mínimo de enrutamiento para Cloudflare Workers Static Assets.
 *
 * Permite configurar `assets.html_handling = "none"` para servir archivos
 * de verificación exacta (como `googlee7479e8db155df51.html`) con HTTP 200
 * directo y sin redirecciones, manteniendo la portada en `/` y la redirección
 * canónica desde `/index.html`.
 */
export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        if (url.pathname === '/index.html') {
            url.pathname = '/';
            return Response.redirect(url.toString(), 308);
        }

        if (url.pathname === '/') {
            const indexUrl = new URL('/index.html', url.origin);
            return env.ASSETS.fetch(new Request(indexUrl, request));
        }

        return env.ASSETS.fetch(request);
    }
};
