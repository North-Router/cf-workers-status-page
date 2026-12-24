import { useState } from 'react'

import { useIsClient, useKeyPress } from '../src/functions/helpers'
import MonitorCard from '../src/components/monitorCard'
import MonitorFilter from '../src/components/monitorFilter'
import MonitorStatusHeader from '../src/components/monitorStatusHeader'
import ThemeSwitcher from '../src/components/themeSwitcher'

// Rendered on the Worker by src/functions/renderPage.js (which also renders
// <head>) and hydrated in the browser by src/client.js with the same props
export default function Index({ config, kvMonitors, kvMonitorsLastUpdate }) {
  const [visible, setVisible] = useState(config.monitors)
  const slash = useKeyPress('/')
  const isClient = useIsClient()

  const filterByTerm = (term) =>
    setVisible(
      config.monitors.filter((monitor) =>
        monitor.name.toLowerCase().includes(term),
      ),
    )

  // the overall banner reflects the real fleet state, never the filter
  const degraded = !kvMonitorsLastUpdate.allOperational

  return (
    <div className="min-h-screen overflow-x-clip">
      <div className="container mx-auto max-w-4xl px-4 pb-10">
        <header className="flex flex-col items-start gap-3 sm:flex-row sm:justify-between sm:items-center sm:gap-4 py-6 mb-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex flex-row items-center">
            <img className="h-9 w-auto" src={config.settings.logo} />
            <h1 className="ml-3 text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-50">
              {config.settings.title}
            </h1>
          </div>
          <div className="flex flex-row items-center gap-3 w-full sm:w-auto">
            {isClient && <ThemeSwitcher />}
            <MonitorFilter active={slash} callback={filterByTerm} />
          </div>
        </header>
        <MonitorStatusHeader
          kvMonitorsLastUpdate={kvMonitorsLastUpdate}
          degraded={degraded}
        />
        <div className="flex flex-row justify-between items-center mt-8 mb-3 text-sm font-semibold text-gray-600 dark:text-gray-400">
          <h2 className="text-inherit">Current status by service</h2>
          <div
            className={
              degraded
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-green-800 dark:text-green-400'
            }
          >
            {degraded
              ? config.settings.notAllmonitorsOperational
              : config.settings.monitorLabelOperational}
          </div>
        </div>
        <div className="card p-0">
          {visible.length === 0 && (
            <div className="p-6 text-sm text-gray-500 dark:text-gray-400 text-center">
              No services match your search
            </div>
          )}
          {visible.map((monitor, key) => {
            return (
              <MonitorCard
                key={key}
                monitor={monitor}
                data={kvMonitors[monitor.id]}
                first={key === 0}
                now={kvMonitorsLastUpdate.time}
              />
            )
          })}
        </div>
        <footer className="flex flex-row justify-between mt-6 text-sm text-gray-600 dark:text-gray-400">
          <div>
            Powered by{' '}
            <a href="https://workers.cloudflare.com/" target="_blank">
              Cloudflare Workers{' '}
            </a>
            &{' '}
            <a href="https://react.dev/" target="_blank">
              React{' '}
            </a>
          </div>
          <div>
            <a href="https://northrouter.ca/" target="_blank">
              North Router
            </a>
          </div>
        </footer>
      </div>
    </div>
  )
}
