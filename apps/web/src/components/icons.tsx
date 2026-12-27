import type { ReactNode, SVGProps } from 'react'

// Small inline stroke icons (no icon dependency). All decorative: callers
// supply the label or adjacent text, so every icon is aria-hidden.
export type IconProps = SVGProps<SVGSVGElement>

function Svg({ children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  )
}

export function IconHome(props: IconProps) {
  return <Svg {...props}><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /><path d="M9 21v-6h6v6" /></Svg>
}

export function IconNews(props: IconProps) {
  return <Svg {...props}><path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1Z" /><path d="M15 8a5 5 0 0 1 0 8" /><path d="M18 5a8 8 0 0 1 0 14" /></Svg>
}

export function IconChat(props: IconProps) {
  return <Svg {...props}><path d="M4 5h16v11H9l-5 4V5Z" /></Svg>
}

export function IconPlus(props: IconProps) {
  return <Svg {...props}><path d="M12 5v14M5 12h14" /></Svg>
}

export function IconList(props: IconProps) {
  return <Svg {...props}><path d="M9 4h6v3H9z" /><path d="M9 5.5H6v15h12v-15h-3" /><path d="M9 12h6M9 16h4" /></Svg>
}

export function IconKey(props: IconProps) {
  return <Svg {...props}><circle cx="7.5" cy="15.5" r="3.5" /><path d="m10 13 9-9 2 2-2 2 2 2-3 3-2-2-2 2" /></Svg>
}

export function IconBolt(props: IconProps) {
  return <Svg {...props}><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" /></Svg>
}

export function IconAlert(props: IconProps) {
  return <Svg {...props}><path d="M12 3 2.5 20h19L12 3Z" /><path d="M12 9v5" /><path d="M12 17h.01" /></Svg>
}

export function IconFlag(props: IconProps) {
  return <Svg {...props}><path d="M5 21V4" /><path d="M5 4h12l-2 4 2 4H5" /></Svg>
}

export function IconVote(props: IconProps) {
  return <Svg {...props}><rect x="4" y="4" width="16" height="16" rx="2" /><path d="m8.5 12 2.5 2.5 4.5-5" /></Svg>
}

export function IconWallet(props: IconProps) {
  return <Svg {...props}><path d="M3 7h18v12H3z" /><path d="M3 7V5a1 1 0 0 1 1-1h14" /><path d="M16 13h2" /></Svg>
}

export function IconBuilding(props: IconProps) {
  return <Svg {...props}><path d="M4 21V5l8-2v18" /><path d="M12 9h8v12" /><path d="M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2" /></Svg>
}

export function IconArrowLeft(props: IconProps) {
  return <Svg {...props}><path d="M19 12H5" /><path d="m11 6-6 6 6 6" /></Svg>
}

export function IconArrowRight(props: IconProps) {
  return <Svg {...props}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></Svg>
}

export function IconLock(props: IconProps) {
  return <Svg {...props}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></Svg>
}

export function IconLogout(props: IconProps) {
  return <Svg {...props}><path d="M10 4H5v16h5" /><path d="m15 8 4 4-4 4" /><path d="M19 12H9" /></Svg>
}

export function IconMenu(props: IconProps) {
  return <Svg {...props}><path d="M4 7h16M4 12h16M4 17h16" /></Svg>
}

export function IconClose(props: IconProps) {
  return <Svg {...props}><path d="m6 6 12 12M18 6 6 18" /></Svg>
}

export function IconCopy(props: IconProps) {
  return <Svg {...props}><path d="M9 9h11v11H9z" /><path d="M5 15H4V4h11v1" /></Svg>
}

export function IconRotate(props: IconProps) {
  return <Svg {...props}><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></Svg>
}

export function IconChevronDown(props: IconProps) {
  return <Svg {...props}><path d="m6 9 6 6 6-6" /></Svg>
}

export function IconMapPin(props: IconProps) {
  return <Svg {...props}><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></Svg>
}

export function IconUsers(props: IconProps) {
  return <Svg {...props}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></Svg>
}

export function IconCheck(props: IconProps) {
  return <Svg {...props}><path d="m5 12 4.5 4.5L19 7" /></Svg>
}

export function IconDroplet(props: IconProps) {
  return <Svg {...props}><path d="M12 3s6 6.2 6 10.5a6 6 0 0 1-12 0C6 9.2 12 3 12 3Z" /><path d="M9.5 14a2.5 2.5 0 0 0 2.5 2.5" /></Svg>
}

export function IconFlame(props: IconProps) {
  return <Svg {...props}><path d="M12 3c3 4.2 6 6.4 6 10.5a6 6 0 0 1-12 0C6 9.4 9 7.2 12 3Z" /><path d="M12 12.5c1.4 1.5 2 2.3 2 3.5a2 2 0 0 1-4 0c0-1.2.6-2 2-3.5Z" /></Svg>
}

export function IconElevator(props: IconProps) {
  return <Svg {...props}><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M12 3v18" /><path d="m7 10 1.5-2L10 10" /><path d="m14 14 1.5 2L17 14" /></Svg>
}

export function IconSiren(props: IconProps) {
  return <Svg {...props}><rect x="4" y="17" width="16" height="3" rx="1" /><path d="M7 17v-3a5 5 0 0 1 10 0v3" /><path d="M12 4v2" /><path d="m5.5 8 1.5 1.5" /><path d="m18.5 8-1.5 1.5" /></Svg>
}

export function IconInfo(props: IconProps) {
  return <Svg {...props}><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><path d="M12 8h.01" /></Svg>
}

export function IconCamera(props: IconProps) {
  return <Svg {...props}><path d="M3 8a1 1 0 0 1 1-1h3l1.5-2h7L17 7h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8Z" /><circle cx="12" cy="13.5" r="3.5" /></Svg>
}
