import Image from 'next/image'
import Link from 'next/link'
import logo from '@/app/landing/assets/trio-480.webp'
import { motion, useReducedMotion } from 'motion/react'
import { Tooltip } from '@/components/arc/tooltip/tooltip'
import { motionTokens } from '@/components/arc/lib/motion-tokens'
import rail from '@/components/arc/blocks/sidebar-rail/sidebar-rail.module.css'
import styles from '../workspace.module.css'
import { sections, type Section } from './examples'

type NavigationProps = {
  active: string | null
  collapsed: boolean
  filters: Partial<Record<Section, boolean>>
  select: (href: string) => boolean
}

export function Brand({ collapsed }: { collapsed: boolean }) {
  return (
    <div className={rail.brand}>
      <Image
        src={logo}
        alt="三个品牌角色相拥"
        width={34}
        height={34}
        className={styles.logo}
        unoptimized
      />
      <strong className={styles.word} hidden={collapsed}>
        NeoLab
      </strong>
    </div>
  )
}

export default function Navigation({ active, collapsed, filters, select }: NavigationProps) {
  const reduced = useReducedMotion()
  return (
    <nav className={rail.nav} aria-label="研发部导航">
      <ul className={rail.list} role="list">
        {sections.map(({ id, label, icon: Icon }) => {
          const current = id === active
          const href = '/dashboard/' + id + (filters[id] ? '?filter=pending' : '')
          const link = (
            <Link
              href={href}
              prefetch
              scroll={false}
              aria-current={current ? 'page' : undefined}
              className={[rail.item, current && rail.lit, styles.link].filter(Boolean).join(' ')}
              onNavigate={(event) => {
                if (!select(href)) event.preventDefault()
              }}
            >
              {current && <span className={rail.highlight} style={{ borderRadius: 8 }} />}
              <Icon size={16} strokeWidth={1.75} className={rail.icon} aria-hidden="true" />
              <motion.span
                className={rail.label}
                initial={false}
                animate={{ opacity: collapsed ? 0 : 1, x: collapsed ? -6 : 0 }}
                transition={reduced ? { duration: 0 } : { duration: motionTokens.duration.fast }}
              >
                {label}
              </motion.span>
            </Link>
          )
          return (
            <li key={id}>
              {collapsed ? (
                <Tooltip content={label} side="right">
                  {link}
                </Tooltip>
              ) : (
                link
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
