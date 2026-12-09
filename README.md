# HTL Electronics — Website

Sitio corporativo de **HTL Electronics** (robótica y automatización industrial).  
Stack: **Next.js 16** · **React 19** · **TypeScript** · **Tailwind CSS 4** · **Vercel**

**Dominio:** [www.htlelectronics.com](https://www.htlelectronics.com)

---

## Inicio rápido

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # Build de producción
npm run lint     # ESLint
```

### Variables de entorno

Crear `.env.local` con:

```env
NEXT_PUBLIC_SITE_URL=https://www.htlelectronics.com
BLOG_API_SECRET=tu-secreto-api
BLOB_READ_WRITE_TOKEN=vercel_blob_...
# Constancia fiscal (PDF cifrado en Blob privado). Recomendado: 32 bytes en base64 o 64 hex.
# Si falta, se deriva de SUPABASE_SERVICE_ROLE_KEY (solo como respaldo).
FISCAL_DOC_ENCRYPTION_KEY=
GEMINI_API_KEY=...          # Solo para HTL BOT (admin)
GEMINI_MODEL=gemini-2.0-flash
BLOG_USE_BLOB_LOCAL=false   # true para probar Blob en dev

# Catálogo TME (developers.tme.eu) — API v2 OAuth
TME_API_TOKEN=tu-token-de-aplicacion-50-caracteres
TME_API_SECRET=tu-secreto-de-aplicacion-20-caracteres
# Alias: TME_API_PRIVATE_KEY (mismo valor que TME_API_SECRET)
TME_API_COUNTRY=MX          # opcional; default MX = lista pública TME México en USD (HTL solo vende a MX). Evitar PL (doméstico PL→USD)
TME_API_LANGUAGE=es         # opcional, default es
TME_API_CURRENCY=USD        # opcional, default USD
TME_API_PRICE_CONTEXT=anonymous  # obligatorio en vitrina: precios públicos MX, no descuento de cuenta
```

---

## Estructura del proyecto

```
src/
├── app/           # Rutas App Router (páginas ES/EN, API, admin)
├── components/    # Componentes UI (~75)
├── contexts/      # React contexts (idioma, tema, acento, cotización)
├── data/          # Contenido y catálogos bilingües
├── hooks/         # Custom hooks
└── lib/           # Utilidades servidor/cliente, SEO, blog
data/              # Store JSON del blog (dev local)
docs/              # Documentación interna y guías
public/            # Assets estáticos (~182 archivos)
```

---

## Rutas principales

| ES | EN |
|----|-----|
| `/` | `/en` |
| `/sobre-nosotros` | `/en/about` |
| `/contacto` | `/en/contact` |
| `/blog` | `/en/blog` |
| `/productos/[slug]` | `/en/productos/[slug]` |
| `/soluciones/[slug]` | `/en/soluciones/[slug]` |
| `/servicios/[slug]` | `/en/servicios/[slug]` |
| `/partners/[slug]` | `/en/partners/[slug]` |
| `/electronic-components` | — (solo ES) |
| `/admin/blog` | Panel CMS (no indexado) |

---

## Blog

Fuentes de contenido fusionadas automáticamente:
1. Posts estáticos en código
2. Store JSON / Vercel Blob (CMS)
3. Feed LinkedIn (público)
4. Feed YouTube (RSS)

Ver `docs/GUIA-EDITORES-BLOG.md` para el manual del CMS.

---

## SEO

- Sitemap: `/sitemap.xml` y `/sitemap.txt`
- robots.txt: `public/robots.txt`
- JSON-LD Organization + WebSite en layout raíz
- Hreflang ES/EN en metadata y sitemap

Ver `docs/gsc-guide.md` y `docs/AUDITORIA-COMPLETA-2026.md`.

---

## Documentación

| Documento | Contenido |
|-----------|-----------|
| [AUDITORIA-COMPLETA-2026.md](docs/AUDITORIA-COMPLETA-2026.md) | Auditoría SEO, código y funcionamiento |
| [INVENTARIO-ARCHIVOS.md](docs/INVENTARIO-ARCHIVOS.md) | Qué hace cada archivo |
| [GUIA-EDITORES-BLOG.md](docs/GUIA-EDITORES-BLOG.md) | Manual CMS para marketing |
| [gsc-guide.md](docs/gsc-guide.md) | Google Search Console |
| [postman/](docs/postman/) | Colección API blog |

---

## Deploy

Desplegado en **Vercel**. Configurar variables de entorno en el dashboard de Vercel antes del primer deploy.

```bash
vercel --prod
```

---

## Scripts adicionales

```bash
npm run optimize:hero-video   # Optimiza vídeo hero (PowerShell)
```
