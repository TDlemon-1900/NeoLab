'use client'

import { Moon, Sun } from 'lucide-react'
import Link from 'next/link'
import { useSelectedLayoutSegment } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Button } from '@/components/arc/button/button'
import SegmentedControl from '@/components/arc/segmented-control/segmented-control'

export default function PreviewHeader() {
  const segment = useSelectedLayoutSegment()
  const dashboard = segment === 'dashboard'
  const [density, setDensity] = useState('compact')

  useEffect(() => {
    document.documentElement.dataset.arcDensity = dashboard ? density : 'compact'
  }, [dashboard, density])

  function changeTheme() {
    const { dataset } = document.documentElement
    dataset.theme = dataset.theme === 'dark' ? 'light' : 'dark'
  }

  return (
    <header className="preview-header">
      <nav aria-label="本机预览">
        {dashboard ? (
          <span aria-current="page">工作台</span>
        ) : (
          <Link href="/dashboard/agents">工作台</Link>
        )}
        <Link
          prefetch={false}
          href="/login"
          aria-current={segment === 'login' ? 'page' : undefined}
        >
          {segment === 'signup' ? '返回登录' : '登录'}
        </Link>
        <Link
          prefetch={false}
          href="/signup"
          aria-current={segment === 'signup' ? 'page' : undefined}
        >
          注册
        </Link>
      </nav>
      <div className="preview-display">
        {dashboard && (
          <SegmentedControl
            label="信息密度"
            options={[
              { value: 'compact', label: '紧凑' },
              { value: 'comfortable', label: '舒适' },
            ]}
            value={density}
            onValueChange={setDensity}
          />
        )}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label="切换明暗主题"
          onClick={changeTheme}
        >
          <Moon size={16} aria-hidden="true" className="preview-moon" />
          <Sun size={16} aria-hidden="true" className="preview-sun" />
        </Button>
      </div>
    </header>
  )
}
