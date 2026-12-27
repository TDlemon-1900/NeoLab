import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { MotionConfig } from 'motion/react'
import { Bookmark, Check, Files, FolderOpen, History, PanelLeft, Play, RotateCcw, Search } from 'lucide-react'
import { BarChart } from '@/components/arc/bar-chart/bar-chart'
import { Progress } from '@/components/arc/progress/progress'
import { Slider } from '@/components/arc/slider/slider'
import { Button } from '@/components/arc/button/button'
import SegmentedControl from '@/components/arc/segmented-control/segmented-control'
import { motionTokens } from '@/components/arc/lib/motion-tokens'
import './motion-showcase.css'

const speeds = [{value:'normal',label:'标准'},{value:'slow',label:'慢放'},{value:'reduced',label:'减少动效'}]
const periods = [{value:'day',label:'日'},{value:'week',label:'周'},{value:'month',label:'月'}]
const activity: Record<string,number[]> = {
  day:[5,11,6,9,14,7,10],
  week:[6,8,14,5,11,13,16],
  month:[13,6,10,15,9,12,7]
}
const timing = {fill:350, panel:300, run:1600}
const {spring, duration, stagger, ease} = motionTokens
const preference = window.matchMedia('(prefers-reduced-motion: reduce)')

function ProgressSample({factor, start}:{factor:number, start:boolean}) {
  const [percent,setPercent] = useState(start&&!factor?100:0)
  const [running,setRunning] = useState(start&&Boolean(factor))
  const elapsed = useRef(0)
  useEffect(()=>{
    if(!running)return
    if(!factor){setPercent(100);setRunning(false);return}
    let last=performance.now()
    let frame=requestAnimationFrame(tick)
    function tick(now:number) {
      elapsed.current+=Math.max(0,now-last)/factor
      last=now
      const next=Math.min(100,Math.floor(elapsed.current*100/timing.run))
      setPercent(next)
      if(next===100)setRunning(false)
      else frame=requestAnimationFrame(tick)
    }
    return ()=>cancelAnimationFrame(frame)
  },[running,factor])
  return <div className="motion-check">
    <div role="status">
      <Progress key={factor? 'live':percent} id="motion-progress" label={running?'校验中':percent===100?'校验完成':'等待校验'} value={percent} showValue/>
    </div>
    <Button id="motion-run" type="button" variant="secondary" onClick={()=>{
      elapsed.current=0
      setPercent(factor?0:100)
      setRunning(Boolean(factor)&&!running)
    }}>{running?'取消校验':percent===100?'重新校验':'开始校验'}</Button>
  </div>
}

export default function MotionShowcase({density}:{density:string}) {
  const [speed,setSpeed]=useState('normal')
  const [systemReduced,setSystemReduced]=useState(preference.matches)
  const [saved,setSaved]=useState(false)
  const [hover,setHover]=useState(false)
  const [value,setValue]=useState(35)
  const [period,setPeriod]=useState('week')
  const [expanded,setExpanded]=useState(false)
  const [replay,setReplay]=useState(0)
  const [revealed,setRevealed]=useState(false)
  const title=useRef<HTMLSpanElement>(null)
  const playButton=useRef<HTMLButtonElement>(null)
  const mode=systemReduced?'reduced':speed
  const factor=mode==='reduced'?0:mode==='slow'?2:1
  const ms=(time:number)=>factor?Math.round(time*factor)+' ms':'即时'
  useEffect(()=>{
    const update=()=>{
      if(preference.matches && document.activeElement?.closest('.motion-controls [role=group]')){
        playButton.current?.focus({preventScroll:true})
      }
      setSystemReduced(preference.matches)
    }
    preference.addEventListener('change',update)
    return ()=>preference.removeEventListener('change',update)
  },[])
  useEffect(()=>{
    const word=title.current!
    return ()=>word.getAnimations({subtree:true}).forEach(a=>a.cancel())
  },[factor])
  function reveal() {
    const word=title.current!
    word.getAnimations({subtree:true}).forEach(a=>a.cancel())
    setRevealed(true)
    if(!factor)return
    Array.from(word.children).forEach((letter,i)=>letter.animate(
      [{opacity:0,transform:'translateY(.22em)'},{opacity:1,transform:'translateY(0)'}],
      {duration:duration.considered*1000*factor, delay:i*stagger.word*1000*factor,
       easing:'cubic-bezier('+ease.enter.join(',')+')',fill:'backwards'}
    ))
  }
  function mark(){
    setHover(false)
    setSaved(!saved)
  }
  function playAll(){
    reveal()
    mark()
    setValue(value<50?84:18)
    setPeriod(period==='week'?'month':period==='month'?'day':'week')
    setExpanded(!expanded)
    setReplay(replay+1)
  }
  const periodLabel=period==='week'?'周':period==='month'?'月':'日'
  return <section id="motion" className="chapter" aria-labelledby="motion-heading" data-mode={mode}
    data-arc-density={density==='comfortable'?density:undefined}
    style={{'--fill-time':timing.fill*factor+'ms','--panel-time':timing.panel*factor+'ms'} as CSSProperties}>
    <div className="section-head">
      <h2 id="motion-heading">动效系统</h2>
      <div className="motion-controls">
        {systemReduced?<span role="status">已跟随系统减少动效</span>:
          <SegmentedControl label="演示速度" options={speeds} value={speed} onValueChange={setSpeed}/>}
        <Button ref={playButton} type="button" id="motion-all" onClick={playAll}><Play size={16} strokeWidth={1.75} fill="currentColor" aria-hidden="true"/>演示全部</Button>
      </div>
    </div>
    <MotionConfig reducedMotion={factor?'user':'always'}>
      <div className="motion-grid">
        <article>
          <header><h3>逐字入场</h3><span>{ms((duration.considered+5*stagger.word)*1000)}</span></header>
          <div className="motion-stage motion-brand">
            <button id="motion-title" type="button" onClick={reveal} aria-label="重播 NeoLab 字标">
              <span ref={title} aria-hidden="true" className="motion-word">{Array.from('NeoLab',(c,i)=><span key={i}>{c}</span>)}</span>
              <RotateCcw className="neo-icon motion-repeat" aria-hidden="true"/>
            </button>
          </div>
          <p>{factor?'点击字标，观察字母依次出现。':revealed?'已显示完整字标。':'点击字标，直接显示完整结果。'}</p>
        </article>
        <article>
          <header><h3>按钮铺色</h3><span>{ms(timing.fill)}</span></header>
          <div className="motion-stage">
            <Button id="motion-fill" type="button" size="lg" aria-label={saved?'已收藏，取消收藏模板':'收藏模板'} aria-pressed={saved} data-filled={hover||saved}
              onPointerEnter={e=>{if(e.pointerType==='mouse')setHover(true)}} onPointerLeave={()=>setHover(false)}
              onPointerCancel={()=>setHover(false)} onClick={mark}>
              <span className="neo-icon-label">{saved?<Check className="neo-icon" data-size="16" aria-hidden="true"/>:<Bookmark className="neo-icon" data-size="16" aria-hidden="true"/>}{saved?'已收藏':'收藏模板'}</span>
            </Button>
          </div>
          <p>悬停预览，点击收藏或取消。</p>
        </article>
        <article>
          <header><h3>弹簧跟手</h3><span>{factor?spring.snappy.visualDuration*1000+' ms':'Arc 原生'}</span></header>
          <div className="motion-stage">
            <div id="motion-range" className="motion-slider">
              <Slider<number> label="调整数值" value={value} onValueChange={setValue} format={n=>n+'%'}/>
            </div>
          </div>
          <p>拖动圆点，点按轨道或使用方向键。</p>
        </article>
        <article>
          <header><h3>选中跟随</h3><span>{factor?spring.smooth.visualDuration*1000+' ms':'Arc 原生'}</span></header>
          <div className="motion-stage">
            <div id="motion-period">
              <BarChart label="运行次数" period={'近 7 '+periodLabel} height={72} averageLabel="平均运行次数"
                valueLabel="运行次数" categoryLabel="周期" unit="次" showAverage={false}
                data={activity[period].map((value,i)=>({key:String(i),label:'第 '+(i+1)+' '+periodLabel,value}))}/>
              <SegmentedControl label="示例周期" options={periods} value={period} onValueChange={setPeriod}/>
            </div>
          </div>
          <p>快速切换周期，观察柱形如何跟随。</p>
        </article>
        <article>
          <header><h3>面板进退</h3><span>{ms(timing.panel)}</span></header>
          <div className="motion-stage">
            <button id="motion-panel" type="button" aria-label="切换知识库示例侧栏" aria-expanded={expanded} aria-controls="motion-rail" onClick={()=>setExpanded(!expanded)}>
              <span id="motion-rail" aria-hidden="true"><FolderOpen className="neo-icon"/><Search className="neo-icon"/><History className="neo-icon"/></span>
              <span className="motion-document" aria-hidden="true">
                <span><PanelLeft className="neo-icon" data-size="16"/><Files className="neo-icon" data-size="16"/>知识库</span>
                <i/><i/><i/>
              </span>
            </button>
          </div>
          <p>点击展开侧栏，再次点击可中途收回。</p>
        </article>
        <article>
          <header><h3>进度反馈</h3><span>{ms(timing.run)}</span></header>
          <div className="motion-stage"><ProgressSample key={replay} factor={factor} start={replay>0}/></div>
          <p>开始模拟校验，随时取消或重试。</p>
        </article>
      </div>
    </MotionConfig>
    <div className="motion-caption" role="status">
      {factor===0?'已减少演示动效。Arc 控件的内部动效跟随系统。':(factor===2?'字标、铺色、面板和校验半速演示，滑杆与柱图保持原速。':'标准速度。')+'弹簧标注为视觉时长，进度为本地模拟。'}
    </div>
  </section>
}
