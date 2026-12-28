'use client'

import * as Dialog from '@radix-ui/react-dialog'
import { PanelLeft, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useRouter, useSearchParams, useSelectedLayoutSegments } from 'next/navigation'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Alert } from '@/components/arc/alert/alert'
import { Breadcrumb } from '@/components/arc/breadcrumb/breadcrumb'
import { Button } from '@/components/arc/button/button'
import { Tooltip } from '@/components/arc/tooltip/tooltip'
import { motionTokens } from '@/components/arc/lib/motion-tokens'
import rail from '@/components/arc/blocks/sidebar-rail/sidebar-rail.module.css'
import styles from '../workspace.module.css'
import { sections, type Section } from './examples'
import Navigation, { Brand } from './navigation'
import { pendingOnly } from './records'

type Mode = 'menu' | 'overlay' | 'rail' | 'expanded'
type Position = { record: string; offset: number }

export default function Workspace({ children }: { children: ReactNode }) {
  const router = useRouter()
  const active = useSelectedLayoutSegments().at(-1) ?? null
  const section = sections.find((item) => item.id === active)
  const pending = pendingOnly(useSearchParams())
  const [filters, setFilters] = useState<Partial<Record<Section, boolean>>>({})
  const [mode, setMode] = useState<Mode>('expanded')
  const [collapsed, setCollapsed] = useState(false)
  const [menu, setMenu] = useState(false)
  const [retry, setRetry] = useState('')
  const frame = useRef<HTMLElement>(null)
  const main = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const positions = useRef(new Map<string, Position>())
  const historyNavigation = useRef(false)
  const previous = useRef(active)
  const navigating = useRef(false)
  const reduced = useReducedMotion()
  const overlay = mode === 'overlay' && !collapsed
  const effect = reduced ? { duration: 0 } : motionTokens.spring.smooth

  useLayoutEffect(() => {
    const element = frame.current!
    let last: Mode
    function resize() {
      const width = element.clientWidth
      const next =
        width < 480 ? 'menu' : width < 640 ? 'overlay' : width < 760 ? 'rail' : 'expanded'
      if (last === next) return
      last = next
      setMode(next)
      setCollapsed(next !== 'expanded')
      if (next !== 'menu') setMenu(false)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    function back() {
      historyNavigation.current = true
    }
    window.addEventListener('popstate', back)
    return () => window.removeEventListener('popstate', back)
  }, [])

  useLayoutEffect(() => {
    if (!section) return
    const { id } = section
    const element = main.current!
    const heading = element.querySelector('h1')
    setFilters((current) => (current[id] === pending ? current : { ...current, [id]: pending }))
    if (!heading) return
    const changed = previous.current !== active
    if (changed) {
      previous.current = active
      setMenu(false)
      if (mode === 'overlay') setCollapsed(true)
      element.scrollTop = 0
      const anchor = positions.current.get(id)
      const record =
        anchor && element.querySelector<HTMLElement>('[data-record="' + anchor.record + '"]')
      if (historyNavigation.current && record) {
        element.scrollTop +=
          record.getBoundingClientRect().top - element.getBoundingClientRect().top - anchor.offset
        const focus = record.querySelector('button') ?? element.querySelector('button')
        focus?.focus({ preventScroll: true })
      } else {
        heading.focus({ preventScroll: true })
      }
    }
    historyNavigation.current = false
  }, [active, section, pending, children, mode])

  function fold() {
    setCollapsed(true)
    requestAnimationFrame(() => toggle.current?.focus({ preventScroll: true }))
  }

  useEffect(() => {
    if (overlay) frame.current?.querySelector<HTMLElement>('nav [aria-current]')?.focus()
    function key(event: KeyboardEvent) {
      if (event.key === 'Escape' && overlay) fold()
      if (
        event.key !== '[' ||
        event.metaKey ||
        event.altKey ||
        event.ctrlKey ||
        event.defaultPrevented
      )
        return
      if (document.querySelector('[role="dialog"]') && !menu) return
      event.preventDefault()
      if (frame.current!.clientWidth < 480) setMenu(!menu)
      else setCollapsed((value) => !value)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [menu, overlay])

  function select(href: string) {
    navigating.current = menu && navigator.onLine
    setMenu(false)
    if (overlay) setCollapsed(true)
    if (!navigator.onLine) {
      setRetry(href)
      return false
    }
    setRetry('')
    return true
  }

  const navigation = { active, filters, select }
  const action = collapsed ? '展开侧栏' : '收起侧栏'

  return (
    <div className={styles.stage}>
      <section ref={frame} className={rail.shell} aria-label="NeoLab 研发部工作区">
        <motion.div
          className={rail.slot}
          initial={false}
          animate={{ width: mode === 'overlay' || collapsed ? 64 : 240 }}
          transition={effect}
        >
          <motion.div
            id="sidebar"
            className={rail.sidebar}
            initial={false}
            animate={{ width: collapsed ? 64 : 240 }}
            transition={effect}
            data-collapsed={collapsed || undefined}
            data-floating={overlay || undefined}
          >
            <Brand collapsed={collapsed} />
            <Navigation {...navigation} collapsed={collapsed} />
          </motion.div>
        </motion.div>
        {overlay && (
          <div className={rail.scrim + ' ' + rail.floatScrim} aria-hidden="true" onClick={fold} />
        )}
        <div className={rail.main} inert={overlay}>
          <header className={rail.topbar}>
            <Tooltip
              content={
                <span className={rail.shortcut}>
                  {action}
                  <kbd>[</kbd>
                </span>
              }
              side="bottom"
            >
              <button
                ref={toggle}
                type="button"
                className={rail.iconButton + ' ' + rail.railToggle}
                onClick={() => setCollapsed(!collapsed)}
                aria-expanded={!collapsed}
                aria-controls="sidebar"
                aria-label={action}
                aria-keyshortcuts="["
              >
                <PanelLeft size={20} strokeWidth={1.6} aria-hidden="true" />
              </button>
            </Tooltip>
            <button
              ref={menuButton}
              type="button"
              className={rail.iconButton + ' ' + rail.menuButton}
              aria-label="打开导航"
              aria-haspopup="dialog"
              aria-expanded={menu}
              aria-keyshortcuts="["
              onClick={() => setMenu(true)}
            >
              <PanelLeft size={20} strokeWidth={1.6} aria-hidden="true" />
            </button>
            <div className={styles.trail}>
              <Breadcrumb
                ariaLabel="当前位置"
                items={[{ label: '研发部' }, { label: section?.label ?? '工作台' }]}
              />
            </div>
            <div className={styles.shortTrail}>
              <Breadcrumb ariaLabel="当前位置" items={[{ label: section?.label ?? '工作台' }]} />
            </div>
            <span className={styles.source}>示例数据</span>
          </header>
          <main
            ref={main}
            className={rail.content}
            onScroll={(event) => {
              if (!section) return
              const area = event.currentTarget
              const top = area.getBoundingClientRect().top
              const record = Array.from(area.querySelectorAll<HTMLElement>('[data-record]')).find(
                (row) => row.getBoundingClientRect().bottom > top,
              )
              if (record)
                positions.current.set(section.id, {
                  record: record.dataset.record!,
                  offset: record.getBoundingClientRect().top - top,
                })
            }}
          >
            <p className={styles.scope}>研发部 · 示例数据</p>
            {retry && (
              <Alert title="连接已中断" tone="danger">
                <p>已保留当前列表，请恢复连接后重试。</p>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    if (select(retry)) router.push(retry, { scroll: false })
                  }}
                >
                  重试
                </Button>
              </Alert>
            )}
            {children}
          </main>
        </div>
        <Dialog.Root open={menu} onOpenChange={setMenu}>
          <AnimatePresence>
            {menu && (
              <Dialog.Portal forceMount container={frame.current}>
                <Dialog.Overlay asChild forceMount>
                  <motion.div
                    className={rail.scrim}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{
                      opacity: 0,
                      transition: { duration: reduced ? 0 : motionTokens.duration.instant },
                    }}
                    transition={{ duration: reduced ? 0 : motionTokens.duration.fast }}
                  />
                </Dialog.Overlay>
                <Dialog.Content
                  asChild
                  forceMount
                  aria-describedby={undefined}
                  onOpenAutoFocus={(event) => {
                    event.preventDefault()
                    frame.current
                      ?.querySelector<HTMLElement>('[role="dialog"] [aria-current]')
                      ?.focus()
                  }}
                  onCloseAutoFocus={(event) => {
                    event.preventDefault()
                    const target = navigating.current
                      ? main.current?.querySelector('h1')
                      : frame.current!.clientWidth < 480
                        ? menuButton.current
                        : toggle.current
                    target?.focus({ preventScroll: true })
                    navigating.current = false
                  }}
                >
                  <motion.div
                    className={rail.sheet}
                    initial={{ x: '-100%' }}
                    animate={{ x: 0 }}
                    exit={{
                      x: '-100%',
                      transition: {
                        duration: reduced ? 0 : motionTokens.duration.instant,
                        ease: [...motionTokens.ease.standard],
                      },
                    }}
                    transition={effect}
                    drag={reduced ? false : 'x'}
                    dragConstraints={{ right: 0, left: 0 }}
                    dragElastic={{ left: 0.9, right: 0.04 }}
                    dragMomentum={false}
                    onDragEnd={(event, info) => {
                      if (
                        event.type !== 'pointercancel' &&
                        (info.offset.x < -72 || info.velocity.x < -480)
                      )
                        setMenu(false)
                    }}
                  >
                    <Dialog.Title className={rail.srOnly}>导航</Dialog.Title>
                    <div className={rail.sheetHead}>
                      <Brand collapsed={false} />
                      <Dialog.Close asChild>
                        <button type="button" className={rail.iconButton} aria-label="关闭导航">
                          <X size={20} strokeWidth={1.75} aria-hidden="true" />
                        </button>
                      </Dialog.Close>
                    </div>
                    <Navigation {...navigation} collapsed={false} />
                  </motion.div>
                </Dialog.Content>
              </Dialog.Portal>
            )}
          </AnimatePresence>
        </Dialog.Root>
      </section>
    </div>
  )
}
