import config from '../config'
import { computeUptime } from '../functions/uptime'
import MonitorStatusLabel from './monitorStatusLabel'
import MonitorHistogram from './monitorHistogram'

const infoIcon = (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 20 20"
    fill="currentColor"
    className="h-4 mr-1.5 mx-auto text-sky-500 dark:text-sky-400 shrink-0"
  >
    <path
      fillRule="evenodd"
      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
      clipRule="evenodd"
    />
  </svg>
)

// One row inside the shared services card: name + uptime on the left,
// histogram on the right, status pill on the far edge
export default function MonitorCard({ monitor, data, first }) {
  const uptime = computeUptime(data, config.settings.daysInHistogram)

  return (
    <div
      className={`flex flex-col md:flex-row md:items-center gap-3 md:gap-6 px-5 py-4 ${
        first ? '' : 'border-t border-gray-100 dark:border-gray-700'
      }`}
    >
      <div className="md:w-40 shrink-0">
        <div className="flex flex-row items-center">
          {monitor.description && (
            <div className="tooltip">
              {infoIcon}
              <div className="content text-center transform -translate-y-1/2 top-1/2 ml-8 w-72 text-sm object-left">
                {monitor.description}
              </div>
            </div>
          )}
          {monitor.linkable === true || monitor.linkable === undefined ? (
            <a
              href={monitor.url}
              target="_blank"
              className="font-semibold text-gray-900 dark:text-gray-50 hover:text-sky-600 dark:hover:text-sky-400"
            >
              {monitor.name}
            </a>
          ) : (
            <span className="font-semibold text-gray-900 dark:text-gray-50">
              {monitor.name}
            </span>
          )}
        </div>
        <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 ml-[22px]">
          {uptime !== null
            ? `${uptime}% uptime (${config.settings.daysInHistogram} days)`
            : config.settings.monitorLabelNoData}
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="w-fit max-w-full">
          <MonitorHistogram monitorId={monitor.id} kvMonitor={data} />
          <div className="flex flex-row justify-between items-center text-xs text-gray-400 dark:text-gray-500 mt-1">
            <div>{config.settings.daysInHistogram} days ago</div>
            <div>Today</div>
          </div>
        </div>
      </div>
      <div className="md:w-28 shrink-0 flex justify-start md:justify-end">
        <MonitorStatusLabel kvMonitor={data} />
      </div>
    </div>
  )
}
