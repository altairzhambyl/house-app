import type { ComponentType, SVGProps } from 'react'
import { defineMessages, useT } from '../i18n'
import type { View } from '../types'
import { IconChat, IconHome, IconList, IconNews } from './icons'

const m = defineMessages({
  ru: {
    dashboard: 'Главная',
    requests: 'Заявки',
    channel: 'Чат дома',
    news: 'Новости',
    navLabel: 'Основные разделы',
  },
  kk: {
    dashboard: 'Басты бет',
    requests: 'Өтінімдер',
    channel: 'Үй чаты',
    news: 'Жаңалықтар',
    navLabel: 'Негізгі бөлімдер',
  },
  en: {
    dashboard: 'Home',
    requests: 'Requests',
    channel: 'Building chat',
    news: 'News',
    navLabel: 'Main sections',
  },
})

type LabelKey = keyof (typeof m)['ru']

interface MobileNavItem {
  view: View
  label: LabelKey
  Icon: ComponentType<SVGProps<SVGSVGElement>>
}

// Ordered for thumb reach: the four resident-facing sections first.
const ITEMS: MobileNavItem[] = [
  { view: 'dashboard', label: 'dashboard', Icon: IconHome },
  { view: 'requests', label: 'requests', Icon: IconList },
  { view: 'channel', label: 'channel', Icon: IconChat },
  { view: 'news', label: 'news', Icon: IconNews },
]

export function MobileNav({
  current,
  onNav,
}: {
  current: View
  onNav: (v: View) => void
}) {
  const t = useT(m)

  return (
    <nav
      aria-label={t('navLabel')}
      className="md:hidden fixed inset-x-0 bottom-0 z-30 bg-card border-t border-border shadow-panel pb-[env(safe-area-inset-bottom)]"
    >
      <div className="flex items-stretch">
        {ITEMS.map(item => {
          const active = current === item.view
          const { Icon } = item
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => onNav(item.view)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex-1 min-w-0 min-h-14 flex flex-col items-center justify-center gap-0.5 px-1.5 py-2 rounded-lg text-[11px] leading-tight transition-[color,background-color,scale] duration-150 ease-out active:scale-[0.97] focus-visible:outline-offset-[-3px] ${
                active ? 'text-primary font-medium' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {active && (
                <span aria-hidden="true" className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-8 rounded-full bg-primary" />
              )}
              <span
                aria-hidden="true"
                className={`grid place-items-center w-10 h-6 rounded-full transition-colors duration-150 ease-out ${
                  active ? 'bg-secondary text-primary' : 'text-current'
                }`}
              >
                <Icon width={20} height={20} />
              </span>
              <span className="max-w-full truncate">{t(item.label)}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
