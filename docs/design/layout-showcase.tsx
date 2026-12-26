import { useLayoutEffect, useRef, useState } from 'react'
import { ChartNoAxesCombined, Columns3, FileStack, Layers2, PanelsTopLeft, Square } from 'lucide-react'
import { Button } from '@/components/arc/button/button'
import { Badge } from '@/components/arc/badge/badge'
import { LineChart } from '@/components/arc/line-chart/line-chart'
import { Dialog, DialogContent, DialogTrigger, DialogClose } from '@/components/arc/dialog/dialog'
import SegmentedControl from '@/components/arc/segmented-control/segmented-control'
import './layout-showcase.css'

const steps = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24]
const radii = [
  ['control', '控件', '按钮与输入框'],
  ['panel', '面板', '菜单与弹出面板'],
  ['surface', '表面', '卡片与对话框'],
  ['pill', '胶囊', '标签与状态']
]
const densities = [{value:'compact', label:'紧凑'}, {value:'comfortable', label:'舒适'}]
const widths = [{value:'auto', label:'自适应'}, {value:'tablet', label:'平板'}, {value:'phone', label:'手机'}]
const series = [{key:'runs', label:'运行次数', color:'var(--accent)', area:true}]
const points = [12, 19, 14, 24, 22, 32, 29].map((runs,i) => ({
  key:String(i), label:'周'+'一二三四五六日'[i], axisLabel:'周'+'一二三四五六日'[i], values:{runs}
}))
const total = points.reduce((sum,p)=>sum+p.values.runs,0)
const results = [
  ['已采纳', 108, 'success'], ['待复核', 32, 'warning'], ['未采纳', total-140, 'neutral']
] as const
const planes = [
  [PanelsTopLeft,'页面底色','--background','承载导航与内容，用留白划分区域。','页面 · 无阴影'],
  [Square,'内容表面','--surface','用 1 px 边框分组，卡片与页面可以同色。','卡片 · 1 px 边框'],
  [Layers2,'悬浮层','--surface-raised','阴影标明浮层，模态遮罩让背景退后。','浮层 · --shadow-floating']
] as const

export function layoutTokens() {
  const current = getComputedStyle(document.getElementById('layout')!)
  const names = [...steps.map(n=>'--space-'+n), ...radii.map(([key])=>'--radius-'+key)]
  const values = names.map(name=>'  '+name+': '+current.getPropertyValue(name).trim()+';')
  const shadows = Array.from(document.styleSheets).flatMap(sheet=>Array.from(sheet.cssRules))
    .filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule && !!rule.style.getPropertyValue('--shadow-floating'))
    .map(rule=>rule.selectorText+' { --shadow-floating: '+rule.style.getPropertyValue('--shadow-floating')+'; }')
  return [':root {', ...values, '}', ...shadows].join('\n')+'\n'
}

type Props = { density: string, dark: boolean, onDensity: (next:string)=>void }

export default function LayoutShowcase({density, dark, onDensity}: Props) {
  const [width, setWidth] = useState('auto')
  const [guides, setGuides] = useState(true)
  const [level, setLevel] = useState(2)
  const ruler = useRef<HTMLDivElement>(null)
  const corners = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const [metrics, setMetrics] = useState({colors:[] as string[], width:0, columns:0, padding:0, gap:0, sizes:[] as number[], radii:[] as number[]})
  const mode = density==='comfortable' ? 'comfortable' : undefined
  useLayoutEffect(()=>{
    const el=grid.current!
    const measure=()=>{
      const style=getComputedStyle(el)
      setMetrics({
        colors:planes.map(([, , token])=>style.getPropertyValue(token).trim()),
        width:Math.round(el.getBoundingClientRect().width),
        columns:style.gridTemplateColumns.split(' ').length,
        padding:parseFloat(style.paddingLeft),
        gap:parseFloat(style.columnGap),
        sizes:Array.from(ruler.current!.querySelectorAll('i'), item=>item.getBoundingClientRect().height),
        radii:Array.from(corners.current!.querySelectorAll('.corner-shape'), item=>parseFloat(getComputedStyle(item).borderTopLeftRadius))
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    observer.observe(ruler.current!)
    return ()=>observer.disconnect()
  },[density,dark])
  return <>
    <section id="layout" className="chapter design-lab" data-arc-density={mode} aria-labelledby="layout-heading">
      <div className="section-head">
        <h2 id="layout-heading">空间与布局系统</h2>
        <SegmentedControl label="布局密度" options={densities} value={density} onValueChange={onDensity}/>
      </div>
      <div className="space-ruler" ref={ruler} aria-label="Arc 间距标尺" role="list">
        {steps.map((n,i)=><div key={n} className="space-step" role="listitem">
          <div><i style={{height:'var(--space-'+n+')'}}/></div>
          <span className="step-value">{metrics.sizes[i]} px</span>
          <code>space-{n}</code>
        </div>)}
      </div>
      <div className="layout-tools">
        <h3>响应式栅格</h3>
        <div className="layout-tools-end">
          <div className="width-picks"><SegmentedControl label="预览宽度" value={width} onValueChange={setWidth} options={widths}/></div>
          <Button variant="secondary" id="grid-toggle-layout" aria-pressed={guides} onClick={()=>setGuides(!guides)}>
            <Columns3 size={16} strokeWidth={1.75} aria-hidden="true"/>{guides?'隐藏栅格':'显示栅格'}
          </Button>
        </div>
      </div>
      <div className="layout-stage">
        <div className="layout-frame" data-width={width}>
          <div className="layout-grid" ref={grid} data-guides={guides}>
            <div className="layout-chart">
              <header><h4>运行趋势</h4><span>周一至周日</span></header>
              <div className="layout-total">{total}<span>次运行</span></div>
              <LineChart label="本周 Agent 运行次数" data={points} series={series} height={130} unit=" 次" categoryLabel="日期" legend={false}/>
            </div>
            <div className="layout-summary">
              <header><h4>业务结果</h4><ChartNoAxesCombined size={20} strokeWidth={1.75} aria-hidden="true"/></header>
              <div className="summary-list">{results.map(([name,value,tone])=><div key={name}>
                <Badge tone={tone} dot>{name}</Badge><strong>{value}<span> 项</span></strong>
              </div>)}</div>
            </div>
            <div className="grid-guides" aria-hidden="true">
              {Array.from({length:metrics.columns},(_,i)=><i key={i}>{i+1}</i>)}
            </div>
          </div>
        </div>
      </div>
      <div className="lab-notes">
        <span id="grid-metrics" aria-live="polite">
          <b>{metrics.columns} 列</b> · 宽 {metrics.width} px · 边距 {metrics.padding} px · 列间距 {metrics.gap} px
        </span>
        <span>示例数据 · {metrics.columns===12?'趋势占 8 列，结果占 4 列。':metrics.columns===8?'趋势占 5 列，结果占 3 列。':'卡片各占 4 列，上下排列。'}</span>
      </div>
    </section>
    <section id="surfaces" className="chapter design-lab" data-arc-density={mode} aria-labelledby="surfaces-heading">
      <div className="section-head">
        <h2 id="surfaces-heading">材质与视觉层级系统</h2>
        <SegmentedControl label="材质密度" options={densities} value={density} onValueChange={onDensity}/>
      </div>
      <div className="corner-list" ref={corners}>
        {radii.map(([key,title,usage],i)=><div key={key} className="corner-sample">
          <div className="corner-diagram" aria-hidden="true">
            <div className="corner-shape" style={{borderRadius:'var(--radius-'+key+')'}}/>
          </div>
          <div>
            <h3>{title}<span className="corner-value">{i===3?'全圆角':metrics.radii[i]+' px'}</span></h3>
            <code>radius-{key}</code>
            <p>{usage}</p>
          </div>
        </div>)}
      </div>
      <div className="layer-stage">
        <div className="layer-figure">
          <svg viewBox="0 0 460 344" aria-hidden="true">
            <g fill="none" stroke="var(--border-strong)" strokeDasharray="3 5" opacity=".65">
              <path d="M46 220V144M414 220V144M230 314V105"/>
            </g>
            <g className="layer-plane" data-active={level===0} onClick={()=>setLevel(0)}><g transform="translate(34 220) matrix(.98 -.48 .98 .48 0 0)">
              <rect className="layer-skin" width="200" height="200" rx="18" fill="var(--background)"/>
              <path d="M48 0V200" stroke="var(--border)"/>
              <path d="M15 21H34M15 38H29M15 55H37M15 72H33M15 89H25" stroke="var(--border-strong)" strokeWidth="4" strokeLinecap="round"/>
              <rect x="62" y="15" width="122" height="168" rx="8" fill="var(--surface-muted)"/>
            </g></g>
            <g className="layer-plane" data-active={level===1} onClick={()=>setLevel(1)}><g transform="translate(69 161) matrix(.98 -.48 .98 .48 0 0)">
              <rect className="layer-skin" width="164" height="164" rx="16" fill="var(--surface)"/>
              <path d="M18 22H53M18 32H42" stroke="var(--border-strong)" strokeWidth="5" strokeLinecap="round"/>
              <path d="M16 68H148M16 95H148M16 122H148" stroke="var(--border)" strokeDasharray="4 3"/>
              <path d="M16 125L43 101L64 112L87 80L106 88L130 48L148 60" stroke="var(--accent)" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="130" cy="48" r="5" fill="var(--accent)"/>
            </g></g>
            <g className="layer-plane" data-active={level===2} onClick={()=>setLevel(2)}><g transform="translate(130 94) matrix(.98 -.48 .98 .48 0 0)">
              <rect className="layer-skin" width="118" height="86" rx="13" fill="var(--surface-raised)"/>
              <rect x="14" y="16" width="54" height="7" rx="3.5" fill="var(--foreground)"/>
              <path d="M16 35H99M16 44H78" stroke="var(--border-strong)" strokeWidth="4" strokeLinecap="round"/>
              <rect x="65" y="57" width="39" height="16" rx="8" fill="var(--accent)"/>
            </g></g>
          </svg>
          <p aria-live="polite"><i style={{background:'var('+planes[level][2]+')'}}/>{metrics.colors[level]} · {planes[level][4]}</p>
        </div>
        <div className="layer-panel">
          <div className="layer-options" role="radiogroup" aria-label="查看视觉层级">
            {planes.map(([Icon,title,token,hint],i)=><label className="layer-option" key={token}>
              <input type="radio" name="plane" value={token} checked={level===i} onChange={()=>setLevel(i)}/>
              <Icon size={20} strokeWidth={1.75} aria-hidden="true"/>
              <span><strong>{title}<code>{token}</code></strong><span>{hint}</span></span>
            </label>)}
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button id="show-surface-dialog" variant="secondary">
                <FileStack size={16} strokeWidth={1.75} aria-hidden="true"/>预览对话框
              </Button>
            </DialogTrigger>
            <DialogContent title="本周运行摘要" description="研发部 · 示例数据" className="layer-dialog" data-arc-density={mode}>
              <div className="dialog-totals">
                {results.map(([name,value])=><div key={name}><span>{name}</span><strong>{value}</strong></div>)}
              </div>
              <p>遮罩让背景退后，键盘焦点留在对话框内。按 Esc 可返回原位置。</p>
              <DialogClose asChild><Button>返回预览</Button></DialogClose>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </section>
  </>
}
