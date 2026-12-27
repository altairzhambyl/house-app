import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { defineMessages, useT } from '../i18n'
import { useDescribeError, type ErrorOverrides } from '../lib/api'
import type { Tone } from '../lib/format'
import type { LoadState } from '../lib/useApi'
import { IconList } from './icons'

const m = defineMessages({
  ru: {
    demo: 'Демо-данные',
    loading: 'Загрузка…',
    loadFailed: 'Не удалось загрузить данные',
    retry: 'Повторить',
    empty: 'Пока пусто',
    details: 'Подробности',
  },
  kk: {
    demo: 'Демо деректер',
    loading: 'Жүктелуде…',
    loadFailed: 'Деректерді жүктеу мүмкін болмады',
    retry: 'Қайталау',
    empty: 'Әзірге бос',
    details: 'Толығырақ',
  },
  en: {
    demo: 'Demo data',
    loading: 'Loading…',
    loadFailed: 'Couldn’t load the data',
    retry: 'Try again',
    empty: 'Nothing here yet',
    details: 'Details',
  },
})

const TONE_CLS: Record<Tone, string> = {
  amber: 'bg-warning-soft text-warning-ink',
  blue: 'bg-info-soft text-info-ink',
  green: 'bg-success-soft text-success-ink',
  red: 'bg-danger-soft text-danger-ink',
  gray: 'bg-neutral-soft text-neutral-ink',
}

export const inputCls =
  'w-full border border-border rounded-md bg-card px-3 py-2.5 text-sm text-foreground shadow-inset placeholder:text-muted-foreground caret-primary transition-[border-color,box-shadow,background-color] duration-150 hover:border-muted-foreground/45 focus:border-primary'
export const labelCls = 'text-xs font-mono text-muted-foreground uppercase tracking-wider block mb-1.5'

// Shared action styles: Courtyard Ledger press feedback, elevation and transition
// list live here so every screen stays in step (see .claude/skills/houseapp-design).
const btnMotion =
  'transition-[background-color,border-color,color,box-shadow,scale] duration-150 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-55'
const btnBase = `inline-flex items-center justify-center gap-2 rounded-md font-semibold ${btnMotion}`
export const btnPrimaryCls = `${btnBase} bg-primary hover:bg-primary-hover text-primary-foreground px-4 py-2.5 text-sm shadow-thumb hover:shadow-card`
export const btnAccentCls = `${btnBase} bg-accent-strong hover:bg-accent-strong-hover text-white px-4 py-2.5 text-sm shadow-thumb hover:shadow-card`
const btnSmallBase = `inline-flex items-center justify-center gap-1.5 rounded-md font-medium text-xs ${btnMotion}`
export const btnOutlineCls = `${btnSmallBase} border border-border bg-card hover:border-primary/60 hover:bg-background text-primary px-3 py-1.5 shadow-thumb`
export const btnDangerCls = `${btnSmallBase} border border-danger-line bg-card hover:border-danger-ink/60 hover:bg-danger-soft text-danger-ink px-3 py-1.5 shadow-thumb`
export const linkCls = 'text-accent-strong hover:underline underline-offset-2 decoration-1'

/** Interactive card hover: use only on cards/rows that are click targets. */
export const cardHoverCls =
  'transition-[translate,scale,box-shadow,border-color] duration-200 ease-out-quart motion-safe:hover:-translate-y-0.5 hover:shadow-lift hover:border-primary/50'

export interface SegmentItem<T extends string> {
  id: T
  label: string
}

/** Segmented control with a sliding thumb that re-measures on resize and font load. */
export function Segmented<T extends string>({
  items,
  value,
  onChange,
  label,
  stretch = false,
  className = '',
}: {
  items: readonly SegmentItem<T>[]
  value: T
  onChange: (id: T) => void
  label: string
  stretch?: boolean
  className?: string
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const buttonsRef = useRef(new Map<T, HTMLButtonElement>())
  const [thumb, setThumb] = useState({ left: 0, width: 0 })
  // The first measurement is applied without a transition so the thumb appears
  // in place instead of sliding out from width 0 on mount.
  const [ready, setReady] = useState(false)
  const signature = items.map(item => `${item.id}:${item.label}`).join('|')

  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  useLayoutEffect(() => {
    const measure = () => {
      const button = buttonsRef.current.get(value)
      // Hidden containers (e.g. the requests list under a detail view) report 0 —
      // keep the last good thumb instead of collapsing it.
      if (!button || !button.offsetWidth || !containerRef.current?.clientWidth) return
      const next = { left: button.offsetLeft, width: button.offsetWidth }
      setThumb(prev => (prev.left === next.left && prev.width === next.width ? prev : next))
    }
    measure()
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      const observer = new ResizeObserver(measure)
      observer.observe(containerRef.current)
      void document.fonts?.ready.then(measure, () => {})
      return () => observer.disconnect()
    }
    void document.fonts?.ready.then(measure, () => {})
  }, [value, signature])

  return (
    <div
      ref={containerRef}
      role="group"
      aria-label={label}
      className={`relative inline-flex gap-1 rounded-lg border border-border bg-card p-1 shadow-inset ${stretch ? 'flex w-full' : ''} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-1 bottom-1 left-0 rounded-md bg-primary shadow-thumb ${
          ready ? 'transition-[transform,width] duration-200 ease-out-expo' : ''
        }`}
        style={{ transform: `translateX(${thumb.left}px)`, width: thumb.width }}
      />
      {items.map(item => {
        const active = item.id === value
        return (
          <button
            key={item.id}
            ref={el => {
              if (el) buttonsRef.current.set(item.id, el)
              else buttonsRef.current.delete(item.id)
            }}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(item.id)}
            className={`relative z-10 rounded-md px-4 py-1.5 text-sm font-medium transition-colors duration-150 ${
              stretch ? 'flex-1' : ''
            } ${active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}

/** Status pill with a dot: shape + color + text, never color alone. */
export function Badge({ label, tone }: { label: string; tone: Tone }) {
  const cls = TONE_CLS[tone]
  return (
    <span className={`inline-flex items-center gap-1 sm:gap-1.5 whitespace-nowrap rounded-full px-2 sm:px-2.5 py-0.5 text-[11px] sm:text-xs font-mono font-medium ring-1 ring-inset ring-current/10 ${cls}`}>
      <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
      {label}
    </span>
  )
}

// Marks views that still run on mock data so nobody mistakes them for real.
export function DemoBadge() {
  const t = useT(m)
  return (
    <span className="inline-flex items-center gap-1.5 align-middle ml-3 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-accent-strong tracking-normal">
      <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-accent" />
      {t('demo')}
    </span>
  )
}

export function SectionHeader({ title, sub, demo = false }: { title: string; sub?: string; demo?: boolean }) {
  return (
    <div className="mb-6 sm:mb-7 md:mb-8">
      <h1 className="text-[26px] sm:text-[30px] md:text-[32px] font-bold text-primary tracking-[-0.02em] leading-[1.15] text-balance break-words">
        {title}
        {demo && <DemoBadge />}
      </h1>
      {sub && <p className="text-sm md:text-[15px] text-muted-foreground mt-1.5 text-pretty break-words">{sub}</p>}
    </div>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-card border border-border rounded-lg shadow-card ${className}`}>
      {children}
    </div>
  )
}

// Server/library detail is usually English: shown smaller, marked lang="en".
function ErrorDetail({ detail, className }: { detail: string | null; className: string }) {
  const t = useT(m)
  if (!detail) return null
  return <span className={`block font-mono opacity-75 break-words ${className}`}>{t('details')}: <span lang="en">{detail}</span></span>
}

/** Inline error for a failed action. Store the caught error itself, not a string. */
export function ErrorNote({ error, overrides }: { error: unknown; overrides?: ErrorOverrides }) {
  const describe = useDescribeError()
  const { message, detail } = describe(error, overrides)
  return (
    <p className="text-danger-ink text-xs" role="alert">
      {message}
      <ErrorDetail detail={detail} className="text-[10px] mt-0.5" />
    </p>
  )
}

/** Small indeterminate progress mark shared by busy buttons. */
export function Spinner({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin align-[-2px] ${className}`}
    />
  )
}

/** Skeleton placeholder: the shimmer marks loading without a layout jump. */
export function Loading({ label }: { label?: string }) {
  const t = useT(m)
  return (
    <div className="bg-card border border-border rounded-lg shadow-card p-6" role="status">
      <div className="space-y-3 max-w-md" aria-hidden="true">
        <div className="skeleton h-4 w-1/3" />
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-5/6" />
        <div className="skeleton h-3 w-2/3" />
      </div>
      <span className="sr-only">{label ?? t('loading')}</span>
    </div>
  )
}

export function ErrorBox({ error, onRetry, title, overrides }: {
  error: unknown
  onRetry: () => void
  title?: string
  overrides?: ErrorOverrides
}) {
  const t = useT(m)
  const describe = useDescribeError()
  const { message, detail } = describe(error, overrides)
  return (
    <div className="bg-danger-soft border border-danger-line rounded-lg shadow-card p-4" role="alert">
      <div className="text-sm font-semibold text-danger-ink mb-1">{title ?? t('loadFailed')}</div>
      <p className="text-xs text-danger-ink mb-3">
        {message}
        <ErrorDetail detail={detail} className="text-[10px] mt-1" />
      </p>
      <button
        onClick={onRetry}
        className="text-xs bg-card border border-danger-line hover:border-danger-ink/60 text-danger-ink px-3 py-1.5 rounded-md font-medium transition-[background-color,border-color,scale] duration-150 active:scale-[0.97]"
      >
        {t('retry')}
      </button>
    </div>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <Card className="p-8 sm:p-10 text-center text-sm text-muted-foreground border-dashed border-border bg-card/55 shadow-none">
      <span aria-hidden="true" className="mx-auto mb-3 grid h-9 w-9 place-items-center rounded-full border border-dashed border-border bg-background/70 text-muted-foreground">
        <IconList width={16} height={16} />
      </span>
      <div className="text-pretty break-words">{children}</div>
    </Card>
  )
}

/** Renders loading / error / empty states and hands ready data to `children`. */
export function Loaded<T>({
  state,
  onRetry,
  isEmpty,
  empty,
  children,
}: {
  state: LoadState<T>
  onRetry: () => void
  isEmpty?: (data: T) => boolean
  empty?: ReactNode
  children: (data: T) => ReactNode
}) {
  const t = useT(m)
  if (state.status === 'loading') return <Loading />
  if (state.status === 'error') return <ErrorBox error={state.error} onRetry={onRetry} />
  if (isEmpty?.(state.data)) return <Empty>{empty ?? t('empty')}</Empty>
  return <>{children(state.data)}</>
}
