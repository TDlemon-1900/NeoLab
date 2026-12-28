'use client'

import { Moon, Sun } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import styles from './landing.module.css'

export default function LandingLayout({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(false)
  const [current, setCurrent] = useState('')
  const Icon = dark ? Sun : Moon

  useEffect(() => {
    const preview = document.getElementById('preview')!
    const capabilities = document.getElementById('capabilities')!
    const sectionStyle = getComputedStyle(preview)

    function update() {
      const margin = parseFloat(sectionStyle.scrollMarginTop)
      const line = Math.max(window.innerHeight / 3, margin + 1)
      const previewTop = preview.getBoundingClientRect().top
      const end = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1
      const target = window.location.hash.slice(1)
      if (
        end &&
        previewTop >= margin - 1 &&
        (target === preview.id || target === capabilities.id)
      ) {
        setCurrent(target)
      } else if (window.scrollY < 1) setCurrent('')
      else if (end || capabilities.getBoundingClientRect().top <= line) setCurrent(capabilities.id)
      else if (previewTop <= line) setCurrent(preview.id)
      else setCurrent('')
    }

    update()
    window.addEventListener('hashchange', update)
    window.addEventListener('scroll', update)
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('hashchange', update)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <div
      className={styles.site}
      data-accent="neo"
      data-theme={dark ? 'dark' : 'light'}
      id="cover"
      tabIndex={-1}
    >
      <header className={styles.top}>
        <a href="#main" className={styles.skip}>
          跳过导航
        </a>
        <div className={styles.bar}>
          <a className={styles.word} href="#cover">
            NeoLab
          </a>
          <nav aria-label="页面导航">
            <a href="#preview" aria-current={current === 'preview' ? 'location' : undefined}>
              工作台预览
            </a>
            <a
              href="#capabilities"
              aria-current={current === 'capabilities' ? 'location' : undefined}
            >
              产品能力
            </a>
          </nav>
          <button
            className={styles.theme}
            type="button"
            aria-label={dark ? '切换至浅色' : '切换至深色'}
            onClick={() => setDark((value) => !value)}
          >
            <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </header>
      {children}
    </div>
  )
}
