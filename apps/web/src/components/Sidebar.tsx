import { useEffect, useRef, useState, type ComponentType, type SVGProps } from 'react'
import { LanguageSwitcher, defineMessages, useT, type TFunction } from '../i18n'
import type { Resident, View } from '../types'
import {
  IconAlert,
  IconBolt,
  IconBuilding,
  IconChat,
  IconChevronDown,
  IconClose,
  IconFlag,
  IconHome,
  IconKey,
  IconList,
  IconLogout,
  IconMenu,
  IconNews,
  IconPlus,
  IconVote,
  IconWallet,
} from './icons'

const m = defineMessages({
  ru: {
    dashboard: 'Главная',
    news: 'Новости',
    channel: 'Чат дома',
    report: 'Подать заявку',
    requests: 'Заявки',
    flats: 'Квартиры и коды',
    outages: 'Отключения',
    alerts: 'Экстренные',
    complaints: 'Жалобы',
    voting: 'Голосования',
    payments: 'Платежи',
    owner: 'Мои объекты',
    main: 'Основное',
    demo: 'Демо-данные',
    portalResident: 'Портал жильца',
    portalManager: 'Кабинет управляющего',
    logout: 'Выйти',
    flat: 'Кв. {flat}',
    manager: 'Управляющий',
    openMenu: 'Открыть меню',
    closeMenu: 'Закрыть меню',
    navLabel: 'Основное меню',
  },
  kk: {
    dashboard: 'Басты бет',
    news: 'Жаңалықтар',
    channel: 'Үй чаты',
    report: 'Өтінім беру',
    requests: 'Өтінімдер',
    flats: 'Пәтерлер мен кодтар',
    outages: 'Өшірулер',
    alerts: 'Шұғыл хабарламалар',
    complaints: 'Шағымдар',
    voting: 'Дауыс беру',
    payments: 'Төлемдер',
    owner: 'Менің нысандарым',
    main: 'Негізгі',
    demo: 'Демо деректер',
    portalResident: 'Тұрғын порталы',
    portalManager: 'Басқарушы кабинеті',
    logout: 'Шығу',
    flat: '{flat}-пәтер',
    manager: 'Басқарушы',
    openMenu: 'Мәзірді ашу',
    closeMenu: 'Мәзірді жабу',
    navLabel: 'Негізгі мәзір',
  },
  en: {
    dashboard: 'Home',
    news: 'News',
    channel: 'Building chat',
    report: 'Submit a request',
    requests: 'Requests',
    flats: 'Flats and codes',
    outages: 'Outages',
    alerts: 'Emergency alerts',
    complaints: 'Complaints',
    voting: 'Voting',
    payments: 'Payments',
    owner: 'My properties',
    main: 'Main',
    demo: 'Demo data',
    portalResident: 'Resident portal',
    portalManager: 'Manager workspace',
    logout: 'Sign out',
    flat: 'Flat {flat}',
    manager: 'Manager',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    navLabel: 'Main menu',
  },
})

interface NavItem {
  view: View
  Icon: ComponentType<SVGProps<SVGSVGElement>>
  managerOnly?: boolean
  // Filing a request needs a flat; managers usually have none.
  needsFlat?: boolean
}

// nav — real features
const NAV_ITEMS: NavItem[] = [
  { view: 'dashboard', Icon: IconHome },
  { view: 'news', Icon: IconNews },
  { view: 'channel', Icon: IconChat },
  { view: 'report', Icon: IconPlus, needsFlat: true },
  { view: 'requests', Icon: IconList },
  { view: 'flats', Icon: IconKey, managerOnly: true },
]

// nav — still on mock data (see DemoBadge)
const DEMO_ITEMS: NavItem[] = [
  { view: 'outages', Icon: IconBolt },
  { view: 'alerts', Icon: IconAlert },
  { view: 'complaints', Icon: IconFlag },
  { view: 'voting', Icon: IconVote },
  { view: 'payments', Icon: IconWallet },
  { view: 'owner', Icon: IconBuilding },
]

export function visibleViews(resident: Resident): View[] {
  return [...NAV_ITEMS, ...DEMO_ITEMS].filter(i => isVisible(i, resident)).map(i => i.view)
}

function isVisible(item: NavItem, resident: Resident): boolean {
  if (item.managerOnly && resident.role !== 'manager') return false
  if (item.needsFlat && resident.flat_id === null) return false
  return true
}

function initialsOf(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase() ?? '').join('')
}

function NavButton({ item, current, onNav, t }: {
  item: NavItem
  current: View
  onNav: (v: View) => void
  t: TFunction<keyof (typeof m)['ru']>
}) {
  const active = current === item.view
  const { Icon } = item
  return (
    <button
      onClick={() => onNav(item.view)}
      aria-current={active ? 'page' : undefined}
      className={`group w-full text-left flex items-center gap-3 px-3 min-h-11 md:min-h-10 md:py-2.5 rounded-lg text-sm transition-[background-color,color,scale] duration-150 ease-out active:scale-[0.99] relative ${
        active
          ? 'bg-white/[0.13] text-white font-medium ring-1 ring-inset ring-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
          : 'text-white/75 hover:text-white hover:bg-white/[0.08]'
      }`}
    >
      {active && <span aria-hidden="true" className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-0.5 rounded-full bg-highlight shadow-[0_0_8px_rgba(242,213,126,0.5)]" />}
      <span className={`shrink-0 grid place-items-center transition-[color,scale] duration-200 ease-out group-hover:scale-105 ${
        active ? 'text-highlight' : 'text-white/60 group-hover:text-white/90'
      }`}>
        <Icon />
      </span>
      <span className="flex-1">{t(item.view)}</span>
    </button>
  )
}

export function Sidebar({
  current,
  onNav,
  resident,
  onLogout,
}: {
  current: View
  onNav: (v: View) => void
  resident: Resident
  onLogout: () => void
}) {
  const t = useT(m)
  const flatLabel = resident.flat_number
    ? t('flat', { flat: resident.flat_number })
    : resident.role === 'manager' ? t('manager') : null
  const topSubtitle = [flatLabel, resident.full_name].filter(Boolean).join(' · ')
  const roleLabel = resident.role === 'manager' ? t('portalManager') : t('portalResident')
  const mainItems = NAV_ITEMS.filter(i => isVisible(i, resident))

  const [open, setOpen] = useState(false)
  const [demoOpen, setDemoOpen] = useState(() => DEMO_ITEMS.some(i => i.view === current))
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const close = () => { setOpen(false); toggleRef.current?.focus() }

  // Never leave the current page hidden inside a collapsed group.
  useEffect(() => {
    if (DEMO_ITEMS.some(i => i.view === current)) setDemoOpen(true)
  }, [current])

  useEffect(() => {
    if (!open) return
    // Land keyboard focus inside the menu; Escape closes and returns to the toggle.
    const panel = panelRef.current
    const target = panel?.querySelector<HTMLButtonElement>('button[aria-current="page"]') ?? panel?.querySelector<HTMLButtonElement>('button')
    target?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  function navAndClose(v: View) {
    close()
    onNav(v)
  }

  const navList = (go: (v: View) => void, idSuffix: string) => {
    const demoPanelId = `demo-nav-${idSuffix}`
    return (
      <nav aria-label={t('navLabel')} className="flex-1 min-h-0 py-4 space-y-1 px-3 overflow-y-auto">
        <div className="px-2.5 pb-2 text-[10px] font-mono uppercase tracking-widest text-white/80">
          {t('main')}
        </div>
        {mainItems.map(item => (
          <NavButton key={item.view} item={item} current={current} onNav={go} t={t} />
        ))}
        <div className="mt-5 pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={() => setDemoOpen(o => !o)}
            aria-expanded={demoOpen}
            aria-controls={demoPanelId}
            className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 min-h-9 rounded-md text-[10px] font-mono uppercase tracking-widest text-white/80 hover:text-white hover:bg-white/[0.06] transition-[background-color,color] duration-150 ease-out focus-visible:outline-offset-2"
          >
            <span>{t('demo')}</span>
            <IconChevronDown width={14} height={14} aria-hidden="true"
              className={`shrink-0 transition-transform duration-200 ease-out ${demoOpen ? 'rotate-180' : ''}`} />
          </button>
          {/* Accordion via grid rows (animatable) instead of height; inert when closed. */}
          <div
            id={demoPanelId}
            aria-hidden={!demoOpen}
            inert={!demoOpen}
            className={`grid transition-[grid-template-rows] duration-200 ease-out-quart ${demoOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
          >
            <div className="overflow-hidden">
              <div className="space-y-1 pt-1">
                {DEMO_ITEMS.map(item => (
                  <NavButton key={item.view} item={item} current={current} onNav={go} t={t} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </nav>
    )
  }

  const mobileFooter = (
    <div className="shrink-0 px-4 py-3 border-t border-white/10">
      <button onClick={onLogout}
        className="inline-flex items-center gap-2 -mx-2 min-h-11 px-2.5 py-2 rounded-md text-white/70 text-xs hover:text-white hover:bg-white/10 transition-[background-color,color,scale] duration-150 active:scale-[0.97]">
        <IconLogout width={16} height={16} />
        {t('logout')}
      </button>
    </div>
  )

  const desktopFooter = (
    <div className="shrink-0 border-t border-white/10 p-3 space-y-2.5">
      <div className="flex items-center gap-2.5 rounded-lg bg-white/[0.06] ring-1 ring-inset ring-white/10 p-2.5">
        <span aria-hidden="true"
          className="w-9 h-9 shrink-0 grid place-items-center rounded-full bg-highlight/15 text-highlight text-[11px] font-bold ring-1 ring-inset ring-highlight/25">
          {initialsOf(resident.full_name) || '?'}
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-white text-[13px] font-medium leading-tight truncate" title={resident.full_name}>{resident.full_name}</div>
          <div className="text-white/70 text-[11px] font-mono mt-1 truncate" title={flatLabel ?? roleLabel}>{flatLabel ?? roleLabel}</div>
        </div>
        <button onClick={onLogout} aria-label={t('logout')} title={t('logout')}
          className="w-8 h-8 shrink-0 grid place-items-center rounded-md text-white/70 hover:text-white hover:bg-white/10 transition-[background-color,color,scale] duration-150 active:scale-95 focus-visible:outline-offset-2">
          <IconLogout width={16} height={16} />
        </button>
      </div>
      <div className="px-0.5">
        <LanguageSwitcher tone="dark" />
      </div>
    </div>
  )

  return (
    <>
      {/* below md: top bar with a drop-down menu */}
      <div className="md:hidden sticky top-0 z-30 dark-surface sidebar-surface">
        <div className="h-14 flex items-center gap-3 px-4">
          <div className="flex-1 min-w-0">
            <div className="text-white font-bold text-sm leading-tight truncate">{resident.building_name}</div>
            <div className="text-white/70 text-[11px] font-mono truncate">{topSubtitle}</div>
          </div>
          <LanguageSwitcher tone="dark" className="shrink-0" />
          <button ref={toggleRef} type="button" onClick={() => setOpen(o => !o)}
            aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? t('closeMenu') : t('openMenu')}
            className="w-10 h-10 grid place-items-center rounded-md text-white hover:bg-white/10 active:scale-95 transition-[background-color,scale] duration-150 shrink-0">
            {open ? <IconClose width={20} height={20} /> : <IconMenu width={20} height={20} />}
          </button>
        </div>
        {open && (
          <div className="backdrop-in fixed inset-0 top-14 bg-black/30" aria-hidden onClick={close} />
        )}
        <div id="mobile-nav" ref={panelRef} hidden={!open}
          className="menu-in absolute left-0 right-0 top-14 max-h-[calc(100dvh-3.5rem)] overflow-y-auto flex flex-col border-t border-white/10 shadow-panel sidebar-surface">
          {navList(navAndClose, 'mobile')}
          {mobileFooter}
        </div>
      </div>

      {/* md+: fixed-width sidebar rail */}
      <aside className="hidden md:flex w-64 2xl:w-72 shrink-0 flex-col min-h-screen sticky top-0 max-h-screen dark-surface sidebar-surface">
        <div className="shrink-0 px-4 py-5 border-b border-white/10 flex items-center gap-3">
          <div aria-hidden="true" className="w-9 h-9 shrink-0 grid place-items-center rounded-lg bg-white/10 ring-1 ring-inset ring-white/15 text-highlight">
            <IconBuilding width={18} height={18} />
          </div>
          <div className="min-w-0">
            <div className="text-white font-bold text-[15px] leading-tight truncate">{resident.building_name}</div>
            <div className="text-white/70 text-[11px] font-mono mt-1 truncate">{roleLabel}</div>
          </div>
        </div>
        {navList(onNav, 'desktop')}
        {desktopFooter}
      </aside>
    </>
  )
}
