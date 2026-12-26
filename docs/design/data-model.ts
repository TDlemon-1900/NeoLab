export const agents = ['代码评审','用例生成','接口文档整理','缺陷归类']
export const statuses = ['已采纳','待复核','未采纳','运行失败']
export const metrics = ['运行次数','业务采纳率','知识命中率','Token 用量']
export const units = ['次','%','%','Token']
export const lastDay = 358
export const dateOf = (day:number) => new Date(2026,0,day+1)
export const indexOfDay = (date:Date) => (Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())-Date.UTC(2026,0,1))/86400000
export const iso = (day:number) => new Date(Date.UTC(2026,0,day+1)).toISOString().slice(0,10)
export const shortDate = (day:number) => iso(day).slice(5).replace('-','/')

export type Run = {
  id:string
  agent:string
  at:string
  status:string
  knowledge:string
  tokens:number
  day:number
}

const history = new Map<number,Run[]>()
for(let day=-365;day<=lastDay;day++){
  let seed=11719+(day+366)*4831
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const weekend=[0,6].includes(dateOf(day).getDay())
  const rows:Run[]=[]
  agents.forEach((agent,index)=>{
    const count=1+Math.floor(random()*(weekend?3:10-index))
    for(let i=0;i<count;i++){
      const slot=480+i*79+Math.floor(random()*68)
      const time=String(Math.floor(slot/60)).padStart(2,'0')+':'+String(slot%60).padStart(2,'0')
      const roll=random()
      const status=i===0?statuses[roll<.82?0:2]:statuses[roll<.62?0:roll<.80?1:roll<.94?2:3]
      rows.push({
        id:'R'+String(day+366).padStart(3,'0')+String(index+1)+(i+1),
        agent,at:iso(day)+' '+time,status,day,
        knowledge:random()<.67+index*.05?'命中':'未命中',
        tokens:Math.floor(120+random()*(1250-index*160))
      })
    }
  })
  history.set(day,rows)
}

export function records(start:number,end:number,agent:string){
  const runs:Run[]=[]
  for(let d=start;d<=end;d++)for(const row of history.get(d)!)if(!agent||row.agent===agent)runs.push(row)
  return runs
}

export function totals(rows:Run[]){
  const accepted=rows.filter(row=>row.status==='已采纳').length
  const reviewed=accepted+rows.filter(row=>row.status==='未采纳').length
  const hits=rows.filter(row=>row.knowledge==='命中').length
  const tokens=rows.reduce((sum,row)=>sum+row.tokens,0)
  const rate=(n:number,base:number)=>base?n*100/base:null
  const raw=[rows.length,rate(accepted,reviewed),rate(hits,rows.length),tokens]
  return {raw,values:raw.map(value=>value===null?null:Math.round(value)),accepted,reviewed,hits}
}

export function windowSeries(start:number,end:number,agent:string,offset:number,metric:number){
  const step=Math.ceil((end-start+1)/30)
  const points=[]
  for(let d=start;d<=end;d+=step){
    const last=Math.min(end,d+step-1)
    const actual=totals(records(d,last,agent)).values[metric]!
    const baseline=totals(records(d-offset,last-offset,agent)).values[metric]!
    points.push({key:iso(d),label:shortDate(d)+(last>d?' – '+shortDate(last):''),axisLabel:shortDate(d),value:actual,values:{actual,baseline}})
  }
  return points
}
