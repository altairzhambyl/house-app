import { useState } from 'react'
import { IconChevronDown } from '../components/icons'
import { Badge, Card, SectionHeader, btnAccentCls } from '../components/ui'
import { useLocale, useT } from '../i18n'
import type { Tone } from '../lib/format'
import { MOCK_PAYMENTS, MOCK_PAYMENT_SUMMARY, type PaymentItem, type PaymentStatus } from '../mock/data'
import { m } from './PaymentsView.i18n'

const STATUS_TONE: Record<PaymentStatus, Tone> = { paid: 'green', due: 'amber' }
const ITEMS: readonly PaymentItem[] = ['communal', 'repair', 'security', 'cleaning']

// payments
export function PaymentsView() {
  const t = useT(m)
  const { formatDate, formatMonth, formatMoney, locale } = useLocale()
  const [expanded, setExpanded] = useState<number | null>(4)
  const s = MOCK_PAYMENT_SUMMARY
  // 'сентябрь 2026 г.' → 'Сентябрь 2026 г.' when the month heads a row
  const month = (iso: string) => {
    const text = formatMonth(iso)
    return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1)
  }

  const summary = [
    { key: 'due', label: t('toPay'), value: formatMoney(s.dueAmount), sub: month(s.dueMonth), urgent: true },
    { key: 'paid', label: t('paidInYear', { year: s.dueMonth.slice(0, 4) }), value: formatMoney(s.paidThisYear), sub: t('months', { n: s.paidMonths }), urgent: false },
    { key: 'debt', label: t('debt'), value: formatMoney(s.debt), sub: s.debt > 0 ? t('hasOverdue') : t('noOverdue'), urgent: false },
  ]

  return (
    <div>
      <SectionHeader demo title={t('title')} sub={t('sub', { flat: s.flat })} />

      {/* Summary bar */}
      <div className="stagger grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
        {summary.map(c => (
          <Card key={c.key} className={`p-4 sm:p-5 ${c.urgent ? 'border-warning-line! bg-warning-soft!' : ''}`}>
            <div className={`text-xl md:text-2xl font-bold tabular-nums tracking-[-0.01em] ${c.urgent ? 'text-warning-ink' : 'text-primary'}`}>{c.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{c.label}</div>
            <div className="text-[11px] font-mono text-muted-foreground mt-1.5">{c.sub}</div>
          </Card>
        ))}
      </div>

      <div className="space-y-2">
        {MOCK_PAYMENTS.map(p => {
          const open = expanded === p.id
          return (
            <Card key={p.id} className={`overflow-hidden transition-[border-color,box-shadow] duration-200 ease-out-quart ${open ? 'border-primary/40 shadow-lift' : ''}`}>
              <button
                className="w-full px-4 sm:px-5 py-3 sm:py-3.5 flex items-center gap-2.5 sm:gap-3 text-left transition-colors duration-150 hover:bg-background/70 active:bg-background/80 focus-visible:outline-offset-[-2px]"
                aria-expanded={open}
                onClick={() => setExpanded(open ? null : p.id)}
              >
                <Badge label={t(`status_${p.status}`)} tone={STATUS_TONE[p.status]} />
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-medium text-foreground truncate">{month(p.month)}</span>
                  <time dateTime={p.date} className="block text-[11px] md:text-xs text-muted-foreground font-mono tabular-nums mt-0.5">{formatDate(p.date)}</time>
                </span>
                <span className="font-mono text-sm font-semibold text-primary tabular-nums whitespace-nowrap">{formatMoney(p.amount)}</span>
                <IconChevronDown width={16} height={16} aria-hidden="true"
                  className={`shrink-0 text-muted-foreground transition-transform duration-200 ease-out ${open ? 'rotate-180' : ''}`} />
              </button>
              {/* Accordion via grid rows (animatable) instead of height; inert when closed. */}
              <div
                className={`grid transition-[grid-template-rows] duration-200 ease-out-quart ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                aria-hidden={!open}
                inert={!open}
              >
                <div className="overflow-hidden">
                  <div className="px-4 sm:px-5 pb-4 sm:pb-5 border-t border-background">
                    <div className="pt-3 sm:pt-4 space-y-2">
                      {ITEMS.map(k => (
                        <div key={k} className="flex justify-between gap-3 text-sm">
                          <span className="text-muted-foreground">{t(`item_${k}`)}</span>
                          <span className="font-mono font-medium text-foreground tabular-nums whitespace-nowrap">{formatMoney(p.breakdown[k])}</span>
                        </div>
                      ))}
                      <div className="flex justify-between gap-3 text-sm font-semibold pt-2 border-t border-background">
                        <span>{t('total')}</span>
                        <span className="font-mono tabular-nums">{formatMoney(p.amount)}</span>
                      </div>
                    </div>
                    {p.status === 'due' && (
                      <button className={`${btnAccentCls} w-full mt-4`}>
                        {t('payOnline')}
                      </button>
                    )}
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
