# Vector Lab — tarea SEO para Codex

## Objetivo
Implementar SEO técnico y local sin cambiar la identidad visual, Vector Wolf ni la estrategia de preapertura. Repositorio VectorLab, rama base main. URL pública actual: https://vectorlab.vectorlabpue1.workers.dev/ (Cloudflare Workers; confirmar si será temporal).

## Flujo
Leer AGENTS.md si existe y revisar el árbol, configuración de despliegue y código actual. Trabajar en una rama feature/seo-vectorlab (reutilizarla si existe), no desplegar ni fusionar automáticamente. No sobrescribir cambios locales. Mantener HTML, CSS, Bootstrap y modularidad actuales.

## Tareas
- Crear robots.txt y sitemap.xml en la raíz de los recursos publicados, verificando la configuración real de Cloudflare. Sitemap: incluir únicamente URLs públicas canónicas, actualmente la portada; no incluir fragmentos #, componentes HTML internos ni rutas ficticias. Robots: permitir rastreo público de producción e indicar la URL absoluta del sitemap; restringir indexación de entornos de prueba con mecanismos adecuados (noindex o acceso protegido según corresponda; robots.txt no garantiza desindexación).
- Centralizar URL base configurable para migrar a dominio propio. Agregar canonical y og:url absolutos; completar og:image con un recurso oficial existente y verificable, y metadatos sociales. No inventar dominio, imágenes, perfiles o datos de contacto.
- Evaluar prerenderizado estático de contenido principal: index.html actualmente carga 11 componentes mediante js/main.js y fetch; conservar modularidad, diseño, accesibilidad, IDs y funcionamiento de modales. Evitar duplicación, pérdida de contenido o regresiones. Preferir generación estática reproducible si encaja con el despliegue; justificar alternativa si no.
- Revisar títulos, descripciones, H1/H2, textos alternativos, rendimiento móvil, tamaños y carga de imágenes; optimizar sin alterar logo ni mascota. Añadir JSON-LD con datos verificables de organización/sitio, sin inventar horarios, reseñas, ubicación exacta, disponibilidad ni servicios activos.
- SEO local: San Andrés Cholula y Puebla; corte y grabado láser y personalización como enfoque principal futuro; diseño gráfico, vectorización y desarrollo web como complementarios bajo consulta futura. No promocionar servicios no validados.
- Mantener preapertura: no afirmar que existe equipo láser ni que se reciben pedidos/cotizaciones; formularios, adjuntos, chat comercial, galería y promociones deben seguir desactivados/ocultos según configuración actual. Conservar activos oficiales de identidad sin regenerarlos.
- Preparar instrucciones de verificación de propiedad y envío de sitemap en Google Search Console; Google Business Profile y Analytics quedan sujetos a autorización, datos reales y requisitos aplicables. No insertar identificadores ficticios ni activar seguimiento sin autorización.
- Planear páginas individuales de servicios para el lanzamiento, no publicarlas como servicios activos ahora.

## Validación y entrega
Verificar HTML servido y renderizado, enlaces, canonical, sitemap XML válido, robots.txt, estados HTTP y tipos MIME, ausencia de indexación de componentes internos, responsive, accesibilidad, rendimiento y bloqueo de formularios en preapertura. Ejecutar pruebas disponibles y documentar resultados reales, limitaciones y archivos modificados. Comprobar URL pública después de un despliegue autorizado; no afirmar indexación ni posicionamiento garantizados. Entregar diff y resumen para revisión antes de fusionar.
