import { Activity, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowUpRight, BookOpen, Bot, ChevronRight, Files, ListFilter, Search, Workflow } from 'lucide-react'
import { ArcImg, ArcProvider, type ArcImageProps } from '@/components/arc/lib/arc-provider'
import { Badge } from '@/components/arc/badge/badge'
import { DocsSidebar } from '@/components/arc/blocks/docs-sidebar/docs-sidebar'
import { Breadcrumb } from '@/components/arc/breadcrumb/breadcrumb'
import { Button } from '@/components/arc/button/button'
import { CommandPalette } from '@/components/arc/command-palette/command-palette'
import { Dialog, DialogContent, DialogTrigger } from '@/components/arc/dialog/dialog'
import { EmptyState } from '@/components/arc/empty-state/empty-state'
import { FilterMenu, FilterToolbar, type FilterChip } from '@/components/arc/filter-toolbar/filter-toolbar'
import { LiquidTabBar, liquidPanelId, liquidTabId } from '@/components/arc/liquid-tab-bar/liquid-tab-bar'
import { Pagination } from '@/components/arc/pagination/pagination'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/arc/tabs/tabs'
import { TreeView } from '@/components/arc/tree-view/tree-view'
import { fields, groups, matching, resources } from './navigation-model'
import './navigation-showcase.css'

const glyph={size:18,strokeWidth:1.75,'aria-hidden':true} as const
const icons:Record<string,React.ReactNode>={agents:<Bot {...glyph}/>,knowledge:<BookOpen {...glyph}/>,runs:<Workflow {...glyph}/>}
const views=[
  {value:'browse',label:'目录',icon:<Files {...glyph}/>},
  {value:'filter',label:'筛选',icon:<ListFilter {...glyph}/>},
  {value:'docs',label:'文档',icon:<BookOpen {...glyph}/>}
]
const nodes=groups.map(group=>({...group,children:resources.filter(r=>r.group===group.id)}))
const commands=nodes.flatMap(group=>group.children.map(r=>({
  id:r.id,label:r.label,group:group.label,
  keywords:[group.label,r.team,r.status,r.status.slice(-2),...(r.label.match(/.{2}/gu)??[])]
})))
const detailedCommands=commands.map(item=>{
  const r=resources.find(r=>r.id===item.id)!
  return {...item,description:r.team,icon:icons[r.group]}
})
const portraits=import.meta.glob<string>('./people/*.svg',{eager:true,query:'?inline',import:'default'})
function Portrait({src,...props}:ArcImageProps){
  return <ArcImg {...props} src={portraits[src.replace('/media/','./')]}/>
}

function ResultList({items,open}:{items:typeof resources,open:(id:string)=>void}){
  return <ul className="ia-list">{items.map(item=>
    <li key={item.id}>
      <Button variant="ghost" onClick={()=>open(item.id)}>
        {icons[item.group]}{item.label}<ChevronRight {...glyph}/>
      </Button>
      <span className="ia-muted">{item.team} · {item.status}</span>
    </li>)}</ul>
}

export default function NavigationShowcase({density}:{density:string}){
  const [view,setView]=useState('browse')
  const [current,setCurrent]=useState('')
  const [expanded,setExpanded]=useState(['agents'])
  const [treeKey,setTreeKey]=useState(0)
  const [filters,setFilters]=useState<FilterChip[]>([])
  const [page,setPage]=useState(1)
  const [back,setBack]=useState('')
  const [palette,setPalette]=useState(false)
  const [scale,setScale]=useState(16)
  const jump=useRef('')
  const trigger=useRef<HTMLElement|null>(null)
  const entry=resources.find(r=>r.id===current)
  const group=nodes.find(g=>g.id===(entry?.group??current))
  const results=matching(filters)
  const mode=density==='comfortable'?density:undefined
  const pageSize=4
  const panels=(id:string)=>({role:'tabpanel',id:liquidPanelId('ia',id),'aria-labelledby':liquidTabId('ia',id)})

  useEffect(()=>{
    const typeSize=new ResizeObserver(()=>setScale(parseFloat(getComputedStyle(document.documentElement).fontSize)))
    typeSize.observe(document.getElementById('navigation-heading')!)
    return ()=>typeSize.disconnect()
  },[])

  useEffect(()=>{
    function shortcut(e:KeyboardEvent){
      if(!(e.metaKey||e.ctrlKey)||e.key.toLowerCase()!=='k'||e.defaultPrevented||e.isComposing)return
      const box=document.getElementById('navigation')!.getBoundingClientRect()
      if(box.top>=innerHeight||box.bottom<=0||document.querySelector('[aria-modal="true"]'))return
      e.preventDefault()
      trigger.current=document.activeElement as HTMLElement
      setPalette(true)
    }
    window.addEventListener('keydown',shortcut)
    return ()=>window.removeEventListener('keydown',shortcut)
  },[])

  function locate(id:string){
    setCurrent(id)
    setView('browse')
    const parent=resources.find(r=>r.id===id)?.group??id
    if(parent&&!expanded.includes(parent))setExpanded([...expanded,parent])
    setTreeKey(k=>k+1)
    requestAnimationFrame(()=>document.getElementById('ia-heading')?.focus())
  }

  function changeFilters(next:FilterChip[]){
    setBack('')
    setFilters(next)
    setPage(1)
    if(!next.length)document.querySelector<HTMLButtonElement>('#ia-conditions button')?.focus({preventScroll:true})
  }

  return <section className="chapter" id="navigation" aria-labelledby="navigation-heading" data-arc-density={mode}>
    <div className="section-head">
      <h2 id="navigation-heading">信息架构与导航</h2>
      <Dialog open={palette} onOpenChange={setPalette}>
        <DialogTrigger asChild><Button id="ia-quick" variant="secondary" aria-keyshortcuts="Meta+k Control+k" onClick={()=>{trigger.current=null}}>
          <Search {...glyph}/>快速跳转<kbd aria-hidden="true" className="ia-shortcut">⌘ K</kbd>
        </Button></DialogTrigger>
        <DialogContent title="快速跳转" description={scale>20?undefined:'按名称、团队或状态查找研发资源'} data-arc-density={mode}
          onCloseAutoFocus={e=>{
            e.preventDefault()
            if(jump.current){
              setBack('')
              locate(jump.current)
              jump.current=''
            }else (trigger.current&&trigger.current!==document.body?trigger.current:document.getElementById('ia-quick'))?.focus({preventScroll:true})
          }}>
          <CommandPalette items={scale>20?commands:detailedCommands} label="查找研发资源" placeholder="搜索资源" autoFocus
            onSelect={item=>{jump.current=item.id;setPalette(false)}}/>
        </DialogContent>
      </Dialog>
    </div>
    <div className="ia-toolbar">
      <LiquidTabBar key={scale} id="ia" tabs={views} label="导航方式" labels={scale>20?'active':'always'} value={view} onValueChange={setView}/>
      <span className="ia-muted">{view==='browse'?'展开目录，沿路径返回上级。':view==='filter'?'组合类型与团队，缩小查找范围。':'Arc Pro 原版 · 搜索文档，切换版本或定位段落。'}</span>
    </div>
    <Activity mode={view==='browse'?'visible':'hidden'}>
      <div {...panels('browse')} className="ia-browse">
        <TreeView key={treeKey} nodes={nodes} aria-label="研发部目录" expandedIds={expanded} onExpandedChange={setExpanded}
          onSelect={n=>{setCurrent(n.id);setBack('')}}/>
        <article className="ia-content" aria-labelledby="ia-heading">
          {back&&<Button variant="ghost" size="sm" onClick={()=>{
            setView('filter')
            requestAnimationFrame(()=>document.getElementById('ia-hit-'+back)?.focus())
            setBack('')
          }}><ArrowLeft {...glyph}/>返回筛选结果</Button>}
          {group&&<Breadcrumb ariaLabel="当前位置" items={[
            {label:'研发部',onClick:()=>locate('')},
            {label:group.label,onClick:()=>locate(group.id)},
            ...(entry?[{label:entry.label}]:[])
          ]}/>}
          <div className="ia-row">
            <h3 id="ia-heading" tabIndex={-1} aria-live="polite">{entry?.label??group?.label??'研发部'}</h3>
            {entry?<Badge dot>{entry.status}</Badge>:<span className="ia-muted">{group?group.children.length:resources.length} 项资源</span>}
          </div>
          {entry?<Tabs key={entry.id} defaultValue="intro">
            <TabsList aria-label="资源详情">
              <TabsTrigger value="intro">概览</TabsTrigger>
              <TabsTrigger value="related">关联资源</TabsTrigger>
            </TabsList>
            <TabsContent value="intro">
              <div className="ia-detail">
                <span className="ia-muted">{entry.team} · {group?.label}</span>
                <p>{entry.text}</p>
                <p className="ia-muted">{entry.note}</p>
              </div>
            </TabsContent>
            <TabsContent value="related">
              <ResultList items={resources.filter(r=>entry.links.includes(r.id))} open={locate}/>
            </TabsContent>
          </Tabs>:group?<ResultList items={group.children} open={locate}/>:<ul className="ia-list">
            {nodes.map(n=><li key={n.id}>
              <Button variant="ghost" onClick={()=>locate(n.id)}>{icons[n.id]}{n.label}<ChevronRight {...glyph}/></Button>
              <span className="ia-muted">{n.hint} · {n.children.length} 项</span>
            </li>)}
          </ul>}
        </article>
      </div>
    </Activity>
    <Activity mode={view==='filter'?'visible':'hidden'}>
      <div {...panels('filter')} className="ia-content">
        <div className="ia-row" id="ia-conditions">
          <h3 aria-live="polite">{results.length} 项资源</h3>
          <FilterMenu key={scale} label="添加条件" fields={fields} active={filters}
            onSelect={chip=>changeFilters([...filters.filter(f=>f.id!==chip.id),chip])}/>
        </div>
        {filters.length>0&&<div className="ia-filters">
          <FilterToolbar label="资源条件" filters={filters} onRemove={id=>changeFilters(filters.filter(f=>f.id!==id))}
            onClearAll={()=>changeFilters([])}/>
        </div>}
        {results.length?<>
          <ul className="ia-list">
            {results.slice((page-1)*pageSize,page*pageSize).map(r=><li key={r.id}>
              <Button variant="ghost" id={'ia-hit-'+r.id} onClick={()=>{setBack(r.id);locate(r.id)}}>
                {icons[r.group]}{r.label}<ArrowUpRight {...glyph}/>
              </Button>
              <span className="ia-muted">{groups.find(g=>g.id===r.group)!.label} · {r.team}</span>
            </li>)}
          </ul>
          {results.length>pageSize&&<Pagination label="资源分页" page={page} pageCount={Math.ceil(results.length/pageSize)} onPageChange={n=>{setBack('');setPage(n)}}/>}
        </>:<EmptyState title="没有匹配的资源" description="移除一个条件，或查看全部研发资源。" action={<Button variant="secondary" onClick={()=>changeFilters([])}>清空筛选</Button>}/>}
      </div>
    </Activity>
    <Activity mode={view==='docs'?'visible':'hidden'}>
      <div {...panels('docs')} lang="en">
        <ArcProvider image={Portrait}><DocsSidebar/></ArcProvider>
      </div>
    </Activity>
  </section>
}
