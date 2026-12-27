import { IconBolt, IconDroplet, IconElevator, IconFlame } from '../components/icons'
import { Badge, Card, SectionHeader } from '../components/ui'
import { useLocale, useLocalize, useT } from '../i18n'
import type { Tone } from '../lib/format'
import { MOCK_OUTAGES, type OutageKind, type OutageStatus } from '../mock/data'
import { m } from './OutagesView.i18n'

const KIND_ICON: Record<OutageKind, typeof IconBolt> = { water: IconDroplet, electricity: IconBolt, heating: IconFlame, elevator: IconElevator }
const KIND_TINT: Record<OutageKind, string> = {
  water: 'text-info-ink',
  electricity: 'text-warning-ink',
  heating: 'text-danger-ink',
  elevator: 'text-neutral-ink',
}
const STATUS_TONE: Record<OutageStatus, Tone> = { active: 'red', upcoming: 'amber', done: 'gray' }

// outages
export function OutagesView() {
  const t = useT(m)
  const L = useLocalize()
  const { formatDateTime } = useLocale()

  return (
    <div>
      <SectionHeader demo title={t('title')} sub={t('sub')} />
      <div className="space-y-3 stagger">
        {MOCK_OUTAGES.map(o => {
          const Icon = KIND_ICON[o.kind]
          return (
          <Card key={o.id} className={`p-4 md:p-5 ${o.status === 'active' ? 'border-danger-line! bg-danger-soft!' : ''}`}>
            <div className="flex items-start gap-3">
              <span className={`w-10 h-10 shrink-0 grid place-items-center rounded-md bg-card shadow-thumb ${KIND_TINT[o.kind]}`} aria-hidden="true">
                <Icon width={20} height={20} />
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="font-semibold text-sm text-foreground">{t(`kind_${o.kind}`)}</span>
                  <Badge label={t(`status_${o.status}`)} tone={STATUS_TONE[o.status]} />
                </div>
                <p className="text-xs text-muted-foreground mb-1.5 break-words">{L(o.reason)}</p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-mono text-muted-foreground tabular-nums">
                  <span>{t('from', { date: formatDateTime(o.start) })}</span>
                  <span>{t('to', { date: formatDateTime(o.end) })}</span>
                  <span>{t('zone', { zone: L(o.zone) })}</span>
                </div>
              </div>
            </div>
          </Card>
          )
        })}
      </div>
    </div>
  )
}
