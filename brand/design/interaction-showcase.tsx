import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { BookOpen, Check, ClipboardCheck, FileCode2, RefreshCw, RotateCcw, Save, SearchX } from 'lucide-react'
import { Button } from '@/components/arc/button/button'
import { Badge } from '@/components/arc/badge/badge'
import { FormField } from '@/components/arc/form-field/form-field'
import { Select } from '@/components/arc/select/select'
import { Checkbox } from '@/components/arc/checkbox/checkbox'
import { Switch } from '@/components/arc/switch/switch'
import { RadioGroup } from '@/components/arc/radio-group/radio-group'
import { SearchField } from '@/components/arc/search-field/search-field'
import { Skeleton } from '@/components/arc/skeleton/skeleton'
import { EmptyState } from '@/components/arc/empty-state/empty-state'
import { Alert } from '@/components/arc/alert/alert'
import { Dialog, DialogContent, DialogTrigger, DialogClose } from '@/components/arc/dialog/dialog'
import { Drawer, DrawerContent, DrawerClose } from '@/components/arc/drawer/drawer'
import SegmentedControl from '@/components/arc/segmented-control/segmented-control'
import './interaction-showcase.css'

const modes = [{value:'normal',label:'正常'},{value:'once',label:'失败一次'},{value:'disabled',label:'禁用'}]
const states = {
  default: ['默认','直接操作按钮，或点选下方状态。'],
  hover: ['悬停','按住查看按下状态，移开后松手可取消。'],
  pressed: ['按下','松开提交，移出按钮可取消。'],
  focus: ['聚焦','按空格或回车保存草稿。'],
  disabled: ['禁用','当前为只读模式，选「正常」即可恢复。'],
  loading: ['加载中','正在保存，重复点击不会再次提交。'],
  success: ['成功','草稿已保存。可再次体验。'],
  error: ['失败','连接中断，草稿已保留。重试即可恢复。']
}
const ranges = [{value:'review',label:'待复核'},{value:'failed',label:'运行失败'},{value:'all',label:'所有运行'}]
const loadModes = [{value:'ready',label:'正常'},{value:'error',label:'加载失败'},{value:'denied',label:'无权限'}]
const decisions = [{value:'已采纳',label:'采纳'},{value:'未采纳',label:'不采纳'}]
const runs = [
  {name:'生成回归用例', icon:ClipboardCheck, source:'回归测试清单 · 第 5 版', summary:'生成 12 条用例，覆盖登录、权限变更和会话过期。', time:'13:02', result:'待复核'},
  {name:'核对接口文档', icon:BookOpen, source:'接口开发规范 · 第 8 版', summary:'核对了字段类型和错误码，维护者已采纳 3 项修改。', time:'10:45', result:'已采纳 3 项'},
  {name:'评审提交记录', icon:FileCode2, source:'代码评审规范 · 第 8 版', summary:'提交记录符合规范，建议的调整缺少适用依据。', time:'09:18', result:'未采纳'}
]
type Review = {result:string, note:string}
export type ReviewLink = {result:string, openReview:(button:HTMLButtonElement)=>void}
type Props = {density:string, children:(link:ReviewLink)=>ReactNode}

function SaveLab() {
  const [mode, setMode] = useState('normal')
  const [action, setAction] = useState<'idle'|'loading'|'error'|'success'>('idle')
  const [pointer, setPointer] = useState<'default'|'hover'|'pressed'|'focus'>('default')
  const [preview,setPreview] = useState<'hover'|'pressed'|null>(null)
  const save = useRef<HTMLButtonElement>(null)
  const state = mode==='disabled' ? 'disabled' : action==='idle' ? preview??pointer : action
  function show(key:string) {
    setMode(key==='disabled'?'disabled':'normal')
    setPreview(key==='hover'||key==='pressed'?key:null)
    setPointer(key==='focus'?'focus':'default')
    setAction(key==='loading'||key==='success'||key==='error'?key:'idle')
    if(key==='focus')requestAnimationFrame(()=>save.current?.focus({preventScroll:true}))
  }
  useEffect(()=>{
    if (action!=='loading') return
    const timer = window.setTimeout(()=>{
      setAction(mode==='once'?'error':'success')
      setMode('normal')
    },1100)
    return ()=>clearTimeout(timer)
  },[action,mode])
  return <article id="save-lab" className="control-example" data-button-state={state}>
    <header className="control-head">
      <h3>操作按钮</h3>
      <SegmentedControl label="保存情境" options={modes} value={mode} onValueChange={value=>{
        setAction('idle')
        setPreview(null)
        setPointer('default')
        setMode(value)
      }}/>
    </header>
    <div className="save-stage">
      <div className="save-actions" data-preview={preview}>
        <Button id="try-save" ref={save} size="lg" disabled={mode==='disabled'} loading={action==='loading'}
          aria-label={action==='loading'?'保存中':action==='error'?'重试保存':'保存草稿'}
          onPointerEnter={e=>{if(e.pointerType==='mouse'){setPreview(null);setPointer('hover')}}}
          onPointerDown={e=>{if(e.button===0){setPreview(null);setPointer('pressed')}}}
          onPointerLeave={()=>setPointer('default')}
          onPointerCancel={()=>setPointer('default')}
          onPointerUp={e=>setPointer(e.pointerType==='mouse'?'hover':'default')}
          onFocus={e=>{setPreview(null);if(e.currentTarget.matches(':focus-visible'))setPointer('focus')}}
          onBlur={()=>setPointer('default')}
          onKeyDown={e=>{if(e.key===' '||e.key==='Enter')setPointer('pressed')}}
          onKeyUp={()=>setPointer('focus')}
          onClick={()=>setAction('loading')}>
          {action==='error'?<RotateCcw size={18} strokeWidth={1.75} aria-hidden="true"/>:action==='success'?<Check size={18} strokeWidth={1.75} aria-hidden="true"/>:<Save size={18} strokeWidth={1.75} aria-hidden="true"/>}
          {action==='error'?'重试保存':'保存草稿'}
        </Button>
      </div>
      <div className="save-message">
        <span role="status">{preview?'预览'+states[preview][0]+'状态，操作按钮可继续。':mode==='once' && action==='idle' && pointer!=='pressed'?'下一次保存将失败，随后可以重试。':states[state][1]}</span>
        {action==='loading'&&<button id="cancel-save" onClick={()=>{
          setAction('idle')
          save.current?.focus({preventScroll:true})
        }}>取消保存</button>}
      </div>
    </div>
    <div className="state-meter" role="group" aria-label="点选按钮状态">
      {Object.entries(states).map(([key,[name]])=><button key={key} type="button" aria-label={'预览'+name} aria-current={state===key?'true':undefined} onClick={()=>show(key)}>{name}</button>)}
    </div>
  </article>
}

function Subscription() {
  const [name,setName]=useState('')
  const [checked,setChecked]=useState(false)
  const [enabled,setEnabled]=useState(true)
  const [range,setRange]=useState('review')
  const [summary,setSummary]=useState(false)
  const [saved,setSaved]=useState('')
  const field=useRef<HTMLInputElement>(null)
  const trimmed=name.trim()
  const error=!trimmed?'请输入订阅名称。':trimmed.length<2?'名称至少需要 2 个字符。':undefined
  return <form id="subscribe-form" className="control-example" noValidate onSubmit={event=>{
    event.preventDefault()
    setChecked(true)
    if(error){field.current?.focus();return}
    const details=enabled?ranges.find(r=>r.value===range)!.label+(summary?'，附带摘要':''):'通知已关闭'
    setSaved('已应用「'+trimmed+'」· '+details)
  }}>
    <header className="control-head">
      <h3>订阅设置</h3>
      <Switch id="notify-switch" label="接收通知" checked={enabled} onCheckedChange={v=>{setEnabled(v);setSaved('')}}/>
    </header>
    <FormField id="subscription-name" label="订阅名称" error={checked?error:undefined} hint="输入 2 到 24 个字符" maxLength={24}>
      <input ref={field} required autoComplete="off" maxLength={24} placeholder="例如，每周回归测试" value={name} onChange={e=>{setName(e.target.value);setSaved('')}} onBlur={()=>setChecked(true)}/>
    </FormField>
    <Select id="notify-range" label="通知范围" options={ranges} value={range} onValueChange={v=>{setRange(v);setSaved('')}} disabled={!enabled}/>
    <Checkbox id="include-summary" label="附上运行摘要" checked={summary} onCheckedChange={v=>{setSummary(v===true);setSaved('')}} disabled={!enabled}/>
    <div className="apply-setting">
      <Button type="submit" id="apply-subscription" variant="secondary">应用设置</Button>
      <span role="status">{saved || (!enabled?'通知已关闭，保留原选择。':'')}</span>
    </div>
  </form>
}

function ReviewList({review,open}:{review:Review,open:(i:number,trigger:HTMLButtonElement)=>void}) {
  const [query,setQuery]=useState('')
  const [pending,setPending]=useState(false)
  const [mode,setMode]=useState('ready')
  const [loading,setLoading]=useState(false)
  const search=useRef<HTMLInputElement>(null)
  const rows=runs.map((r,i)=>({...r,i,result:i===0?review.result:r.result}))
    .filter(row=>(!pending||row.result==='待复核')&&row.name.includes(query.trim()))
  useEffect(()=>{
    if(!loading)return
    const timer=window.setTimeout(()=>setLoading(false),850)
    return ()=>clearTimeout(timer)
  },[loading,mode])
  function reload(next:string) {
    setMode(next)
    setLoading(next!=='denied')
  }
  function restore(){
    document.getElementById('refresh-runs')?.focus({preventScroll:true})
    reload('ready')
  }
  return <article id="review-list" className="control-example">
    <header className="control-head">
      <h3>运行结果</h3>
      <SegmentedControl label="列表情境" options={loadModes} value={mode} onValueChange={reload}/>
    </header>
    <div className="review-tools">
      <div className="review-search">
        <SearchField ref={search} label="搜索任务" placeholder="搜索任务名称" value={query} onValueChange={setQuery} disabled={mode==='denied'}/>
      </div>
      <Checkbox id="pending-runs" label="仅待复核" checked={pending} onCheckedChange={value=>setPending(value===true)} disabled={mode==='denied'}/>
      <Button id="refresh-runs" variant="secondary" loading={loading} aria-label="刷新列表" onClick={()=>reload('ready')}>
        <RefreshCw size={16} strokeWidth={1.75} aria-hidden="true"/>刷新
      </Button>
    </div>
    <div className="review-body" aria-busy={loading}>
      {loading?<Skeleton label="正在加载运行记录" lines={4}/>:
      mode==='denied'?<div className="review-recover">
        <Alert tone="warning" title="无查看权限">当前模拟受限账号，任务详情已隐藏。</Alert>
        <Button variant="secondary" onClick={restore}>恢复查看</Button>
      </div>:mode==='error'?<div className="review-recover">
        <Alert tone="danger" title="运行记录加载失败">连接中断。已保留搜索词和筛选条件。</Alert>
        <Button variant="secondary" onClick={restore}>重新加载</Button>
      </div>:!rows.length?<EmptyState title={pending&&!query.trim()?'没有待复核任务':'没有匹配的任务'} description="清空筛选即可查看全部记录。" icon={<SearchX size={24} aria-hidden="true" strokeWidth={1.75}/>}
        action={<Button variant="secondary" onClick={()=>{setQuery('');setPending(false);search.current?.focus()}}>清空筛选</Button>}/>:
      <ul className="review-rows">{rows.map(({i,name,icon:Icon,time,result})=><li key={name}>
        <Icon className="run-symbol" size={20} strokeWidth={1.75} aria-hidden="true"/>
        <div className="review-name"><strong>{name}</strong><span>今天 {time} · 运行已完成</span></div>
        <Badge dot tone={result==='待复核'?'warning':result==='未采纳'?'neutral':'success'}>{result}</Badge>
        <Button variant="secondary" id={i===0?'open-review':undefined} onClick={e=>open(i,e.currentTarget)}
          aria-haspopup="dialog" aria-label={(i===0?(result==='待复核'?'复核':'修改结论'):'查看')+' · '+name}>{i===0?(result==='待复核'?'复核':'修改结论'):'查看'}</Button>
      </li>)}</ul>}
    </div>
  </article>
}

function ReviewDrawer({task, review, close, complete, density, anchor}:{
  task:number|null, review:Review, close:()=>void, complete:(next:Review)=>void, density?:string, anchor:HTMLButtonElement|null
}) {
  const [decision,setDecision]=useState('已采纳')
  const [note,setNote]=useState('')
  const [fault,setFault]=useState(false)
  const [phase,setPhase]=useState<'idle'|'busy'|'failed'>('idle')
  const [index,setIndex]=useState(0)
  const busy=phase==='busy'
  useLayoutEffect(()=>{
    if(task===null)return
    setIndex(task)
    setDecision(review.result==='未采纳'?'未采纳':'已采纳')
    setNote(review.note)
    setFault(false)
    setPhase('idle')
  },[task,review])
  useEffect(()=>{
    if(!busy||task===null)return
    const timeout=window.setTimeout(()=>{
      if(fault){setFault(false);setPhase('failed');return}
      complete({result:decision,note:note.trim()})
    },950)
    return ()=>clearTimeout(timeout)
  },[busy,task,fault,decision,note,complete])
  const record=runs[task??index]
  return <Drawer open={task!==null} onOpenChange={value=>{if(!value)close()}}>
    <DrawerContent title={record.name} description={'今天 '+record.time+' · 运行已完成'} className="review-drawer" data-arc-density={density}
      onCloseAutoFocus={e=>{
        e.preventDefault()
        const target=anchor?.isConnected?anchor:document.getElementById(anchor?.id==='workspace-review'?'workspace-filter':'pending-runs')
        target?.focus({preventScroll:true})
      }}>
      <div className="drawer-fields">
        <div className="review-evidence">
          <p>{record.summary}</p>
          <span>依据 · {record.source}</span>
        </div>
        {index===0?<>
          <fieldset disabled={busy}>
            <RadioGroup name="review-outcome" label="复核结论" options={decisions} value={decision} onValueChange={setDecision}/>
            <FormField label="复核说明" id="review-note" maxLength={120} hint="仅供本次演示，不发布为知识。">
              <textarea placeholder="补充判断依据（选填）" value={note} maxLength={120} rows={3} onChange={e=>setNote(e.target.value)}/>
            </FormField>
            <Checkbox id="review-fault" checked={fault} label="模拟一次提交失败" onCheckedChange={v=>setFault(v===true)}/>
          </fieldset>
          {phase==='failed'&&<Alert id="review-error" tone="danger" title="提交失败">已保留结论和说明，请重试。</Alert>}
        </>:<p>业务结果 · {record.result}</p>}
        <div className="review-actions">
          <DrawerClose asChild><Button variant="secondary">{index===0?'取消':'关闭'}</Button></DrawerClose>
          {index===0&&<Button id="submit-review" loading={busy} onClick={()=>setPhase('busy')}>{phase==='failed'?'重试提交':'提交复核'}</Button>}
        </div>
      </div>
    </DrawerContent>
  </Drawer>
}

export default function InteractionShowcase({density,children}:Props) {
  const [reset,setReset]=useState(0)
  const [review,setReview]=useState<Review>({result:'待复核',note:''})
  const [task,setTask]=useState<number|null>(null)
  const [feedback,setFeedback]=useState('')
  const anchor=useRef<HTMLButtonElement|null>(null)
  const mode=density==='comfortable'?'comfortable':undefined
  function open(index:number,button:HTMLButtonElement){
    anchor.current=button
    setTask(index)
    setFeedback('')
  }
  const complete = useCallback((next:Review)=>{
    setReview(next)
    setFeedback('复核已提交 · '+next.result)
    setTask(null)
  },[])
  return <>
    <section id="components" className="chapter" data-arc-density={mode} aria-labelledby="components-heading">
      <div className="section-head">
        <h2 id="components-heading">组件与交互状态</h2>
        <Dialog>
          <DialogTrigger asChild><Button id="reset-examples" variant="secondary">
            <RotateCcw size={16} strokeWidth={1.75} aria-hidden="true"/>重置示例
          </Button></DialogTrigger>
          <DialogContent className="reset-dialog" data-arc-density={mode} title="重置交互示例？" description="清除本页的示例输入、复核结论和筛选，保留主题与密度。">
            <div className="review-actions">
              <DialogClose asChild><Button variant="secondary">取消</Button></DialogClose>
              <DialogClose asChild><Button onClick={()=>{
                setReset(reset+1)
                setReview({result:'待复核',note:''})
                setFeedback('已重置交互示例')
              }}>确认重置</Button></DialogClose>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <div className="control-grid" key={reset}>
        <SaveLab/>
        <Subscription/>
        <ReviewList review={review} open={open}/>
      </div>
      <div className="interaction-notes">
        <span>离线示例 · 操作仅在当前页面生效。</span>
        <span role="status">{feedback}</span>
      </div>
    </section>
    <ReviewDrawer task={task} review={review} anchor={anchor.current} close={()=>setTask(null)} complete={complete} density={mode}/>
    <div key={reset} className="interaction-workspace">
      {children({result:review.result,openReview:button=>open(0,button)})}
    </div>
  </>
}
