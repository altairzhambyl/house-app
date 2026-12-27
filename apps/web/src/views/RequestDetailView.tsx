import { useCallback, useState } from 'react'
import { IconArrowLeft, IconMapPin } from '../components/icons'
import { Badge, Card, ErrorNote, Loaded, SectionHeader, linkCls } from '../components/ui'
import { api } from '../lib/api'
import { STATUS_ORDER, STATUS_TONE, requestCode } from '../lib/format'
import { useApi } from '../lib/useApi'
import type { RequestStatus, Resident, ServiceRequest } from '../types'
import { useLocale, useT } from '../i18n'
import { m } from './RequestDetailView.i18n'

export function RequestDetailView({ id, resident, onBack, onChanged }: {
  id: string
  resident: Resident
  onBack: () => void
  // Lets the (still mounted) list show the new status without a reload.
  onChanged: (r: ServiceRequest) => void
}) {
  const t = useT(m)
  const { state, reload, setData } = useApi(useCallback(() => api.getRequest(id), [id]))

  return (
    <div className="view-enter">
      <button onClick={onBack} className={`inline-flex items-center gap-1.5 text-xs mb-3 ${linkCls}`}><IconArrowLeft width={14} height={14} className="shrink-0" />{t('back')}</button>
      <Loaded state={state} onRetry={reload}>
        {r => (
          <RequestDetail
            r={r}
            canChangeStatus={resident.role === 'manager'}
            onUpdated={next => {
              setData(prev => ({
                ...next,
                // PATCH may omit the signed URL; keep the one we already have.
                photo_url: next.photo_url ?? prev.photo_url,
              }))
              onChanged(next)
            }}
          />
        )}
      </Loaded>
    </div>
  )
}

function RequestDetail({ r, canChangeStatus, onUpdated }: {
  r: ServiceRequest
  canChangeStatus: boolean
  onUpdated: (r: ServiceRequest) => void
}) {
  const t = useT(m)
  const { formatDateTime, statusLabel, categoryLabel } = useLocale()
  const history = r.history ?? []
  const code = requestCode(r.number)
  const reached = STATUS_ORDER.indexOf(r.status)

  return (
    <div>
      <SectionHeader title={t('title', { code })} sub={`${categoryLabel(r.category)} · ${t('flat', { flat: r.flat_number })} · ${r.author_name}`} />
      <div className="grid lg:grid-cols-3 gap-5 md:gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Card className="p-5 md:p-6">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <Badge label={statusLabel(r.status)} tone={STATUS_TONE[r.status]} />
              <span className="text-[11px] text-muted-foreground font-mono tabular-nums">{t('created', { date: formatDateTime(r.created_at) })}</span>
            </div>
            <p className="text-sm md:text-[15px] md:leading-relaxed text-foreground whitespace-pre-line break-words">{r.description}</p>
            {r.location && (
              <p className="flex items-start gap-1.5 text-xs text-muted-foreground mt-3">
                <IconMapPin width={14} height={14} className="shrink-0 mt-px" />
                <span className="min-w-0 break-words">
                  <span className="sr-only">{t('locationLabel')}: </span>{r.location}
                </span>
              </p>
            )}

            {/* Status timeline */}
            <ol className="mt-5 pt-4 border-t border-background grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-0">
              {STATUS_ORDER.map((s, i) => (
                <li key={s} className="flex items-center min-w-0">
                  <div className={`w-5 h-5 shrink-0 rounded-full flex items-center justify-center text-[10px] font-bold shadow-thumb ${i <= reached ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>{i + 1}</div>
                  <div className="text-[11px] font-mono ml-1.5 sm:mr-3 text-muted-foreground leading-tight">{statusLabel(s)}</div>
                  {i < STATUS_ORDER.length - 1 && <div aria-hidden="true" className={`hidden sm:block h-px w-5 sm:w-8 mr-3 shrink-0 ${i < reached ? 'bg-primary' : 'bg-muted'}`} />}
                </li>
              ))}
            </ol>
          </Card>

          {r.has_photo && (
            <Card className="p-3">
              {r.photo_url
                ? <a href={r.photo_url} target="_blank" rel="noreferrer">
                    <img src={r.photo_url} alt={t('photoAlt', { code })} className="w-full max-h-[480px] object-contain rounded" />
                  </a>
                : <p className="text-xs text-muted-foreground p-2">{t('photoUnavailable')}</p>}
            </Card>
          )}
        </div>

        <div className="space-y-4">
          {canChangeStatus && <StatusChanger r={r} onUpdated={onUpdated} />}
          <Card className="p-4">
            <h2 className="font-semibold text-primary text-sm mb-3">{t('history')}</h2>
            {history.length === 0
              ? <p className="text-xs text-muted-foreground">{t('historyUnavailable')}</p>
              : (
                <ol className="space-y-3">
                  {history.map((h, i) => (
                    <li key={`${h.at}-${i}`} className="flex gap-3">
                      <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm text-foreground break-words">
                          {i === 0 ? t('historyCreated') : t('historyStatus', { status: statusLabel(h.status) })}
                        </div>
                        <div className="text-[11px] text-muted-foreground font-mono break-words tabular-nums">{formatDateTime(h.at)} · {h.actor_name}</div>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
          </Card>
        </div>
      </div>
    </div>
  )
}

function StatusChanger({ r, onUpdated }: { r: ServiceRequest; onUpdated: (r: ServiceRequest) => void }) {
  const t = useT(m)
  const { statusLabel } = useLocale()
  const [busy, setBusy] = useState<RequestStatus | null>(null)
  const [error, setError] = useState<unknown>(null)

  async function change(status: RequestStatus) {
    setBusy(status)
    setError(null)
    try {
      onUpdated(await api.setRequestStatus(r.id, status))
    } catch (err) {
      setError(err)
    } finally {
      setBusy(null)
    }
  }

  return (
    <Card className="p-4">
      <h2 className="font-semibold text-primary text-sm mb-3">{t('changeStatus')}</h2>
      <div className="flex flex-col gap-2">
        {STATUS_ORDER.map(s => (
          <button key={s}
            onClick={() => change(s)}
            disabled={busy !== null || s === r.status}
            aria-pressed={s === r.status}
            className={`px-3 py-2 rounded-md text-sm font-medium border transition-[background-color,border-color,color,scale,box-shadow] duration-150 active:scale-[0.98] disabled:cursor-default disabled:active:scale-100 ${
              s === r.status
                ? 'bg-primary text-primary-foreground border-primary shadow-thumb'
                : 'bg-card text-primary border-border hover:border-primary/60 hover:bg-background disabled:opacity-60'
            }`}
          >{busy === s ? t('saving') : statusLabel(s)}</button>
        ))}
      </div>
      {error !== null && <div className="mt-2"><ErrorNote error={error} overrides={{ 404: t('requestGone'), 403: t('managerOnly') }} /></div>}
    </Card>
  )
}
