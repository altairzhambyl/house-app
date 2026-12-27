import { defineMessages, useLocale, useT } from '../i18n'
import { STATUS_TONE, requestCode } from '../lib/format'
import type { ServiceRequest } from '../types'
import { IconCamera, IconMapPin } from './icons'
import { Badge } from './ui'

const m = defineMessages({
  ru: { flat: 'Кв. {flat}', hasPhoto: 'Есть фото' },
  kk: { flat: '{flat}-пәтер', hasPhoto: 'Фото бар' },
  en: { flat: 'Flat {flat}', hasPhoto: 'Photo attached' },
})

// One request in a list; the whole row opens the detail view.
export function RequestRow({ r, onOpen, compact = false }: {
  r: ServiceRequest
  onOpen: (id: string) => void
  compact?: boolean
}) {
  const t = useT(m)
  const { formatDate, statusLabel, categoryLabel } = useLocale()
  const badge = <Badge label={statusLabel(r.status)} tone={STATUS_TONE[r.status]} />

  if (compact) {
    return (
      <button onClick={() => onOpen(r.id)} className="w-full text-left px-4 py-3 hover:bg-background/70 active:bg-background transition-colors duration-150 focus-visible:outline-offset-[-2px]">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="font-mono text-[11px] text-muted-foreground">{requestCode(r.number)}</span>
          {badge}
        </div>
        <div className="text-sm text-foreground leading-snug line-clamp-2 break-words">{r.description}</div>
        <div className="text-[11px] text-muted-foreground font-mono mt-1 tabular-nums">{formatDate(r.created_at)} · {categoryLabel(r.category)}</div>
      </button>
    )
  }
  return (
    <button onClick={() => onOpen(r.id)}
      className="w-full text-left bg-card border border-border rounded-lg shadow-card p-4 md:p-5 hover:border-primary/50 hover:shadow-lift motion-safe:hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.995] transition-[translate,scale,box-shadow,border-color] duration-200 ease-out-quart">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-1.5">
        <span className="font-mono text-[11px] text-muted-foreground">{requestCode(r.number)}</span>
        {badge}
        <span className="text-[11px] text-muted-foreground font-mono">{categoryLabel(r.category)}</span>
        {r.has_photo && (
          <span className="inline-flex items-center text-muted-foreground" role="img" aria-label={t('hasPhoto')} title={t('hasPhoto')}>
            <IconCamera width={14} height={14} />
          </span>
        )}
      </div>
      <p className="text-sm md:text-[15px] font-medium text-foreground break-words">{r.description}</p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2">
        <span className="text-[11px] text-muted-foreground font-mono tabular-nums">{formatDate(r.created_at)}</span>
        <span className="text-[11px] text-muted-foreground">{t('flat', { flat: r.flat_number })}</span>
        <span className="text-[11px] text-muted-foreground">{r.author_name}</span>
        {r.location && (
          <span className="flex min-w-0 basis-full items-start gap-1 text-[11px] text-muted-foreground sm:basis-auto">
            <IconMapPin width={13} height={13} className="shrink-0 mt-px" />
            <span className="min-w-0 break-words">{r.location}</span>
          </span>
        )}
      </div>
    </button>
  )
}
