'use client'

import { ListFilter } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { Badge } from '@/components/arc/badge/badge'
import { Button } from '@/components/arc/button/button'
import { EmptyState } from '@/components/arc/empty-state/empty-state'
import rail from '@/components/arc/blocks/sidebar-rail/sidebar-rail.module.css'
import styles from '../workspace.module.css'
import { pages, type Section } from './examples'
import RunDetail from './run-detail'

export function pendingOnly(params: URLSearchParams) {
  const filters = params.getAll('filter')
  return filters.length === 1 && filters[0] === 'pending'
}

export default function Records({ section }: { section: Section }) {
  const pending = pendingOnly(useSearchParams())
  const page = pages[section]
  const rows = page.rows.filter(
    (row) => !pending || row.owner === page.filter || row.status === page.filter,
  )

  function toggle() {
    window.history.pushState(null, '', location.pathname + (pending ? '' : '?filter=pending'))
  }

  return (
    <>
      <div className={styles.actions}>
        <h1 className={rail.title} tabIndex={-1}>
          {page.title}
        </h1>
        <Button type="button" size="sm" variant="secondary" onClick={toggle} aria-pressed={pending}>
          <ListFilter size={16} strokeWidth={1.75} aria-hidden="true" />
          {pending ? '显示全部' : '只看' + page.filter}
        </Button>
      </div>
      <p className={rail.summary} role="status">
        {pending ? page.filter + ' · ' + rows.length + ' 条记录' : page.summary}
      </p>
      {rows.length ? (
        <div className={styles.records}>
          <div className={styles.columns} aria-hidden="true">
            {page.columns.map((column) => (
              <span key={column}>{column}</span>
            ))}
          </div>
          <ul className={rail.rows} aria-label={page.title} role="list">
            {rows.map((row) => (
              <li key={row.title} className={styles.record} data-record={row.title}>
                <div className={styles.entry}>
                  <span className={styles.glyph}>
                    <row.icon size={16} strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div className={styles.name}>
                    {row === pages.runs.rows[1] ? <RunDetail /> : <strong>{row.title}</strong>}
                    <span>{row.detail}</span>
                  </div>
                </div>
                <span className={styles.context}>
                  <span className={styles.prefix}>{page.columns[1]} · </span>
                  {row.owner}
                </span>
                <span className={styles.status}>
                  <span className={rail.srOnly}>{page.columns[2]}</span>
                  <Badge tone={row.tone} dot>
                    {row.status}
                  </Badge>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <EmptyState title="没有匹配的记录" description="选择「显示全部」查看本栏其他记录。" />
      )}
    </>
  )
}
