import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const clientDir = path.resolve(__dirname, '..')
const distDir = path.join(clientDir, 'dist')
const ssrDir = path.join(clientDir, 'dist-ssr')

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function injectRouteIntoTemplate(template, { html, page, canonicalUrl, structuredDataJson }) {
  const safeTitle = escapeHtml(page.title)
  const safeDesc = escapeHtml(page.description)
  const safeUrl = escapeHtml(canonicalUrl)
  const safeJsonLd = structuredDataJson.replace(/</g, '\\u003c')

  let out = template
  out = out.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${safeTitle}</title>`)
  out = out.replace(
    /<meta name="description"[\s\S]*?\/>/,
    () => `<meta name="description" content="${safeDesc}" />`,
  )
  out = out.replace(
    /<link rel="canonical"[\s\S]*?\/>/,
    () => `<link rel="canonical" href="${safeUrl}" />`,
  )
  out = out.replace(
    /<meta property="og:url"[\s\S]*?\/>/,
    () => `<meta property="og:url" content="${safeUrl}" />`,
  )
  out = out.replace(
    /<meta property="og:title"[\s\S]*?\/>/,
    () => `<meta property="og:title" content="${safeTitle}" />`,
  )
  out = out.replace(
    /<meta property="og:description"[\s\S]*?\/>/,
    () => `<meta property="og:description" content="${safeDesc}" />`,
  )
  out = out.replace(
    /<meta name="twitter:title"[\s\S]*?\/>/,
    () => `<meta name="twitter:title" content="${safeTitle}" />`,
  )
  out = out.replace(
    /<meta name="twitter:description"[\s\S]*?\/>/,
    () => `<meta name="twitter:description" content="${safeDesc}" />`,
  )
  out = out.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    () => `<script type="application/ld+json">${safeJsonLd}</script>`,
  )
  out = out.replace('<!--app-html-->', () => html)

  if (out.includes('<!--app-html-->')) {
    throw new Error(`Prerender failed: placeholder still present for ${page.path}`)
  }
  if (!out.includes('<h1')) {
    throw new Error(`Prerender failed: missing <h1> in rendered HTML for ${page.path}`)
  }
  return out
}

function buildSitemapXml(pages, siteOrigin) {
  const lastmod = new Date().toISOString().slice(0, 10)
  const entries = pages.map((page) => {
    const loc = page.path === '/' ? `${siteOrigin}/` : `${siteOrigin}${page.path}`
    return [
      '  <url>',
      `    <loc>${loc}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      '    <changefreq>weekly</changefreq>',
      `    <priority>${page.priority}</priority>`,
      '  </url>',
    ].join('\n')
  })

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n')
}

async function main() {
  const templatePath = path.join(distDir, 'index.html')
  const template = fs.readFileSync(templatePath, 'utf-8')
  const ssrEntryUrl = pathToFileURL(path.join(ssrDir, 'entry-server.js')).href
  const { SEO_PAGES, SITE_ORIGIN, renderPage } = await import(ssrEntryUrl)

  for (const page of SEO_PAGES) {
    const rendered = renderPage(page.path)
    const finalHtml = injectRouteIntoTemplate(template, rendered)

    if (page.path === '/') {
      fs.writeFileSync(templatePath, finalHtml, 'utf-8')
    } else {
      const routeDir = path.join(distDir, page.path.replace(/^\/+/, ''))
      fs.mkdirSync(routeDir, { recursive: true })
      fs.writeFileSync(path.join(routeDir, 'index.html'), finalHtml, 'utf-8')
    }
  }

  fs.writeFileSync(
    path.join(distDir, 'sitemap.xml'),
    buildSitemapXml(SEO_PAGES, SITE_ORIGIN),
    'utf-8',
  )
  console.log(`Prerendered ${SEO_PAGES.length} static SEO routes and generated dist/sitemap.xml`)
}

try {
  await main()
} finally {
  fs.rmSync(ssrDir, { recursive: true, force: true })
}
