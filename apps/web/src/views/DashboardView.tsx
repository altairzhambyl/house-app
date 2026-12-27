import { useCallback, type ReactNode } from 'react'
import { IconArrowRight, IconChat, IconPlus } from '../components/icons'
import { RequestRow } from '../components/RequestRow'
import { Badge, Card, ErrorBox, Loaded, SectionHeader, btnAccentCls, linkCls } from '../components/ui'
import { api, listAllRequests } from '../lib/api'
import { STATUS_TONE, requestCode } from '../lib/format'
import { useApi } from '../lib/useApi'
import type { Resident, View } from '../types'
import { useLocale, useT } from '../i18n'
import { m } from './DashboardView.i18n'

const LATEST_NEWS = 3
const OPEN_SHOWN = 5

// Buttons on the olive hero surface: cream primary and quiet outline secondary.
const heroCtaCls =
  'inline-flex items-center justify-center gap-2 rounded-md bg-primary-foreground px-4 py-2.5 text-sm font-semibold text-primary shadow-thumb transition-[background-color,scale,box-shadow] duration-150 ease-out hover:bg-highlight hover:shadow-card active:scale-[0.97]'
const heroGhostCls =
  'inline-flex items-center justify-center gap-2 rounded-md border border-primary-foreground/30 px-4 py-2.5 text-sm font-medium text-primary-foreground transition-[background-color,border-color,scale] duration-150 ease-out hover:border-primary-foreground/60 hover:bg-primary-foreground/10 active:scale-[0.97]'

// dashboard
export function DashboardView({ resident, onNav, onOpenRequest }: {
  resident: Resident
  onNav: (v: View) => void
  onOpenRequest: (id: string) => void
}) {
  const t = useT(m)
  const { formatDate, formatNumber, statusLabel, categoryLabel } = useLocale()
  const isManager = resident.role === 'manager'
  // Residents see their own requests; the manager sees the whole building's.
  const requests = useApi(useCallback(() => listAllRequests(!isManager), [isManager]))
  const news = useApi(useCallback(() => api.listAnnouncements(), []))

  const open = requests.state.status === 'ready' ? requests.state.data.filter(r => r.status !== 'done') : []
  const countOf = (s: 'pending' | 'in_progress') =>
    requests.state.status === 'ready' ? open.filter(r => r.status === s).length : null
  const shown = (n: number | null) => n === null ? '…' : formatNumber(n)
  const inProgress = countOf('in_progress')
  const pendingCount = countOf('pending')

  // Spotlight for a resident: newest open request.
  const newestOpen = [...open].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))[0]
  // Triage spotlight for a manager: oldest pending request (or oldest open when none are pending).
  const waiting = open.filter(r => r.status === 'pending')
  const oldestWaiting = [...(waiting.length > 0 ? waiting : open)]
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))[0]

  const sub = [resident.building_name, resident.flat_number ? t('flat', { flat: resident.flat_number }) : t('manager')]
    .join(' · ')

  const stats: { id: string; label: string; value: ReactNode; sub: string; action: View }[] = [
    { id: 'pending', label: isManager ? t('newRequests') : t('myNewRequests'), value: shown(pendingCount), sub: t('awaitingReply'), action: 'requests' },
    { id: 'in_progress', label: t('inProgress'), value: shown(inProgress), sub: t('requestsUnit', inProgress === null ? undefined : { n: inProgress }), action: 'requests' },
    { id: 'news', label: t('news'), value: shown(news.state.status === 'ready' ? news.state.data.length : null), sub: t('fromManager'), action: 'news' },
    {
      id: 'channel',
      label: t('chat'),
      value: <IconChat width={18} height={18} className="block" />,
      sub: t('chatSub'),
      action: 'channel',
    },
  ]

  return (
    <div>
      <SectionHeader title={t('title')} sub={sub} />

      {/* Focal block: one dominant paper-on-olive panel answering "what now?" */}
      <section
        aria-labelledby="dashboard-focus"
        className="dark-surface sidebar-surface relative overflow-hidden rounded-xl text-primary-foreground shadow-panel p-5 sm:p-6 md:p-7 mb-4 sm:mb-5"
      >
        <h2 id="dashboard-focus" className="text-[11px] font-mono font-medium uppercase tracking-[0.14em] text-primary-foreground/80">
          {isManager ? t('buildingFocus') : t('residentFocus')}
        </h2>

        <div className="mt-3">
          {requests.state.status === 'loading' && (
            <div role="status">
              <div className="space-y-3 max-w-md" aria-hidden="true">
                <div className="skeleton h-11 w-32 bg-primary-foreground/15!" />
                <div className="skeleton h-4 w-2/3 bg-primary-foreground/15!" />
                <div className="skeleton h-11 w-44 bg-primary-foreground/10!" />
              </div>
              <span className="sr-only">{t('loading')}</span>
            </div>
          )}

          {requests.state.status === 'error' && (
            <ErrorBox error={requests.state.error} onRetry={requests.reload} />
          )}

          {requests.state.status === 'ready' && (isManager ? (
            <>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="text-[44px] sm:text-[52px] md:text-[56px] leading-none font-bold tabular-nums tracking-[-0.03em]">
                      {formatNumber(pendingCount ?? 0)}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm sm:text-base font-semibold break-words">{t('newRequests')}</span>
                      <span className="block text-xs sm:text-[13px] text-primary-foreground/80 break-words">
                        {(pendingCount ?? 0) > 0 ? t('awaitingReply') : t('allClear')}
                      </span>
                    </span>
                  </div>
                </div>
                <button type="button" onClick={() => onNav('requests')} className={`${heroCtaCls} w-full sm:w-auto shrink-0`}>
                  {t('openRequestsCta')}
                </button>
              </div>

              {oldestWaiting && (
                <div className="mt-5 border-t border-primary-foreground/15 pt-4">
                  <div className="mb-2 text-[11px] font-mono uppercase tracking-wider text-primary-foreground/80">
                    {t('oldestWaiting')}
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenRequest(oldestWaiting.id)}
                    className="group block w-full min-w-0 rounded-lg border border-primary-foreground/20 bg-black/10 px-4 py-3 text-left transition-[background-color,scale] duration-150 hover:bg-black/20 active:scale-[0.995] focus-visible:outline-offset-[-2px]"
                  >
                    <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-mono text-[11px] text-primary-foreground/80">{requestCode(oldestWaiting.number)}</span>
                      <Badge label={statusLabel(oldestWaiting.status)} tone={STATUS_TONE[oldestWaiting.status]} />
                      <span className="font-mono text-[11px] text-primary-foreground/80">{categoryLabel(oldestWaiting.category)}</span>
                    </div>
                    <p className="line-clamp-2 break-words text-sm leading-snug font-medium sm:text-[15px]">
                      {oldestWaiting.description}
                    </p>
                    <div className="mt-1.5 font-mono text-[11px] tabular-nums text-primary-foreground/80">
                      {t('waitingSince', { date: formatDate(oldestWaiting.created_at) })}
                    </div>
                  </button>
                </div>
              )}
            </>
          ) : newestOpen ? (
            <>
              <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1.5">
                <span className="font-mono text-[11px] text-primary-foreground/80">{requestCode(newestOpen.number)}</span>
                <Badge label={statusLabel(newestOpen.status)} tone={STATUS_TONE[newestOpen.status]} />
                <span className="font-mono text-[11px] text-primary-foreground/80">{categoryLabel(newestOpen.category)}</span>
              </div>
              <p className="line-clamp-3 max-w-2xl break-words text-lg leading-snug font-semibold tracking-[-0.01em] text-balance sm:text-xl md:text-2xl">
                {newestOpen.description}
              </p>
              <div className="mt-2.5 font-mono text-xs tabular-nums text-primary-foreground/80">
                {formatDate(newestOpen.created_at)}
              </div>
              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <button type="button" onClick={() => onOpenRequest(newestOpen.id)} className={`${heroCtaCls} w-full sm:w-auto`}>
                  {t('openRequestCta')}
                </button>
                {open.length > 1 && (
                  <button type="button" onClick={() => onNav('requests')} className={`${heroGhostCls} w-full sm:w-auto`}>
                    {t('moreOpen', { n: open.length - 1 })}
                    <IconArrowRight width={14} height={14} className="shrink-0" />
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <p className="text-lg leading-snug font-semibold text-balance sm:text-xl">{t('allQuiet')}</p>
              {resident.flat_id !== null && (
                <p className="mt-1.5 max-w-md text-sm text-pretty break-words text-primary-foreground/80">
                  {t('allQuietHint')}
                </p>
              )}
              {resident.flat_id !== null && (
                <button type="button" onClick={() => onNav('report')} className={`${heroCtaCls} mt-5 w-full sm:w-auto`}>
                  <IconPlus width={16} height={16} />
                  {t('newRequest')}
                </button>
              )}
            </>
          ))}
        </div>
      </section>

      {/* Secondary stats: one compact meta strip, not four hero cards */}
      <Card className="overflow-hidden mb-6 sm:mb-7 md:mb-8">
        <div className="grid grid-cols-2 lg:grid-cols-4">
          {stats.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onNav(s.action)}
              className={`group min-w-0 px-4 py-3 text-left transition-colors duration-150 hover:bg-background/70 active:bg-background focus-visible:outline-offset-[-2px] ${
                i >= 2 ? 'border-t border-border lg:border-t-0' : ''
              } ${i % 2 === 1 ? 'border-l border-border' : ''} ${i === 2 ? 'lg:border-l lg:border-border' : ''}`}
            >
              <div className="font-mono text-[11px] uppercase tracking-wider leading-tight text-muted-foreground break-words">
                {s.label}
              </div>
              <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="inline-flex shrink-0 items-center text-lg leading-none font-bold text-primary tabular-nums tracking-[-0.01em] transition-colors duration-150 group-hover:text-accent-strong">
                  {s.value}
                </span>
                <span className="min-w-0 font-mono text-[11px] leading-tight text-muted-foreground break-words">
                  {s.sub}
                </span>
              </div>
            </button>
          ))}
        </div>
      </Card>

      <div className="grid lg:grid-cols-3 gap-5 md:gap-6">
        {/* Recent news; min-w-0 lets long words wrap instead of widening the grid track */}
        <div className="lg:col-span-2 min-w-0">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="flex min-w-0 items-center gap-2 text-[15px] font-semibold tracking-tight text-primary">
              <span aria-hidden="true" className="h-3.5 w-1 shrink-0 rounded-full bg-accent" />
              <span className="break-words">{t('latestNews')}</span>
            </h2>
            <button type="button" onClick={() => onNav('news')} className={`inline-flex items-center gap-1 shrink-0 text-xs ${linkCls}`}>{t('seeAll')}<IconArrowRight width={14} height={14} className="shrink-0" /></button>
          </div>
          <Loaded state={news.state} onRetry={news.reload} isEmpty={d => d.length === 0} empty={t('noNews')}>
            {items => (
              <Card className="overflow-hidden">
                {items.slice(0, LATEST_NEWS).map((n, i, arr) => (
                  <div key={n.id} className={`px-4 py-3.5 md:px-5 md:py-4 transition-colors duration-150 hover:bg-background/60 ${i < arr.length - 1 ? 'border-b border-background' : ''}`}>
                    <div className="font-medium text-sm md:text-[15px] text-foreground leading-snug break-words">{n.title}</div>
                    <div className="text-xs md:text-[13px] text-muted-foreground mt-0.5 line-clamp-2 break-words">{n.body}</div>
                    <div className="text-[11px] text-muted-foreground font-mono mt-1 tabular-nums">{formatDate(n.created_at)}</div>
                  </div>
                ))}
              </Card>
            )}
          </Loaded>
        </div>

        {/* Open requests */}
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="flex min-w-0 items-center gap-2 text-[15px] font-semibold tracking-tight text-primary">
              <span aria-hidden="true" className="h-3.5 w-1 shrink-0 rounded-full bg-accent" />
              <span className="break-words">{isManager ? t('openRequests') : t('myRequests')}</span>
            </h2>
            <button type="button" onClick={() => onNav('requests')} className={`inline-flex items-center gap-1 shrink-0 text-xs ${linkCls}`}>{t('seeAll')}<IconArrowRight width={14} height={14} className="shrink-0" /></button>
          </div>
          <Loaded state={requests.state} onRetry={requests.reload}
            isEmpty={() => open.length === 0} empty={t('noOpenRequests')}>
            {() => (
              <Card className="overflow-hidden">
                {open.slice(0, OPEN_SHOWN).map((r, i, arr) => (
                  <div key={r.id} className={`${i < arr.length - 1 ? 'border-b border-background' : ''}`}>
                    <RequestRow r={r} onOpen={onOpenRequest} compact />
                  </div>
                ))}
                {open.length > OPEN_SHOWN && (
                  <button type="button" onClick={() => onNav('requests')} className={`inline-flex items-center justify-center gap-1 w-full px-4 py-3 text-xs ${linkCls} border-t border-background transition-colors duration-150 hover:bg-background/60 focus-visible:outline-offset-[-2px]`}>
                    {t('showMore', { n: open.length - OPEN_SHOWN })}
                    <IconArrowRight width={14} height={14} className="shrink-0" />
                  </button>
                )}
              </Card>
            )}
          </Loaded>

          {resident.flat_id !== null && (
            <button
              type="button"
              onClick={() => onNav('report')}
              className={`${btnAccentCls} w-full mt-3`}
            >
              <IconPlus width={16} height={16} />
              {t('newRequest')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
