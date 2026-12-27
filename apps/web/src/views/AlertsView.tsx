import { IconAlert, IconInfo, IconSiren } from '../components/icons'
import { SectionHeader } from '../components/ui'
import { useLocale, useLocalize, useT } from '../i18n'
import { MOCK_ALERTS, type AlertLevel } from '../mock/data'
import { m } from './AlertsView.i18n'

const COLOR: Record<AlertLevel, string> = {
  warning: 'border-warning-line bg-warning-soft',
  danger: 'border-danger-line bg-danger-soft',
  info: 'border-info-line bg-info-soft',
}
const TILE: Record<AlertLevel, string> = {
  warning: 'text-warning-ink',
  danger: 'text-danger-ink',
  info: 'text-info-ink',
}
const ICON: Record<AlertLevel, typeof IconAlert> = { warning: IconAlert, danger: IconSiren, info: IconInfo }

// ALERTS
export function AlertsView() {
  const t = useT(m)
  const L = useLocalize()
  const { formatDateTime } = useLocale()

  return (
    <div>
      <SectionHeader demo title={t('title')} sub={t('sub')} />
      <div className="space-y-3 stagger">
        {MOCK_ALERTS.map(a => {
          const Icon = ICON[a.level]
          return (
          <div key={a.id} className={`border rounded-lg shadow-card p-4 md:p-5 ${COLOR[a.level]}`}>
            <div className="flex items-start gap-3">
              <span className={`w-9 h-9 shrink-0 grid place-items-center rounded-md bg-card/80 shadow-thumb ${TILE[a.level]}`} role="img" aria-label={t(`level_${a.level}`)}>
                <Icon width={18} height={18} />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-1">
                  <span className="font-semibold text-sm text-foreground">{L(a.title)}</span>
                  <time dateTime={a.time} className="text-[10px] font-mono text-muted-foreground tabular-nums">{formatDateTime(a.time)}</time>
                </div>
                <p className="text-sm text-foreground/85 leading-relaxed break-words">{L(a.body)}</p>
              </div>
            </div>
          </div>
          )
        })}
      </div>
    </div>
  )
}
