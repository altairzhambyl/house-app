import { useCallback, useState, type FormEvent } from 'react'
import { Card, ErrorNote, Loaded, SectionHeader, btnPrimaryCls, inputCls, labelCls } from '../components/ui'
import { useLocale, useT } from '../i18n'
import { api } from '../lib/api'
import { m } from './NewsView.i18n'
import { useApi } from '../lib/useApi'
import type { Announcement, Resident } from '../types'

const MAX_TITLE = 200
const MAX_BODY = 5000

// news
export function NewsView({ resident }: { resident: Resident }) {
  const t = useT(m)
  const { formatDateTime } = useLocale()
  const { state, reload, setData } = useApi(useCallback(() => api.listAnnouncements(), []))

  return (
    <div>
      <SectionHeader title={t('title')} sub={t('sub')} />
      {resident.role === 'manager' && (
        <ComposeNews onPosted={a => setData(list => [a, ...list])} />
      )}
      <Loaded state={state} onRetry={reload} isEmpty={d => d.length === 0} empty={t('empty')}>
        {items => (
          <div className="space-y-3 stagger">
            {items.map(n => (
              <Card key={n.id} className="p-5 md:p-6">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs text-muted-foreground font-mono tabular-nums">{formatDateTime(n.created_at)}</span>
                </div>
                <h3 className="text-[17px] md:text-lg font-semibold tracking-tight text-primary mb-1.5 break-words text-balance">{n.title}</h3>
                <p className="text-sm md:text-[15px] text-muted-foreground leading-relaxed whitespace-pre-line break-words">{n.body}</p>
              </Card>
            ))}
          </div>
        )}
      </Loaded>
    </div>
  )
}

function ComposeNews({ onPosted }: { onPosted: (a: Announcement) => void }) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [error, setError] = useState<unknown>(null)
  // Validation is kept as a key so the message follows a language switch.
  const [invalid, setInvalid] = useState<keyof (typeof m)['ru'] | null>(null)
  const t = useT(m)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const titleText = title.trim()
    const bodyText = body.trim()
    setError(null)
    if (!titleText || !bodyText) { setInvalid('required'); return }
    setInvalid(null)
    setBusy(true)
    try {
      onPosted(await api.createAnnouncement({ title: titleText, body: bodyText }))
      setTitle('')
      setBody('')
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className="p-5 sm:p-6 mb-5 max-w-xl">
      <h3 className="font-semibold text-primary mb-4">{t('composeTitle')}</h3>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label htmlFor="news-title" className={labelCls}>{t('titleLabel')}</label>
          <input id="news-title" className={inputCls} maxLength={MAX_TITLE}
            placeholder={t('titlePlaceholder')} value={title} onChange={e => setTitle(e.target.value)} />
        </div>
        <div>
          <label htmlFor="news-body" className={labelCls}>{t('bodyLabel')}</label>
          <textarea id="news-body" className={`${inputCls} resize-none h-24`} maxLength={MAX_BODY}
            value={body} onChange={e => setBody(e.target.value)} />
        </div>
        {invalid !== null && <p className="text-red-700 text-xs" role="alert">{t(invalid)}</p>}
        {error !== null && <ErrorNote error={error} />}
        <button type="submit" disabled={busy}
          className={`${btnPrimaryCls} w-full`}>
          {busy ? t('publishing') : t('publish')}
        </button>
      </form>
    </Card>
  )
}
