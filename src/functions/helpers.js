import config from '../config'
import { useEffect, useState } from 'react'

const kvDataKey = 'monitors_data_v1_1'

function getKVNamespace(env) {
  if (!env.KV_STATUS_PAGE) {
    throw new Error(
      'KV_STATUS_PAGE binding is missing, add it to wrangler.toml (see README)',
    )
  }
  return env.KV_STATUS_PAGE
}

export async function getKVMonitors(env) {
  // trying both to see performance difference
  return getKVNamespace(env).get(kvDataKey, 'json')
  //return JSON.parse(await getKVNamespace(env).get(kvDataKey, 'text'))
}

export async function setKVMonitors(env, data) {
  return setKV(env, kvDataKey, JSON.stringify(data))
}

const getOperationalLabel = (operational) => {
  return operational
    ? config.settings.monitorLabelOperational
    : config.settings.monitorLabelNotOperational
}

export async function setKV(env, key, value, metadata, expirationTtl) {
  return getKVNamespace(env).put(key, value, { metadata, expirationTtl })
}

export async function notifySlack(env, monitor, operational) {
  // Modern Slack app path: bot token + chat.postMessage (classic incoming
  // webhooks are discontinued). Needs SECRET_SLACK_BOT_TOKEN (xoxb-...) and
  // settings.slackChannel in config.yaml.
  const blocks = [
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `Monitor *${
          monitor.name
        }* changed status to *${getOperationalLabel(operational)}*`,
      },
    },
    {
      type: 'context',
      elements: [
        {
          type: 'mrkdwn',
          text: `${operational ? ':white_check_mark:' : ':x:'} \`${
            monitor.method ? monitor.method : 'GET'
          } ${monitor.url}\` - :eyes: <${
            config.settings.url
          }|Status Page>`,
        },
      ],
    },
  ]
  const resp = await fetch('https://slack.com/api/chat.postMessage', {
    body: JSON.stringify({
      channel: config.settings.slackChannel,
      text: `Monitor ${monitor.name} changed status to ${getOperationalLabel(operational)}`,
      blocks,
    }),
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.SECRET_SLACK_BOT_TOKEN}`,
    },
  })
  // Slack returns HTTP 200 even on failures (ok:false) - check both,
  // without logging the token.
  if (!resp.ok) {
    console.log(`Slack notification failed, HTTP ${resp.status}: ${await resp.text()}`)
    return
  }
  const body = await resp.json()
  if (!body.ok) {
    console.log(`Slack notification rejected: ${body.error}`)
  }
}

export async function notifyTelegram(env, monitor, operational) {
  const text = `Monitor *${monitor.name.replaceAll(
    '-',
    '\\-',
  )}* changed status to *${getOperationalLabel(operational)}*
  ${operational ? '✅' : '❌'} \`${monitor.method ? monitor.method : 'GET'} ${
    monitor.url
  }\` \\- 👀 [Status Page](${config.settings.url})`

  const payload = new FormData()
  payload.append('chat_id', env.SECRET_TELEGRAM_CHAT_ID)
  payload.append('parse_mode', 'MarkdownV2')
  payload.append('text', text)

  const telegramUrl = `https://api.telegram.org/bot${env.SECRET_TELEGRAM_API_TOKEN}/sendMessage`
  return fetch(telegramUrl, {
    body: payload,
    method: 'POST',
  })
}

// Visualize your payload using https://leovoel.github.io/embed-visualizer/
export async function notifyDiscord(env, monitor, operational) {
  const payload = {
    username: `${config.settings.title}`,
    avatar_url: `${config.settings.url}/${config.settings.logo}`,
    embeds: [
      {
        title: `${monitor.name} is ${getOperationalLabel(operational)} ${
          operational ? ':white_check_mark:' : ':x:'
        }`,
        description: `\`${monitor.method ? monitor.method : 'GET'} ${
          monitor.url
        }\` - :eyes: [Status Page](${config.settings.url})`,
        color: operational ? 3581519 : 13632027,
      },
    ],
  }
  return fetch(env.SECRET_DISCORD_WEBHOOK_URL, {
    body: JSON.stringify(payload),
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  })
}

export function useKeyPress(targetKey) {
  const [keyPressed, setKeyPressed] = useState(false)

  function downHandler({ key }) {
    if (key === targetKey) {
      setKeyPressed(true)
    }
  }

  const upHandler = ({ key }) => {
    if (key === targetKey) {
      setKeyPressed(false)
    }
  }

  useEffect(() => {
    window.addEventListener('keydown', downHandler)
    window.addEventListener('keyup', upHandler)

    return () => {
      window.removeEventListener('keydown', downHandler)
      window.removeEventListener('keyup', upHandler)
    }
  }, [])

  return keyPressed
}

// false during server render and hydration, true after mount; keeps the first
// client render identical to the server HTML so React 19 can hydrate it
export function useIsClient() {
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  return isClient
}

export async function getCheckLocation() {
  // used only for display ("checked from X"); never let it abort a cron run
  try {
    const res = await fetch('https://cloudflare-dns.com/dns-query', {
      method: 'OPTIONS',
      signal: AbortSignal.timeout(5000),
    })
    return (res.headers.get('cf-ray') || '-ERR').split('-')[1]
  } catch (e) {
    return 'ERR'
  }
}
