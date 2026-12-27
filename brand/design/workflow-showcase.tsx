import { Activity, useRef, useState } from 'react'
import { ArrowRight, Check, FileCheck2, History, RotateCcw, ScanSearch, ShieldCheck, Undo2, X } from 'lucide-react'
import { ArcImg, ArcProvider, type ArcImageProps } from '@/components/arc/lib/arc-provider'
import { Alert } from '@/components/arc/alert/alert'
import { Badge } from '@/components/arc/badge/badge'
import { ReleaseReadiness } from '@/components/arc/blocks/release-readiness/release-readiness'
import { Button } from '@/components/arc/button/button'
import { Dialog, DialogContent } from '@/components/arc/dialog/dialog'
import { DropdownMenu } from '@/components/arc/dropdown-menu/dropdown-menu'
import { Input } from '@/components/arc/input/input'
import { RadioCards } from '@/components/arc/radio-cards/radio-cards'
import SegmentedControl from '@/components/arc/segmented-control/segmented-control'
import { SlideToConfirm } from '@/components/arc/slide-to-confirm/slide-to-confirm'
import { Stepper } from '@/components/arc/stepper/stepper'
import { Switch } from '@/components/arc/switch/switch'
import { Timeline } from '@/components/arc/timeline/timeline'
import { applyFlow, createFlow, type Start, type Team } from './workflow-model'
import './workflow-showcase.css'

const icon={size:16,strokeWidth:1.75,'aria-hidden':true} as const
const modes=[{value:'practice',label:'NeoLab 演练'},{value:'original',label:'Arc Pro 原版'}]
const steps=[
  {id:'grant',label:'授权'},
  {id:'verify',label:'验证'},
  {id:'publish',label:'发布'},
  {id:'rollback',label:'回滚'}
]
const teams=[
  {value:'测试组',label:'测试组',description:'复核回归测试缺陷'},
  {value:'平台组',label:'平台组',description:'处理平台故障报告'}
]
const grades=[
  {value:'P1',label:'P1 · 严重',description:'核心流程中断，无替代路径'},
  {value:'P2',label:'P2 · 一般',description:'部分功能受限，仍有替代路径'}
]
const headings=['授予使用权','验证分级规则','发布已验证的知识','第 3 版已发布','已恢复第 2 版']
const photos=import.meta.glob<string>('./people/*.svg',{eager:true,query:'?inline',import:'default'})
function LocalImage({src,...props}:ArcImageProps){
  return <ArcImg {...props} src={photos[src.replace('/media/','./')]}/>
}

type Prompt='grant'|'revoke'|'publish'|'rollback'|'restart'

function Practice({density}:{density?:string}){
  const [flow,setFlow]=useState(()=>createFlow(0,Date.now()))
  const [team,setTeam]=useState<Team>('测试组')
  const [grade,setGrade]=useState<'P1'|'P2'|null>(null)
  const [start,setStart]=useState<Start>(0)
  const [prompt,setPrompt]=useState<Prompt>('grant')
  const [open,setOpen]=useState(false)
  const [busy,setBusy]=useState(false)
  const [simulate,setSimulate]=useState(false)
  const [error,setError]=useState(false)
  const [reason,setReason]=useState('')
  const focus=useRef<HTMLElement|null>(null)
  const heading=useRef<HTMLHeadingElement>(null)
  const {step,granted,version,events}=flow
  const last=events[0]
  const rollback=prompt==='rollback'
  const confirmation={
    grant:['确认授权',team+'将能使用「缺陷归类」v1.0.0。仅限研发部，不含知识管理、发布或授权权限。'],
    revoke:['确认撤权',flow.team+'将无法再发起新的归类任务。已发布的知识版本保持不变。'],
    publish:['确认发布','「缺陷分级标准」第 2 版 → 第 3 版。仅影响'+flow.team+'后续发起的归类任务，历史结果保持不变。'],
    rollback:['确认回滚','「缺陷分级标准」第 3 版 → 第 2 版。恢复'+flow.team+'的上一个可用版本，保留当前使用授权状态。'],
    restart:[start?'从'+steps[start].label+'开始':'重新开始演练','将清空本节当前操作记录，载入'+['待授权','已授权、待验证','已验证、待发布','第 3 版已发布'][start]+'的示例。其他章节保持不变。']
  }[prompt]

  function ask(next:Prompt,anchor:HTMLElement|null){
    focus.current=anchor
    setPrompt(next)
    setSimulate(false)
    setError(false)
    setReason('')
    setOpen(true)
  }

  async function commit(){
    setBusy(true)
    if(prompt==='restart'){
      const initial=createFlow(start,Date.now())
      setFlow(initial)
      setTeam(initial.team)
    }else{
      await new Promise(resolve=>window.setTimeout(resolve,700))
      const result=applyFlow(flow,prompt==='grant'?{type:prompt,team}
        :prompt==='revoke'?{type:prompt}
        :prompt==='publish'?{type:prompt,fail:simulate}
        :{type:'rollback',reason:reason.trim(),fail:simulate},Date.now())
      setFlow(result)
      if(result.events[0].failed){
        setSimulate(false)
        setError(true)
        setBusy(false)
        return false
      }
    }
    setGrade(null)
    focus.current=heading.current
    setBusy(false)
    setOpen(false)
    return true
  }

  return <div className="wf-practice">
    <div className="wf-row">
      <span className="wf-meta"><ScanSearch {...icon}/><span>缺陷归类 v1.0.0</span><span>本地模拟</span></span>
      <div className="wf-actions" id="wf-tools">
        <DropdownMenu label="选择起点" items={steps.map(({label},index)=>({
          label:'从'+label+'开始',onSelect:()=>{
            setStart(index as Start)
            ask('restart',document.querySelector('#wf-tools button'))
          }
        }))}/>
        <Button variant="ghost" aria-label="重置演练" onClick={e=>{setStart(0);ask('restart',e.currentTarget)}}><RotateCcw {...icon}/>重置</Button>
      </div>
    </div>
    <div className="wf-stage">
      <div className="wf-task">
        <Stepper label="演练进度" steps={steps} current={step} completeLabel="演练完成"/>
        <div className="wf-copy">
          <h3 id="wf-heading" tabIndex={-1} ref={heading}>{headings[step]}</h3>
          {step===0&&<p>为研发部的一个团队开放「缺陷归类」，仅允许发起任务。</p>}
          {step===1&&<p>测试组提交了「缺陷分级标准」第 3 版。按候选规则判断样本，验证通过后才能发布。</p>}
          {step===2&&<p>验证已通过。发布后，{flow.team}的新任务将按第 3 版规则归类。</p>}
          {step===3&&<p>{granted?flow.team+'的分级规则已更新。如果发现误判，可恢复第 2 版。历史结果不变。':'已撤销'+flow.team+'的使用权，已发布的知识仍可回滚。恢复第 2 版后可重新授权。'}</p>}
          {step===4&&<p>{flow.team}的使用授权仍然有效。第 3 版再次发布前需要重新验证。</p>}
        </div>
        {step===0&&<RadioCards aria-label="授权团队" options={teams} value={team} onValueChange={v=>setTeam(v as Team)} minColumnWidth={220}/>}
        {step===1&&<>
          <div className="wf-evidence">
            <span className="wf-meta"><FileCheck2 {...icon}/>来源 · 登录回归测试 #128</span>
            <p>所有成员都无法登录，且没有其他可用的登录方式。该缺陷应如何分级？</p>
          </div>
          <RadioCards aria-label="样本分级" options={grades} value={grade} onValueChange={v=>setGrade(v as 'P1'|'P2')} minColumnWidth={220}/>
          {last.failed&&grade==='P2'&&<Alert tone="warning" title="验证未通过">登录已完全中断，没有替代路径。请重新选择分级。</Alert>}
        </>}
        {step>=2&&step<=3&&<div className="wf-evidence">
          <span className="wf-meta"><FileCheck2 {...icon}/>缺陷分级标准 · 规则对照</span>
          <p>第 2 版　登录失败默认按 P2 处理。</p>
          <p>第 3 版　全员无法登录且无替代路径时，升级为 P1。</p>
        </div>}
        <div className="wf-actions">
          {step===0&&<Button onClick={e=>ask('grant',e.currentTarget)}><ShieldCheck {...icon}/>授权使用</Button>}
          {step===1&&<Button disabled={!grade} onClick={()=>{
            if(!grade)return
            setFlow(applyFlow(flow,{type:'verify',answer:grade},Date.now()))
            heading.current?.focus()
          }}>{last.failed?'重新验证':'提交验证'}<ArrowRight {...icon}/></Button>}
          {step===2&&<Button onClick={e=>ask('publish',e.currentTarget)}>发布第 3 版<ArrowRight {...icon}/></Button>}
          {step===3&&<Button variant="secondary" onClick={e=>ask('rollback',e.currentTarget)}><Undo2 {...icon}/>回滚至第 2 版</Button>}
          {step===4&&<Button onClick={()=>{setFlow(applyFlow(flow,{type:'recheck'},Date.now()));heading.current?.focus()}}>重新验证<ArrowRight {...icon}/></Button>}
          {granted&&<Button variant="ghost" onClick={e=>ask('revoke',e.currentTarget)}>撤销授权</Button>}
        </div>
      </div>
      <aside className="wf-audit" aria-label="当前状态与操作记录">
        <div className="wf-row"><h3>当前生效</h3><Badge dot tone={granted?'success':'neutral'}>{granted?flow.team+'已授权':'未授权'}</Badge></div>
        <p className="wf-version" role="status">缺陷分级标准 · 第 {version} 版</p>
        <div className="wf-row"><h3 className="wf-records"><History {...icon}/>操作记录</h3><span className="wf-meta">点击查看详情</span></div>
        <div className="wf-history"><div className="wf-events">
        <Timeline label="演练操作记录" now={last.at} locale="zh-CN" timeZone={Intl.DateTimeFormat().resolvedOptions().timeZone}
          maxHeight={330} events={events.map(e=>({
            id:e.id,at:e.at,title:e.title,meta:e.result,tone:e.failed?'danger':e.actor==='本地演练'?'neutral':'success',
            icon:e.failed?<X {...icon}/>:e.actor==='本地演练'?<History {...icon}/>:<Check {...icon}/>,
            detail:<div className="wf-log">
              <span>{e.actor} · {new Date(e.at).toLocaleString('zh-CN',{hour12:false})}</span>
              <span>{e.object}</span><span>{e.reason}</span><span>{e.result}</span>
            </div>
          }))}/>
        </div></div>
      </aside>
    </div>
    <Dialog open={open} onOpenChange={v=>{if(!busy)setOpen(v)}}>
      <DialogContent title={confirmation[0]} aria-describedby="wf-impact" data-arc-density={density}
        onCloseAutoFocus={e=>{e.preventDefault();focus.current?.focus()}}>
        <div className="wf-confirm">
          <p id="wf-impact">{confirmation[1]}</p>
          {rollback&&<Input label="回滚原因" placeholder="填写发现的问题" value={reason} maxLength={100} disabled={busy} onChange={e=>setReason(e.target.value)}/>}
          {(rollback||prompt==='publish')&&<Switch label="模拟本次失败" checked={simulate} disabled={busy} onCheckedChange={setSimulate}/>}
          {error&&<Alert tone="danger" title={rollback?'回滚失败':'发布失败'}>本次模拟未生效，仍在使用第 {version} 版。可以直接重试。</Alert>}
          {rollback&&<div className="wf-slide"><div className="wf-slide-control">
            <SlideToConfirm label="滑动回滚" pendingLabel="回滚中" confirmedLabel="已回滚" errorLabel="滑动重试" hint={false}
              disabled={!reason.trim()||busy} onConfirm={async()=>{if(!await commit())throw new Error('模拟回滚失败')}}/>
          </div></div>}
          <div className="wf-actions">
            <Button variant="secondary" disabled={busy} onClick={()=>setOpen(false)}>取消</Button>
            <Button variant={rollback||prompt==='revoke'?'danger':'primary'} disabled={busy||(rollback&&!reason.trim())} loading={busy} onClick={()=>void commit()}>
              {busy?'处理中':error?'重试'+(rollback?'回滚':'发布'):confirmation[0]}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
}

export default function WorkflowShowcase({density}:{density:string}){
  const [view,setView]=useState('practice')
  const mode=density==='comfortable'?density:undefined
  return <section id="flows" className="chapter" aria-labelledby="flows-heading" data-arc-density={mode}>
    <div className="section-head">
      <h2 id="flows-heading">产品交互流程</h2>
      <SegmentedControl options={modes} label="流程示例" value={view} onValueChange={setView}/>
    </div>
    <Activity mode={view==='practice'?'visible':'hidden'}>
      <Practice density={mode}/>
    </Activity>
    <Activity mode={view==='original'?'visible':'hidden'}>
      <div className="wf-original">
        <span className="wf-meta">勾选检查项后启动发布。此原版示例独立运行，不会发送通知。</span>
        <div lang="en"><ArcProvider image={LocalImage}>
          <ReleaseReadiness onRelease={()=>new Promise<void>(resolve=>window.setTimeout(resolve,750))}/>
        </ArcProvider></div>
      </div>
    </Activity>
  </section>
}
