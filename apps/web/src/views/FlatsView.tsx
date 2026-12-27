import { useCallback, useEffect, useState } from 'react'
import { IconCheck, IconChevronDown, IconCopy, IconRotate } from '../components/icons'
import { Card, ErrorNote, Loaded, SectionHeader, btnDangerCls, btnOutlineCls } from '../components/ui'
import { useLocale, useT } from '../i18n'
import { api } from '../lib/api'
import { useApi } from '../lib/useApi'
import type { Flat, FlatResident } from '../types'
import { m } from './FlatsView.i18n'

// manager only: flat join codes that residents use to link their accounts,
// and the residents of each flat (ITP-23: remove one, which also rotates the code)
export function FlatsView() {
  const t = useT(m)
  const { state, reload, setData } = useApi(useCallback(() => api.listFlats(), []))

  return (
    <div>
      <SectionHeader title={t('title')} sub={t('sub')} />
      <Loaded state={state} onRetry={reload} isEmpty={d => d.length === 0} empty={t('empty')}>
        {flats => (
          <Card className="overflow-hidden">
            <div className="hidden lg:grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)_4.5rem_8.5rem] gap-3 px-4 md:px-5 py-2.5 bg-background/40 border-b border-border text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
              <span>{t('colFlat')}</span><span>{t('colCode')}</span><span>{t('colResidents')}</span><span />
            </div>
            {flats.map((f, i) => (
              <FlatRow key={f.id} flat={f} last={i === flats.length - 1}
                onChanged={next => setData(list => list.map(x => (x.id === next.id ? next : x)))} />
            ))}
          </Card>
        )}
      </Loaded>
    </div>
  )
}

function FlatRow({ flat, last, onChanged }: { flat: Flat; last: boolean; onChanged: (f: Flat) => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [copied, setCopied] = useState(false)
  // Kept as a flag, not text, so the message follows a language switch.
  const [copyFailed, setCopyFailed] = useState(false)
  const [open, setOpen] = useState(false)
  const t = useT(m)

  async function rotate() {
    if (!window.confirm(t('confirmRotate', { flat: flat.number }))) return
    setBusy(true)
    setError(null)
    setCopyFailed(false)
    try {
      onChanged(await api.rotateFlatCode(flat.id))
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  async function copy() {
    setCopyFailed(false)
    try {
      await navigator.clipboard.writeText(flat.join_code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch (err) {
      console.warn('Clipboard write failed', err)
      setCopyFailed(true)
    }
  }

  return (
    <div className={`px-4 md:px-5 py-3 md:py-3.5 transition-colors duration-150 hover:bg-background/40 ${last ? '' : 'border-b border-background'}`}>
      {/* Mobile: flat + action, then code, then resident count. sm+: one table row. */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_4.5rem_8.5rem] lg:items-center">
        <span className="col-start-1 row-start-1 font-semibold text-primary">{t('flat', { flat: flat.number })}</span>
        <button onClick={() => void copy()} title={t('copy')} aria-label={`${t('copy')}: ${flat.join_code}`}
          className="group col-span-2 row-start-2 inline-flex items-center gap-1.5 font-mono text-sm tracking-widest text-foreground text-left hover:text-accent-strong transition-colors min-w-0 lg:col-span-1 lg:col-start-2 lg:row-start-1">
          <span className="break-all">{flat.join_code}</span>
          <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground tracking-normal shrink-0 transition-transform duration-200 ease-out group-hover:scale-110">
            {copied ? <><IconCheck width={13} height={13} />{t('copied')}</> : <IconCopy width={13} height={13} />}
          </span>
        </button>
        <button onClick={() => setOpen(o => !o)} aria-expanded={open} title={t('showResidents')}
          aria-label={`${t('showResidents')}: ${flat.resident_count}`}
          className="col-start-1 row-start-3 inline-flex items-center gap-1 font-mono text-sm text-muted-foreground text-left hover:text-accent-strong transition-colors lg:col-start-3 lg:row-start-1">
          {flat.resident_count} <IconChevronDown width={14} height={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        <button onClick={() => void rotate()} disabled={busy}
          className={`${btnOutlineCls} group col-start-2 row-start-1 lg:col-start-4 lg:row-start-1`}>
          {busy ? '…' : (
            <>
              <IconRotate width={14} height={14} className="transition-transform duration-300 ease-out group-hover:rotate-90" />
              {t('newCode')}
            </>
          )}
        </button>
      </div>
      {error !== null && <div className="mt-2"><ErrorNote error={error} /></div>}
      {copyFailed && <p className="mt-2 text-red-700 text-xs" role="alert">{t('copyFailed')}</p>}
      {open && <FlatResidents flat={flat} onChanged={onChanged} />}
    </div>
  )
}

type ResidentsState =
  | { status: 'loading' }
  | { status: 'error'; error: unknown }
  | { status: 'ready'; residents: FlatResident[] }

// Residents of one flat, loaded when the manager expands the row.
function FlatResidents({ flat, onChanged }: { flat: Flat; onChanged: (f: Flat) => void }) {
  const t = useT(m)
  const { formatDate } = useLocale()
  const [state, setState] = useState<ResidentsState>({ status: 'loading' })
  const [confirming, setConfirming] = useState<string | null>(null)
  const [removing, setRemoving] = useState<string | null>(null)
  const [removeError, setRemoveError] = useState<unknown>(null)

  const load = useCallback(async () => {
    try {
      setState({ status: 'ready', residents: await api.listFlatResidents(flat.id) })
    } catch (err) {
      setState({ status: 'error', error: err })
    }
  }, [flat.id])

  useEffect(() => {
    void load()
  }, [load])

  async function remove(resident: FlatResident) {
    setRemoving(resident.id)
    setRemoveError(null)
    try {
      // The response carries the flat's new join code (removal rotates it).
      onChanged(await api.removeFlatResident(flat.id, resident.id))
      setConfirming(null)
      await load()
    } catch (err) {
      setRemoveError(err)
    } finally {
      setRemoving(null)
    }
  }

  if (state.status === 'loading') {
    return <p className="mt-3 text-xs font-mono text-muted-foreground" role="status">{t('loading')}</p>
  }
  if (state.status === 'error') {
    return (
      <div className="mt-3 flex items-center gap-3">
        <ErrorNote error={state.error} />
        <button onClick={() => { setState({ status: 'loading' }); void load() }}
          className="text-xs text-accent-strong underline shrink-0">{t('retry')}</button>
      </div>
    )
  }
  if (state.residents.length === 0) {
    return <p className="mt-3 text-xs text-muted-foreground">{t('noResidents')}</p>
  }

  return (
    <div className="mt-3 border-t border-background pt-3">
      <ul className="space-y-2">
        {state.residents.map(r => (
          <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
            <span className="text-foreground break-words">{r.full_name}</span>
            <span className="text-[10px] font-mono text-muted-foreground tabular-nums">{t('since', { date: formatDate(r.created_at) })}</span>
            <span className="ml-auto flex flex-wrap items-center gap-2">
              {confirming === r.id ? (
                <>
                  <span className="text-xs text-muted-foreground">{t('confirmRemove', { flat: flat.number })}</span>
                  <button onClick={() => void remove(r)} disabled={removing !== null}
                    className={btnDangerCls}>
                    {removing === r.id ? '…' : t('yesRemove')}
                  </button>
                  <button onClick={() => setConfirming(null)} disabled={removing !== null}
                    className={btnOutlineCls}>
                    {t('cancel')}
                  </button>
                </>
              ) : (
                <button onClick={() => { setConfirming(r.id); setRemoveError(null) }} disabled={removing !== null}
                  className={btnOutlineCls}>
                  {t('remove')}
                </button>
              )}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[10px] text-muted-foreground">{t('removeNote')}</p>
      {removeError !== null && <div className="mt-1"><ErrorNote error={removeError} /></div>}
    </div>
  )
}
