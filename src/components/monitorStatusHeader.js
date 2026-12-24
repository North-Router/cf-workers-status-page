import config from '../config'
import { useIsClient } from '../functions/helpers'
import { locations } from '../functions/locations'

const classes = {
  green:
    'bg-green-50 border-green-200 text-green-800 dark:bg-green-950 dark:border-green-800 dark:text-green-300',
  yellow:
    'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950 dark:border-amber-800 dark:text-amber-300',
}

const dot = {
  green: 'bg-green-500',
  yellow: 'bg-amber-500',
}

export default function MonitorStatusHeader({
  kvMonitorsLastUpdate,
  degraded,
}) {
  const isClient = useIsClient()
  const color = degraded ? 'yellow' : 'green'
  const text = degraded
    ? config.settings.notAllmonitorsOperational
    : config.settings.allmonitorsOperational

  return (
    <div className={`rounded-xl border px-5 py-4 ${classes[color]}`}>
      <div className="flex flex-row justify-between items-center gap-4">
        <div className="flex flex-row items-center font-semibold">
          <span
            className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full mr-3 ${dot[color]}`}
          />
          {text}
        </div>
        {kvMonitorsLastUpdate.time && isClient && (
          <div className="text-xs font-normal opacity-75">
            Last checked{' '}
            {Math.round((Date.now() - kvMonitorsLastUpdate.time) / 1000)} sec
            ago (from{' '}
            {locations[kvMonitorsLastUpdate.loc] || kvMonitorsLastUpdate.loc})
          </div>
        )}
      </div>
    </div>
  )
}
