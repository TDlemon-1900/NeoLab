import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ActivityHeatmap } from '@/components/arc/activity-heatmap/activity-heatmap'
import { Alert } from '@/components/arc/alert/alert'
import { Badge } from '@/components/arc/badge/badge'
import { BarChart } from '@/components/arc/bar-chart/bar-chart'
import { Button } from '@/components/arc/button/button'
import { Checkbox } from '@/components/arc/checkbox/checkbox'
import { DateRangePicker } from '@/components/arc/date-range-picker/date-range-picker'
import { DonutChart } from '@/components/arc/donut-chart/donut-chart'
import { Drawer, DrawerContent } from '@/components/arc/drawer/drawer'
import { EmptyState } from '@/components/arc/empty-state/empty-state'
import { FilterToolbar, type FilterChip } from '@/components/arc/filter-toolbar/filter-toolbar'
import { LineChart } from '@/components/arc/line-chart/line-chart'
import { MetricCard } from '@/components/arc/metric-card/metric-card'
import { Pagination } from '@/components/arc/pagination/pagination'
import { SearchField } from '@/components/arc/search-field/search-field'
import SegmentedControl from '@/components/arc/segmented-control/segmented-control'
import { Skeleton } from '@/components/arc/skeleton/skeleton'
import { SortableDataTable, type DataColumn, type SortState } from '@/components/arc/sortable-data-table/sortable-data-table'
import { ArrowDown, Check, SearchX } from 'lucide-react'
import { agents, dateOf, indexOfDay, iso, lastDay, metrics, records, shortDate, statuses, totals, units, windowSeries, type Run } from './data-model'
import QuotaGrid from './quota-grid'
import './data-showcase.css'

const presets=[7,14,30,90].map(length=>({label:'近 '+length+' 天',range:()=>({start:dateOf(lastDay-length+1),end:dateOf(lastDay)})}))
const scope=['全部 Agent',...agents].map(label=>({label,value:label}))
const compare=[{label:'环比',value:'previous'},{label:'同比',value:'year'}]
const styles=[{label:'折线图',value:'line'},{label:'柱状图',value:'bar'}]
const views=[{label:'正常',value:'ready'},{label:'加载中',value:'loading'},{label:'加载失败',value:'error'}]
const colors=['var(--accent)','var(--warning)','var(--text-secondary)','var(--danger)']
const fields=[{id:'status',label:'业务结果',options:statuses},{id:'knowledge',label:'知识检索',options:['命中','未命中']}]
const format=(n:number)=>n.toLocaleString('zh-CN')
const perPage=6
const collator=new Intl.Collator('en',{numeric:true,sensitivity:'base'})
const initialSort:SortState={key:'at',direction:'desc'}

function Details({rows,status,choose}:{rows:Run[],status:string,choose:(s:string)=>void}){
  const [query,setQuery]=useState('')
  const [hit,setHit]=useState('')
  const [view,setView]=useState('ready')
  const [page,setPage]=useState(1)
  const [sort,setSort]=useState(initialSort)
  const [hidden,setHidden]=useState<string[]>([])
  const [showCols,setShowCols]=useState(false)
  const [selected,setSelected]=useState<string[]>([])
  const [detail,setDetail]=useState<Run|null>(null)
  const [feedback,setFeedback]=useState('')
  const anchor=useRef<HTMLButtonElement>(null)
  const search=useRef<HTMLInputElement>(null)
  const visible=rows.filter(r=>(!status||r.status===status)&&(!hit||r.knowledge===hit)&&(r.id+' '+r.agent+' '+r.at).toLowerCase().includes(query.trim().toLowerCase()))
  const field=sort.key as keyof Run
  visible.sort((a,b)=>collator.compare(String(a[field]),String(b[field]))*(sort.direction==='asc'?1:-1))
  const count=Math.ceil(visible.length/perPage)
  const pageRows=visible.slice((page-1)*perPage,page*perPage)
  const filters:FilterChip[]=[]
  if(status)filters.push({id:'status',label:'业务结果',value:status})
  if(hit)filters.push({id:'knowledge',label:'知识检索',value:hit})
  function resetPage(){
    setPage(1)
    setSelected([])
    setFeedback('')
  }
  useEffect(resetPage,[status])
  function clear(){
    setHit('')
    choose('')
    setQuery('')
    resetPage()
    search.current?.focus({preventScroll:true})
  }
  function filter(id:string,value=''){
    if(id==='status')choose(value)
    else setHit(value)
    resetPage()
  }
  const columns:DataColumn<Run>[]=[
    {key:'id',label:'任务编号',render:(_,r)=><button className="data-link" aria-haspopup="dialog" type="button" onClick={e=>{anchor.current=e.currentTarget;setDetail(r)}}>{r.id}</button>},
    {key:'agent',label:'Agent'},
    {key:'at',label:'运行时间',render:(_,r)=>r.at.slice(5)},
    {key:'status',label:'业务结果',render:(_,r)=><Badge dot tone={r.status==='已采纳'?'success':r.status==='运行失败'?'danger':r.status==='待复核'?'warning':'neutral'}>{r.status}</Badge>},
    {key:'knowledge',label:'知识检索'},
    {key:'tokens',label:'Token',numeric:true,render:(_,r)=>format(r.tokens)}
  ]
  const shown=columns.filter(c=>!hidden.includes(c.key))
  function download(){
    const chosen=visible.filter(r=>selected.includes(r.id))
    const csv=[shown.map(c=>c.label),...chosen.map(r=>shown.map(c=>r[c.key as keyof Run]))].map(line=>line.join(',')).join('\r\n')
    const url=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}))
    const link=document.createElement('a')
    link.href=url
    link.download='NeoLab-运行明细.csv'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(url),1000)
    setFeedback('已生成 '+chosen.length+' 条记录的 CSV')
  }
  return <article id="data-details">
    <header className="data-row">
      <h3>运行明细 <span className="data-muted" role="status">共 {format(visible.length)} 条</span></h3>
      <SegmentedControl options={views} label="明细加载情境" value={view} onValueChange={setView}/>
    </header>
    <div className="data-row data-tools">
      <div className="data-search">
        <SearchField label="搜索运行明细" placeholder="任务编号、Agent 或日期" value={query} ref={search} onValueChange={v=>{setQuery(v);resetPage()}}/>
      </div>
      <div className="data-filters">
        <FilterToolbar label="明细条件" filters={filters} onRemove={filter} onClearAll={()=>{setHit('');choose('');resetPage()}}
          addFilter={{label:'添加筛选',fields,onAdd:chip=>filter(chip.id,chip.value)}}/>
      </div>
      <Button variant="secondary" aria-expanded={showCols} onClick={()=>setShowCols(!showCols)}>显示列</Button>
    </div>
    {showCols&&<div className="data-columns" role="group" aria-label="显示列">
      {columns.slice(1).map(c=><Checkbox key={c.key} label={c.label} checked={!hidden.includes(c.key)} onCheckedChange={on=>{
        setHidden(on?hidden.filter(k=>k!==c.key):[...hidden,c.key])
        if(!on&&sort.key===c.key){setSort({key:'id',direction:'asc'});setPage(1)}
      }}/>)}
    </div>}
    {view==='loading'?<Skeleton label="正在加载明细" lines={6}/>:view==='error'?<div className="data-notice">
      <Alert title="明细加载失败" tone="danger">模拟连接中断，已保留当前筛选和选择。</Alert>
      <Button variant="secondary" onClick={()=>{setView('ready');search.current?.focus()}}>重试加载</Button>
    </div>:!visible.length?<EmptyState title="没有匹配的记录" description="调整搜索词或清除明细筛选。" icon={<SearchX size={24} strokeWidth={1.75} aria-hidden="true"/>} action={<Button variant="secondary" onClick={clear}>清除筛选</Button>}/>:<>
      <SortableDataTable key={hidden.join(',')} caption="Agent 运行明细" columns={shown} rows={pageRows} rowKey="id"
        selectable selectedKeys={selected} defaultSort={sort} itemName={{one:'条记录',other:'条记录'}}
        onSortChange={s=>{setPage(1);setSort(s)}} onSelectionChange={ids=>{
          setSelected([...selected.filter(id=>!pageRows.some(r=>r.id===id)),...ids])
          setFeedback('')
        }}/>
      <footer className="data-row data-pages">
        <div className="data-group">
          <Button variant="secondary" disabled={!selected.length} onClick={download}>导出已选{selected.length?' ('+selected.length+')':''}</Button>
          {selected.length>0&&<Button variant="ghost" onClick={()=>{setSelected([]);setFeedback('')}}>清空选择</Button>}
          <span className="data-muted" role="status">{feedback}</span>
        </div>
        {count>1&&<Pagination page={page} pageCount={count} onPageChange={setPage} label="运行明细分页"/>}
      </footer>
    </>}
    <Drawer open={detail!==null} onOpenChange={open=>{if(!open)setDetail(null)}}>
      <DrawerContent title="运行详情" description={detail?.id} onCloseAutoFocus={e=>{e.preventDefault();anchor.current?.focus({preventScroll:true})}}>
        {detail&&<dl className="data-detail-list">{columns.slice(1).map(c=><div key={c.key}><dt>{c.label}</dt><dd>{detail[c.key as keyof Run]}</dd></div>)}</dl>}
      </DrawerContent>
    </Drawer>
  </article>
}

export default function DataShowcase({density}:{density:string}){
  const [range,setRange]=useState(presets[1].range)
  const [dateReady,setDateReady]=useState(false)
  useLayoutEffect(()=>setDateReady(true),[])
  const [who,setWho]=useState('全部 Agent')
  const [comparison,setComparison]=useState('previous')
  const [metric,setMetric]=useState(0)
  const [chart,setChart]=useState('line')
  const [status,setStatus]=useState('')
  const agent=who===scope[0].value?'':who
  const start=indexOfDay(range.start),end=indexOfDay(range.end)
  const offset=comparison==='year'?365:end-start+1
  const rows=useMemo(()=>records(start,end,agent),[start,end,agent])
  const current=totals(rows)
  const baseline=totals(records(start-offset,end-offset,agent))
  const year=useMemo(()=>Array.from({length:lastDay+1},(_,d)=>({date:iso(d),count:records(d,d,agent).length})),[agent])
  const trend=windowSeries(start,end,agent,offset,metric)
  const byStatus=statuses.map((s,i)=>({key:s,label:s,value:rows.filter(r=>r.status===s).length,color:colors[i]})).filter(s=>s.value)
  const subtitle=['含 '+rows.filter(r=>r.status==='待复核').length+' 次待复核',current.reviewed+' 次复核 · '+current.accepted+' 次采纳',current.hits+' 次命中','每次平均 '+format(Math.round(current.values[3]!/rows.length))]
  const previous=comparison==='year'?'去年同期':'上一周期'
  const daily=start===end
  const title=metrics[metric]
  const unit=units[metric]
  function changeRange(next:typeof range){
    setRange(next)
    setStatus('')
  }
  return <section id="data" className="chapter" aria-labelledby="data-heading" data-arc-density={density==='comfortable'?density:undefined}>
    <div className="section-head">
      <h2 id="data-heading">数据展示</h2>
      <span className="data-muted">研发部 · 2026 年模拟数据</span>
    </div>
    <div className="data-row data-facets">
      <SegmentedControl label="选择 Agent" value={who} options={scope} onValueChange={v=>{setWho(v);setStatus('')}}/>
      <div className="data-group">
        <div hidden={!dateReady}>
          <DateRangePicker label="统计日期" locale="zh-CN" weekStartsOn={1} value={range} onChange={changeRange}
            presets={presets} minDate={dateOf(0)} maxDate={dateOf(lastDay)} months={1}/>
        </div>
        <SegmentedControl label="对比周期" value={comparison} options={compare} onValueChange={setComparison}/>
      </div>
    </div>
    <div className="data-kpis" role="group" aria-label="切换趋势指标">
      {metrics.map((label,i)=>{
        const value=current.values[i]!
        const base=baseline.values[i]!
        const rate=i===1||i===2
        const delta=Math.round(rate?current.raw[i]!-baseline.raw[i]!:100*(value-base)/base)
        const change=(delta>0?'+':'')+delta+(rate?' pp':'%')
        return <div key={label} className="data-kpi" data-active={metric===i}>
          <MetricCard label={label} value={value} suffix={rate?'%':undefined} context={subtitle[i]} change={change}/>
          <button type="button" className="metric-pick" aria-label={label+'，'+format(value)+units[i]+'，'+previous+' '+format(base)+units[i]}
            aria-pressed={metric===i} onClick={()=>setMetric(i)}>{metric===i&&<Check aria-hidden="true" size={16} strokeWidth={1.75}/>}</button>
        </div>
      })}
    </div>
    <p className="data-muted data-explain">点选指标切换趋势。对比{previous} {shortDate(start-offset)} 至 {shortDate(end-offset)}，pp 表示百分点。</p>
    <div className="data-plots">
      <article className="data-plot" id="data-trend">
        <header className="data-row">
          <h3>{title}{daily?'对比':'趋势'}</h3>
          {!daily&&<SegmentedControl label="图表类型" options={styles} value={chart} onValueChange={setChart}/>}
        </header>
        {chart==='line'&&!daily?<LineChart label={title+'趋势'} data={trend} height={214} categoryLabel="日期" unit={unit}
          series={[{key:'actual',label:'本期',area:true,color:'var(--accent)'},{key:'baseline',label:previous,dashed:true,color:'var(--text-secondary)'}]}/>:
          <BarChart data={daily?[{key:'prev',label:previous,axisLabel:previous,value:trend[0].values.baseline},{key:'now',label:'本期',axisLabel:'本期',value:trend[0].value}]:trend}
            label={title} period={shortDate(start)+(daily?'':' – '+shortDate(end))} categoryLabel="日期" unit={unit} averageLabel="组均值" valueLabel={title} height={159}/>}
      </article>
      <article className="data-plot" id="data-share">
        <header className="data-row"><h3>结果分布</h3><a href="#data-details" className="data-link">{status||'全部'}明细 <ArrowDown size={14} strokeWidth={1.75} aria-hidden="true"/></a></header>
        <DonutChart label="结果分布" groupBelow={0} totalLabel="全部运行" size={172} thickness={21} data={byStatus} unit="次"
          legendAction="select" activeKey={status||null} onActiveChange={id=>setStatus(id||'')}/>
      </article>
    </div>
    <article id="data-heat">
      <header className="data-row"><h3>年度活跃度</h3>
        <span className="data-muted">选择日期，查看当天明细</span>
      </header>
      <ActivityHeatmap days={year} label="每日运行次数" locale="zh-CN" period="2026" unit={{one:'次运行',other:'次运行'}} weekStartsOn={1}
        selectedDate={daily?iso(start):null} onSelectDate={v=>{
          const d=new Date(v+'T12:00:00')
          changeRange({start:d,end:d})
        }}/>
      {daily&&<div className="data-group data-day"><span role="status">{iso(start)} · {rows.length} 次运行</span>
        <Button variant="secondary" onClick={()=>changeRange(presets[1].range())}>返回近 14 天</Button></div>}
    </article>
    <Details key={[start,end,agent].join('|')} rows={rows} status={status} choose={setStatus}/>
    <QuotaGrid/>
  </section>
}
