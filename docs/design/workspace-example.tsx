import { Activity, useState, type ReactNode } from 'react'
import { Monitor, Smartphone, Tablet } from 'lucide-react'
import { ArcImg, ArcProvider, type ArcImageProps } from '@/components/arc/lib/arc-provider'
import { SidebarRail } from '@/components/arc/blocks/sidebar-rail/sidebar-rail'
import { Button } from '@/components/arc/button/button'
import SegmentedControl from '@/components/arc/segmented-control/segmented-control'

const portraits = import.meta.glob<string>('./people/*.svg', { eager:true, query:'?inline', import:'default' })
const versions = [{value:'arc',label:'Arc Pro 原版'},{value:'neo',label:'NeoLab 定制'}]
const sizes = [
  {id:'auto',label:'自适应',icon:Monitor},
  {id:'tablet',label:'平板',icon:Tablet},
  {id:'phone',label:'手机',icon:Smartphone}
]

function OfflinePortrait({src,...props}:ArcImageProps) {
  return <ArcImg {...props} src={portraits[src.replace('/media/', './')]}/>
}

export default function WorkspaceExample({density,children}:{density:string,children:ReactNode}){
  const [version,setVersion]=useState('arc')
  const [size,setSize]=useState('auto')
  const original=version==='arc'
  const mode=density==='comfortable'?density:undefined
  return <>
    <div className="section-head">
      <h2 id="workspace-heading">工作台</h2>
      <SegmentedControl label="工作台版本" options={versions} value={version} onValueChange={setVersion}/>
    </div>
    <div className="workspace-stage">
      <div className="workspace-sizes" role="group" aria-label="预览宽度">
        {sizes.map(({id,label,icon:Icon})=>
          <Button key={id} type="button" variant={size===id?'secondary':'ghost'} aria-pressed={size===id}
            aria-controls="workspace-screen" onClick={()=>setSize(id)}>
            <span className="workspace-size"><Icon size={20} strokeWidth={1.75} aria-hidden="true"/>{label}</span>
          </Button>)}
      </div>
      <div className="workspace-frame" data-size={size}>
        <div id="workspace-screen">
          <Activity mode={original?'visible':'hidden'}>
            <div lang="en" className="arc-original" data-arc-density={mode}>
              <ArcProvider image={OfflinePortrait}><SidebarRail/></ArcProvider>
            </div>
          </Activity>
          <Activity mode={original?'hidden':'visible'}>
            <div id="demo" data-arc-density={mode}>{children}</div>
          </Activity>
        </div>
      </div>
    </div>
    <div className="workspace-caption">
      <span>{original?'Arc Pro · Sidebar Rail':'NeoLab · 研发部'}</span>
      <span>{original?'切换导航，查看不同项目。':'切换列表，筛选与复核运行记录。'}</span>
    </div>
  </>
}
