export const groups = [
  {id:'agents',label:'Agent 管理',hint:'查看用途与使用范围'},
  {id:'knowledge',label:'知识库',hint:'查阅规范与验证依据'},
  {id:'runs',label:'运行记录',hint:'跟踪输出与复核进度'}
]

export const resources = [
  {id:'review',group:'agents',label:'代码评审',team:'平台组',status:'可使用',text:'提交合并请求后，检查改动范围、接口兼容性和测试覆盖。',note:'评审建议由代码负责人确认，Agent 无权合并代码。',links:['rules','api']},
  {id:'cases',group:'agents',label:'用例生成',team:'测试组',status:'可使用',text:'根据需求和历史缺陷生成回归用例，供测试人员复核。',note:'生成的用例保留需求编号和预期结果。',links:['checklist','regression']},
  {id:'organize',group:'agents',label:'文档整理',team:'知识组',status:'已暂停',text:'从研发记录提取变更摘要，整理成待验证的知识条目。',note:'暂停期间仍能查阅既有结果。',links:['guide','summary']},
  {id:'rules',group:'knowledge',label:'评审规范',team:'平台组',status:'已发布',text:'先确认接口变更的影响，再核对回归范围和负责人。',note:'适用于研发部的合并请求。',links:['review','api']},
  {id:'checklist',group:'knowledge',label:'回归清单',team:'测试组',status:'已验证',text:'覆盖登录、权限变更和会话恢复三条路径。',note:'验证完成后仍需负责人确认发布。',links:['cases','regression']},
  {id:'guide',group:'knowledge',label:'归档指南',team:'知识组',status:'待验证',text:'按项目、版本和业务主题归档，并保留原始记录链接。',note:'验证前仅供知识组内部复核。',links:['organize','summary']},
  {id:'api',group:'runs',label:'检查接口变更',team:'平台组',status:'已采纳',text:'本次评审发现一处字段兼容性问题，负责人已采纳修改建议。',note:'运行已完成，结论已记录。',links:['review','rules']},
  {id:'regression',group:'runs',label:'生成回归用例',team:'测试组',status:'待复核',text:'已生成 12 条回归用例，等待测试负责人确认。',note:'运行已完成，业务采纳结果仍未确定。',links:['cases','checklist']},
  {id:'summary',group:'runs',label:'整理版本摘要',team:'平台组',status:'已采纳',text:'已整理变更与兼容性说明，平台组确认内容可用于发布说明。',note:'运行与复核已完成，知识发布另行确认。',links:['organize','guide']}
]

export const fields = [
  {id:'group',label:'类型',options:groups.map(g=>g.label)},
  {id:'team',label:'团队',options:[...new Set(resources.map(r=>r.team))]}
]

export function matching(filters:{id:string,value?:string}[]){
  return resources.filter(r=>filters.every(f=>f.value===(f.id==='team'?r.team:groups.find(g=>g.id===r.group)!.label)))
}
