'use client'

import { Bot, ClipboardList } from 'lucide-react'
import { useId, useState } from 'react'
import { Badge } from '@/components/arc/badge/badge'
import { Drawer, DrawerContent, DrawerTrigger } from '@/components/arc/drawer/drawer'
import {
  LiquidTabBar,
  liquidPanelId,
  liquidTabId,
} from '@/components/arc/liquid-tab-bar/liquid-tab-bar'
import styles from '../workspace.module.css'
import { pages } from './examples'

const run = pages.runs.rows[1]
const agent = pages.agents.rows[1]
const tabs = [
  { value: 'detail', label: '运行详情', icon: <ClipboardList size={20} strokeWidth={1.75} /> },
  { value: 'resources', label: '关联资源', icon: <Bot size={20} strokeWidth={1.75} /> },
]

export default function RunDetail() {
  const [open, setOpen] = useState(false)
  const [panel, setPanel] = useState('detail')
  const id = useId()
  return (
    <Drawer
      open={open}
      onOpenChange={(next) => {
        if (next) setPanel('detail')
        setOpen(next)
      }}
    >
      <DrawerTrigger asChild>
        <button type="button" className={styles.review}>
          {run.title}
        </button>
      </DrawerTrigger>
      <DrawerContent title={run.title} description="研发部 · 示例数据" side="right">
        <LiquidTabBar
          id={id}
          tabs={tabs}
          label="运行信息"
          value={panel}
          onValueChange={setPanel}
          labels="active"
        />
        {tabs.map(({ value }) => (
          <div
            key={value}
            role="tabpanel"
            tabIndex={0}
            id={liquidPanelId(id, value)}
            aria-labelledby={liquidTabId(id, value)}
            hidden={panel !== value}
          >
            {value === 'detail' ? (
              <>
                <dl className={styles.details}>
                  <dt>开始时间</dt>
                  <dd>{run.detail}</dd>
                  <dt>运行状态</dt>
                  <dd>
                    <Badge tone={run.tone} dot>
                      {run.status}
                    </Badge>
                  </dd>
                  <dt>业务结果</dt>
                  <dd>
                    <Badge tone="warning" dot>
                      {run.owner}
                    </Badge>
                  </dd>
                </dl>
                <p className={styles.note}>测试负责人复核覆盖范围后，才能决定是否采纳。</p>
              </>
            ) : (
              <dl className={styles.details}>
                <dt>Agent</dt>
                <dd>
                  {agent.title} {agent.detail}
                </dd>
                <dt>使用授权</dt>
                <dd>{agent.owner}</dd>
              </dl>
            )}
          </div>
        ))}
      </DrawerContent>
    </Drawer>
  )
}
