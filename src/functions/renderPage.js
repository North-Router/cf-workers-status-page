import { renderToString } from 'react-dom/server'

import Index from '../../pages/index'
import config from '../config'
import { getKVMonitors } from './helpers'
import { dataElementId, rootElementId } from './hydration'

// global helpers used by the theme switcher, rendered in <head> so the theme
// class is set before first paint
// NOTE: the upstream fork's yearly/monthly uptime summary was removed here -
// it fetched a third-party logger (cf-uptime-logger.svrtech.workers.dev) from
// every visitor's browser, leaking visitor IPs and serving numbers not derived
// from this deployment's own KV state.
const headScript = `
          function setTheme(theme) {
            document.documentElement.classList.remove("dark", "light")
            document.documentElement.classList.add(theme)
            localStorage.theme = theme
          }

          (() => {
            const query = window.matchMedia("(prefers-color-scheme: dark)")
            query.addListener(() => {
              setTheme(query.matches ? "dark" : "light")
            })
            if (["dark", "light"].includes(localStorage.theme)) {
              setTheme(localStorage.theme)
            } else {
              setTheme(query.matches ? "dark" : "light")
            }
          })()
          `

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

// JSON embedded in a <script> tag; escaping "<" prevents a value such as a
// monitored site's statusText from closing the tag and injecting markup
const serializeProps = (props) =>
  JSON.stringify(props)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')

export async function renderPage(env) {
  // get KV data
  const kvMonitors = await getKVMonitors(env)

  const props = {
    config,
    kvMonitors: kvMonitors ? kvMonitors.monitors : {},
    kvMonitorsLastUpdate: kvMonitors ? kvMonitors.lastUpdate : {},
  }

  const app = renderToString(<Index {...props} />)

  return `<!DOCTYPE html><html lang="en"><head><meta name="viewport" content="width=device-width"/><meta charset="utf-8"/><title>${escapeHtml(
    config.settings.title,
  )}</title><link rel="stylesheet" href="./style.css"/><script>${headScript}</script></head><body><div id="${rootElementId}">${app}</div><script id="${dataElementId}" type="application/json">${serializeProps(
    props,
  )}</script><script type="module" src="./client.js"></script></body></html>`
}
