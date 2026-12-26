import { useId, useRef, useState } from 'react'
import {
  Bell, LayoutDashboard, Bot, BookOpen, History, Users, KeyRound, Settings,
  Search, ListFilter, Plus, SquarePen, Copy, Download, RotateCcw, Trash2,
  CircleCheck, Clock3, Loader, CirclePause, CircleAlert, TriangleAlert, CircleX,
  ShieldCheck, Grid2X2, Check, type LucideIcon
} from 'lucide-react'
import { Button } from '@/components/arc/button/button'
import SegmentedControl from '@/components/arc/segmented-control/segmented-control'
import license from './lucide-LICENSE.txt?raw'
import './icon-showcase.css'

type Entry = [LucideIcon, string, string, string, ('success' | 'warning' | 'danger' | 'info')?]

const groups: {label: string, icons: Entry[]}[] = [
  {label: '导航', icons: [
    [Bell, '通知', '3 条知识等待验证', '研发知识库 · 刚刚'],
    [LayoutDashboard, '工作台', '今日工作概览', '研发部 · 4 个 Agent'],
    [Bot, 'Agent 管理', '代码评审助手', '当前版本 v2.4.1'],
    [BookOpen, '知识库', '接口开发规范', '已发布 · 第 8 版'],
    [History, '运行记录', '查看最近一次运行', '代码评审 · 今天 14:30'],
    [Users, '成员', '研发部成员', '12 人拥有使用权限'],
    [KeyRound, '授权', '管理使用权限', '仅企业管理员可用'],
    [Settings, '设置', '工作台偏好', '外观、语言与通知']
  ]},
  {label: '操作', icons: [
    [Search, '搜索', '搜索知识库', '按标题或正文查找'],
    [ListFilter, '筛选', '筛选运行记录', '仅查看待复核的结果'],
    [Plus, '新增', '新增知识条目', '先保存为草稿'],
    [SquarePen, '编辑', '编辑接口规范', '本次修改仅影响草稿'],
    [Copy, '复制', '复制分享链接', '仅授权成员可访问'],
    [Download, '下载', '下载运行报告', 'PDF · 128 KB'],
    [RotateCcw, '重置', '重置筛选条件', '显示全部运行记录'],
    [Trash2, '删除', '删除这份草稿', '确认后将无法恢复', 'danger']
  ]},
  {label: '状态', icons: [
    [CircleCheck, '已完成', '运行已完成', '业务结果仍需复核', 'success'],
    [Clock3, '等待中', '等待验证', '尚未进入正式知识库', 'warning'],
    [Loader, '进行中', '正在同步', '已处理 18 项，共 24 项', 'info'],
    [CirclePause, '已暂停', '更新已暂停', '当前版本仍可使用', 'warning'],
    [CircleAlert, '需关注', '授权即将到期', '剩余 3 天', 'warning'],
    [TriangleAlert, '有风险', '知识版本冲突', '请核对来源后再发布', 'warning'],
    [CircleX, '失败', '本次更新失败', '未切换当前版本', 'danger'],
    [ShieldCheck, '已验证', '来源已验证', '仅在研发部范围内使用', 'success']
  ]}
]
const categories = groups.map(({label}, i) => ({value: String(i), label}))
const sizes = [16, 20, 24].map(n => ({value:String(n), label:n+' px'}))
const usage = [
  '收起侧栏后，悬停或聚焦可查看名称。',
  '写明操作对象，删除前提示后果。',
  '用形状和文字标明状态，颜色作补充。'
]

export default function IconShowcase() {
  const [group, setGroup] = useState(0)
  const [index, setIndex] = useState(0)
  const [size, setSize] = useState('20')
  const [grid, setGrid] = useState(true)
  const icon = useRef<SVGSVGElement>(null)
  const name = useId()
  const [Glyph, label, title, detail, tone] = groups[group].icons[index]

  function save() {
    const svg = icon.current!.cloneNode(true) as SVGSVGElement
    svg.removeAttribute('class')
    svg.removeAttribute('aria-hidden')
    const metadata = document.createElementNS('http://www.w3.org/2000/svg', 'metadata')
    metadata.textContent = license
    svg.prepend(metadata)
    const file = new Blob([new XMLSerializer().serializeToString(svg)], {type:'image/svg+xml'})
    const link = document.createElement('a')
    link.href = URL.createObjectURL(file)
    link.download = Glyph.displayName+'-'+size+'.svg'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  return <section className="chapter" id="icons" aria-labelledby="icons-heading">
    <div className="section-head">
      <h2 id="icons-heading">图标系统</h2>
      <SegmentedControl label="图标类别" options={categories} value={String(group)} onValueChange={v=>{setGroup(Number(v));setIndex(0)}}/>
    </div>
    <div className="icon-list" role="radiogroup" aria-label={groups[group].label+'图标'}>
      {groups[group].icons.map(([Item, text], i)=>
        <label key={text} className="icon-choice">
          <input type="radio" name={name} value={text} checked={i===index} onChange={()=>setIndex(i)}/>
          <Item className="neo-icon" size={20} strokeWidth={1.75} aria-hidden="true"/>
          <span>{text}</span>
          {index===i&&<Check className="icon-tick" size={16} strokeWidth={1.75} aria-hidden="true"/>}
        </label>
      )}
    </div>
    <div className="icon-specimen">
      <div className="icon-board">
        <div className="icon-drawing" data-grid={grid} aria-hidden="true">
          <Glyph size="100%" strokeWidth={1.75}/>
        </div>
        <span className="icon-dim">{grid?'24 × 24 · 虚线内为安全区':'24 × 24'}</span>
        <Button id="grid-toggle" className="neo-icon-button" variant="ghost" aria-pressed={grid} aria-label="显示辅助网格" title={grid?'隐藏辅助网格':'显示辅助网格'} onClick={()=>setGrid(!grid)}>
          <Grid2X2 size={20} strokeWidth={1.75} aria-hidden="true"/>
        </Button>
      </div>
      <div className="icon-details">
        <div className="icon-top">
          <h3 className="icon-title" aria-live="polite" aria-atomic="true">{label}<span className="icon-name" lang="en">{Glyph.displayName}</span></h3>
          <Button id="save-icon" variant="secondary" onClick={save}>
            <Download size={16} strokeWidth={1.75} aria-hidden="true"/>下载 SVG
          </Button>
        </div>
        <div className="icon-sizing">
          <span>实际尺寸</span>
          <SegmentedControl label="图标尺寸" options={sizes} value={size} onValueChange={setSize}/>
        </div>
        <div className="icon-live">
          <span className="icon-actual" style={{color:tone?'var(--'+tone+')':'var(--foreground)'}}>
            <Glyph ref={icon} size={Number(size)} strokeWidth={1.75} aria-hidden="true"/>
          </span>
          <div><strong>{title}</strong><p>{detail}</p></div>
        </div>
        <p className="icon-tip">{usage[group]}</p>
      </div>
    </div>
    <div className="icon-specs">
      <span>Lucide · 1.75 单位描边 · 圆端与圆角连接</span>
      <span>独立图标按钮的点击区至少为 <span className="icon-hit-size">44 × 44 px</span>。</span>
    </div>
  </section>
}
