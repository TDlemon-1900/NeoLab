import { useState } from 'react'
import { Button } from '@/components/arc/button/button'
import { DataGrid, type DataGridColumn, type DataGridRow } from '@/components/arc/data-grid/data-grid'
import './quota-grid.css'

const columns: DataGridColumn[] = [
  { key: 'agent', label: 'Agent', width: 400, minWidth: 116, editable: false, filterable: false, groupable: false },
  { key: 'quota', label: 'Token 额度', type: 'number', width: 138, minWidth: 138, filterable: false }
]

const initialRows: DataGridRow[] = [
  { id: 'review', agent: '代码评审', quota: 48000 },
  { id: 'tests', agent: '用例生成', quota: 36000 },
  { id: 'docs', agent: '接口文档整理', quota: 24000 },
  { id: 'bugs', agent: '缺陷归类', quota: 12000 }
]

export default function QuotaGrid() {
  const [rows, setRows] = useState(initialRows)
  const [hidden, setHidden] = useState<string[]>([])
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  const total = rows.reduce((sum, row) => sum + Number(row.quota), 0)

  return <article id="quota-grid" aria-labelledby="quota-title">
    <header className="control-head">
      <h3 id="quota-title">额度试算</h3>
      <Button id="reset-quota" type="button" variant="secondary" onClick={() => {
        setRows(initialRows)
        setHidden([])
        setError('')
        setRevision(value => value + 1)
      }}>恢复初始值</Button>
    </header>
    <p>双击额度或再次轻点已选额度即可编辑。键盘用方向键选择，按 Enter 编辑或确认，按 Esc 取消。</p>
    {hidden.length > 0 && <Button type="button" variant="secondary" onClick={() => setHidden([])}>显示全部列</Button>}
    <DataGrid key={revision} label="Agent 额度试算" columns={columns} rows={rows}
      defaultDensity="comfortable" toolbar={false} rowSelection={false} totals={false}
      hiddenColumns={hidden} onHiddenColumnsChange={setHidden}
      onRowsChange={next => {
        const invalid = next.find(({ quota }) => quota !== null && (!Number.isSafeInteger(quota) || Number(quota) < 0))
        if (invalid) {
          setError(`${invalid.agent} 的额度须为非负整数。本次修改未应用。`)
          return
        }
        setError('')
        setRows(next)
      }}
    />
    {error && <p role="alert">{error}</p>}
    <footer>
      <p>仅在本页模拟分配，不影响授权和历史用量。刷新后重置。</p>
      <output id="quota-total" className="neo-number" aria-live="polite">合计 {total.toLocaleString('zh-CN')} Token</output>
    </footer>
  </article>
}
