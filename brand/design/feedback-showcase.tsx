import { useCallback, useEffect, useRef, useState } from 'react'
import { Archive, BookOpen, CircleAlert, CircleCheck, FileText, FolderOpen, Info, LockKeyhole, RefreshCw, RotateCcw, SearchX, TriangleAlert, WifiOff } from 'lucide-react'
import { ActionButton } from '@/components/arc/action-button/action-button'
import { Alert } from '@/components/arc/alert/alert'
import { Badge } from '@/components/arc/badge/badge'
import { Button } from '@/components/arc/button/button'
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/arc/dialog/dialog'
import { EmptyState } from '@/components/arc/empty-state/empty-state'
import { Input } from '@/components/arc/input/input'
import { NotificationCenter, type NotificationItem } from '@/components/arc/notification-center/notification-center'
import { Progress } from '@/components/arc/progress/progress'
import SegmentedControl from '@/components/arc/segmented-control/segmented-control'
import { Skeleton } from '@/components/arc/skeleton/skeleton'
import { ToastStack, ToastStackProvider, useToastStack } from '@/components/arc/toast-stack/toast-stack'
import { UndoToast } from '@/components/arc/undo-toast/undo-toast'
import FeedbackOpinions from './feedback-opinions'
import './feedback-showcase.css'

const steps={
  ready:['等待开始','将 12 份接口文档同步到研发知识库。','info','开始同步'],
  running:['正在同步','切换到其他示例，任务会继续运行。','info','暂停'],
  paused:['已暂停','进度已保留，可以继续或取消。','warning','继续同步'],
  failed:['网络连接中断','已同步的文档会保留。重试时从中断处继续。','danger','重试同步'],
  cancelled:['同步已取消','本次模拟已结束，重新开始会从零计数。','warning','重新同步'],
  done:['同步完成','12 份文档已就绪，尚未经过知识复核。','success','再次同步']
} as const

type Message={type:'info'|'success'|'warning'|'error',title:string,description:string}
function SyncExample({notify}:{notify:(msg:Message)=>void}){
  const [state,setState]=useState<keyof typeof steps>('ready')
  const [count,setCount]=useState(0)
  const primary=useRef<HTMLButtonElement>(null)
  const [title,description,tone,action]=steps[state]
  const active=state==='paused'||state==='running'||state==='failed'
  useEffect(()=>{
    if(state!=='running')return
    const timer=window.setTimeout(()=>{
      setCount(count+1)
      if(count===11){
        setState('done')
        notify({type:'success',title:'同步完成',description:'12 份文档等待复核。'})
      }
    },550)
    return ()=>window.clearTimeout(timer)
  },[state,count,notify])
  return <article className="fb-panel" id="fb-sync" data-state={state}>
    <header className="fb-row"><h3>任务进度</h3><span className="fb-muted neo-number">{count} / 12 份</span></header>
    <Progress label="知识库同步" value={count} max={12} showValue/>
    <Alert tone={tone} title={title}>{description}</Alert>
    <div className="fb-actions">
      <Button ref={primary} onClick={()=>{
        if(!active)setCount(0)
        setState(state==='running'?'paused':'running')
      }}>{action}</Button>
      {state==='running'&&<Button variant="secondary" onClick={()=>{
        primary.current?.focus({preventScroll:true})
        setState('failed')
      }}><WifiOff {...icon}/>模拟断网</Button>}
      {active&&<Button variant="ghost" onClick={()=>{
        primary.current?.focus({preventScroll:true})
        setState('cancelled')
        setCount(0)
      }}>取消同步</Button>}
    </div>
  </article>
}

const icon={size:16,strokeWidth:1.75,'aria-hidden':true} as const
const notices=[
  {type:'info',label:'信息',icon:Info,title:'收到复核请求',description:'代码评审有 3 条新建议等待确认。'},
  {type:'success',label:'成功',icon:CircleCheck,title:'报告已生成',description:'本周运行报告已可查看。'},
  {type:'warning',label:'警告',icon:TriangleAlert,title:'授权即将到期',description:'用例生成的授权将在 3 天后到期。'},
  {type:'error',label:'错误',icon:CircleAlert,title:'版本检查失败',description:'当前版本保持不变，请检查连接后重试。'}
] as const

function FeedbackGrid(){
  const [items,setItems]=useState<NotificationItem[]>([{id:'0',title:'日报已生成',description:'昨日的研发运行摘要已就绪。',time:'昨日',tone:'success'}])
  const serial=useRef(0)
  const {toast,count,dismiss}=useToastStack()
  const notify=useCallback(({type,title,description}:Message)=>{
    const id=String(++serial.current)
    setItems(prev=>[{id,title,description,time:'刚刚',tone:type==='error'?'warning':type},...prev])
    toast({type,title,description})
  },[toast])
  return <div className="fb-grid">
    <SyncExample notify={notify}/>
    <article className="fb-panel" id="fb-notices">
      <header className="fb-row"><h3>即时通知</h3>
        <NotificationCenter key={serial.current} label="通知中心" notifications={items}
          onReadChange={(item,read)=>setItems(prev=>prev.map(row=>row.id===item.id?{...row,read}:row))}
          onDismiss={item=>setItems(prev=>prev.filter(row=>row.id!==item.id))}/>
      </header>
      <div className="fb-notice-buttons">
        {notices.map(({type,label,icon:Glyph,title,description})=>
          <Button key={type} variant="secondary" onClick={()=>notify({type,title,description})}>
            <Glyph {...icon} className={'fb-'+type}/>{label}
          </Button>)}
      </div>
      <div className="fb-row fb-tray">
        <span className="fb-muted" role="status">{items.filter(item=>!item.read).length} 条未读 · 点铃铛回看</span>
        <Button variant="ghost" size="sm" disabled={!count} onClick={()=>dismiss()}>收起提示</Button>
      </div>
    </article>
    <ContentExample/>
    <ArchiveExample/>
  </div>
}

const scenes=[
  {label:'首次使用',title:'还没有文档',description:'添加一份示例，开始整理研发知识。',action:'添加示例',icon:FolderOpen},
  {label:'无结果',title:'找不到「部署手册」',description:'当前只搜索了接口文档。',action:'清除筛选',icon:SearchX},
  {label:'无权限',title:'此文档仅限项目成员',description:'你仍可查阅团队共享的文档。',action:'查看共享文档',icon:LockKeyhole},
  {label:'加载失败',title:'文档加载失败',description:'连接已中断，原来的筛选条件已保留。',action:'重新加载',icon:WifiOff}
]
const options=scenes.map(({label},i)=>({label,value:String(i)}))
function ContentExample(){
  const [scene,setScene]=useState('0')
  const [state,setState]=useState('empty')
  const current=scenes[Number(scene)]
  const control=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    if(state!=='loading')return
    const timer=window.setTimeout(()=>setState('ready'),1600)
    return ()=>window.clearTimeout(timer)
  },[state])
  return <article className="fb-panel" id="fb-content" data-state={state}>
    <header className="fb-row"><h3>加载与空状态</h3>
      <Button variant="ghost" size="sm" ref={control} onClick={()=>setState(state==='empty'?'loading':'empty')}>
        <RefreshCw {...icon}/>{state==='loading'?'取消加载':state==='empty'?'体验加载':'重现情境'}</Button></header>
    <SegmentedControl label="内容情境" options={options} value={scene} onValueChange={v=>{setScene(v);setState('empty')}}/>
    <div className="fb-content-view">
      {state==='empty'?<EmptyState title={current.title} description={current.description} icon={<current.icon {...icon} size={22}/>}
        action={<Button variant="secondary" onClick={()=>{
          control.current?.focus({preventScroll:true})
          setState('loading')
        }}>{current.action}</Button>}/>:
        <Skeleton label="正在读取文档" loading={state==='loading'} lines={4}>
          <div className="fb-result" role="status">
            <BookOpen {...icon} size={24}/><strong>接口调用指南</strong>
            <span className="fb-muted">研发部 · 共享文档</span>
            <Badge tone="success" dot>{['示例已添加','筛选已清除','正在查看共享文档','重新加载成功'][Number(scene)]}</Badge>
          </div>
        </Skeleton>}
    </div>
  </article>
}

const reports=['代码评审周报','知识命中分析','回归用例摘要']
function ArchiveExample(){
  const [items,setItems]=useState(reports)
  const [revision,setRevision]=useState(0)
  const [notice,setNotice]=useState('归档后可在提示中撤销。')
  return <article className="fb-panel" id="fb-archive">
    <header className="fb-row"><h3>归档与撤销</h3>
      <Button variant="ghost" size="sm" disabled={items.length===reports.length} onClick={()=>{
        setRevision(v=>v+1)
        setItems(reports)
        setNotice('已恢复全部报告')
      }}>恢复全部</Button></header>
    <span role="status" className="fb-muted">{notice}</span>
    <UndoToast key={revision} label="运行报告" items={items} onItemsChange={setItems} getKey={item=>item} duration={6000}
      actions={{archive:{label:'归档',done:'已归档',icon:<Archive {...icon}/>}}} noun={['报告','份报告']}
      toastPlacement="viewport" className="fb-reports" onRemove={()=>setNotice('点 Undo 撤销，倒计时结束后可恢复全部。')}
      onUndo={()=>{
        document.querySelector<HTMLButtonElement>('#fb-archive button[aria-keyshortcuts]:focus')?.blur()
        setNotice('已撤销，报告回到原位。')
      }} onCommit={()=>setNotice('归档完成，可恢复全部报告。')}
      empty={<span className="fb-muted">所有报告已归档</span>}
      renderItem={(item,{remove})=><div className="fb-report">
        <FileText {...icon}/><span>{item}</span>
        <Button size="sm" variant="secondary" aria-label={'归档'+item} onClick={()=>remove('archive')}>归档</Button>
      </div>}/>
  </article>
}

function RuleExample(){
  const [name,setName]=useState('')
  const [saved,setSaved]=useState('')
  const [error,setError]=useState('')
  const [pending,setPending]=useState(false)
  const field=useRef<HTMLInputElement>(null)
  return <article className="fb-panel fb-rule" id="fb-rule">
    <header><h3>字段校验</h3><p className="fb-muted" role="status">{saved?'已保存「'+saved+'」':'先留空保存，再修正名称。'}</p></header>
    <div className="fb-field">
      <Input ref={field} label="提醒规则名称" placeholder="例如，每周知识复核" error={error} value={name} readOnly={pending}
        onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing)e.currentTarget.closest('article')?.querySelector('button')?.click()}}
        onChange={e=>{setName(e.target.value);setError('')}}/>
    </div>
    <ActionButton label="保存规则" pendingLabel="保存中" successLabel="已保存" resetAfterMs={1400} onAction={async()=>{
      const value=name.trim()
      if(value.length<2||value.length>20){
        field.current?.focus()
        throw Error('请输入 2 至 20 个字符')
      }
      setPending(true)
      await new Promise(resolve=>setTimeout(resolve,750))
      setSaved(value)
      setPending(false)
    }} onActionError={reason=>setError((reason as Error).message)}/>
  </article>
}

export default function FeedbackShowcase({density}:{density:string}){
  const [revision,setRevision]=useState(0)
  const mode=density==='comfortable'?density:undefined
  return <ToastStackProvider key={revision}>
    <section id="feedback" className="chapter" aria-labelledby="feedback-heading" data-arc-density={mode}>
      <div className="section-head">
        <h2 id="feedback-heading">用户反馈</h2>
        <div className="fb-actions">
          <span className="fb-muted">本地模拟 · 刷新后清空</span>
          <Dialog>
            <DialogTrigger asChild><Button id="fb-reset" variant="secondary"><RotateCcw {...icon}/>重置反馈</Button></DialogTrigger>
            <DialogContent className="reset-dialog" data-arc-density={mode} title="重置用户反馈？" description="停止模拟任务，清空本节的输入和意见，恢复示例通知与报告。"
              onCloseAutoFocus={e=>{e.preventDefault();document.getElementById('fb-reset')?.focus({preventScroll:true})}}>
              <div className="review-actions">
                <DialogClose asChild><Button variant="secondary">取消</Button></DialogClose>
                <DialogClose asChild><Button onClick={()=>setRevision(v=>v+1)}>确认重置</Button></DialogClose>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      <FeedbackGrid/>
      <RuleExample/>
      <FeedbackOpinions/>
    </section>
    <ToastStack label="即时提示" className="fb-toasts"/>
  </ToastStackProvider>
}
