import { IconAlert } from '../components/icons'
import { Badge, Card, SectionHeader, btnDangerCls } from '../components/ui'
import { useLocale, useLocalize, useT } from '../i18n'
import { MOCK_RENTED_FLATS } from '../mock/data'
import { m } from './OwnerView.i18n'

// owner profile
export function OwnerView() {
  const t = useT(m)
  const L = useLocalize()
  const { formatMonth, formatNumber } = useLocale()
  return (
    <div>
      <SectionHeader demo title={t('title')} sub={t('sub')} />
      <div className="stagger grid grid-cols-1 gap-4 lg:grid-cols-2">
        {MOCK_RENTED_FLATS.map(f => (
          <Card key={f.flat} className={`p-5 ${!f.paid ? 'border-danger-line!' : ''}`}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="text-lg font-bold text-primary">{t('flat', { flat: f.flat })}</div>
                <div className="text-sm text-muted-foreground">{t('tenant', { name: L(f.tenant) })}</div>
                <div className="text-xs font-mono text-muted-foreground mt-1">{t('since', { month: formatMonth(f.since) })}</div>
              </div>
              <Badge label={f.paid ? t('paid') : t('due')} tone={f.paid ? 'green' : 'red'} />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-background">
              <div>
                <div className="text-xs text-muted-foreground mb-1">{t('nextPayment')}</div>
                <div className="text-sm font-semibold text-foreground font-mono">{formatMonth(f.nextDue)}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">{t('activeRequests')}</div>
                <div className={`text-sm font-semibold font-mono tabular-nums ${f.requests > 0 ? 'text-accent-strong' : 'text-foreground'}`}>{formatNumber(f.requests)}</div>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <div className="text-xs text-muted-foreground mb-1">{t('status')}</div>
                <div className={`text-sm font-semibold break-words ${f.paid ? 'text-success-ink' : 'text-danger-ink'}`}>{f.paid ? t('noDebt') : <span className="inline-flex items-center gap-1.5"><IconAlert width={15} height={15} className="shrink-0" />{t('overdue')}</span>}</div>
              </div>
            </div>
            {!f.paid && (
              <div className="mt-3 pt-3 border-t border-danger-line">
                <p className="text-xs text-danger-ink mb-2">{t('paymentMissing', { month: formatMonth(f.nextDue) })}</p>
                <button className={btnDangerCls}>
                  {t('sendReminder')}
                </button>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  )
}
