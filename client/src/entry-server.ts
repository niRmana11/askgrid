import { StrictMode, createElement } from 'react'
import { renderToString } from 'react-dom/server'

import App from './App'
import {
  SEO_PAGES,
  SITE_ORIGIN,
  buildStructuredData,
  getCanonicalUrl,
  resolveSeoPage,
} from './seo/pages'

export { SEO_PAGES, SITE_ORIGIN }

export function renderPage(path: string) {
  const page = resolveSeoPage(path)
  const html = renderToString(
    createElement(StrictMode, null, createElement(App, { initialPath: page.path })),
  )
  return {
    html,
    page,
    canonicalUrl: getCanonicalUrl(page.path),
    structuredDataJson: JSON.stringify(buildStructuredData(page)),
  }
}
