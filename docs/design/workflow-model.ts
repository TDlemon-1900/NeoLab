export type Team = '测试组' | '平台组'
export type Start = 0 | 1 | 2 | 3

export type Flow = {
  step: Start | 4
  team: Team
  granted: boolean
  version: 2 | 3
  events: {
    id: string
    at: number
    actor: string
    title: string
    object: string
    reason: string
    result: string
    failed: boolean
  }[]
}

export type Action =
  | {type: 'grant', team: Team}
  | {type: 'revoke'}
  | {type: 'verify', answer: 'P1' | 'P2'}
  | {type: 'publish', fail: boolean}
  | {type: 'rollback', reason: string, fail: boolean}
  | {type: 'recheck'}

export function createFlow(start: Start, now: number): Flow {
  const version = start === 3 ? 3 : 2
  const stage = ['待授权', '待验证', '已验证，待发布', '已发布，可回滚'][start]
  return {
    step: start, team: '测试组', granted: start !== 0, version,
    events: [{
      id: `${now}-0`, at: now, actor: '本地演练', title: '示例快照',
      object: '研发部 · 测试组', reason: '载入演练起点',
      result: `${stage}，第 ${version} 版生效`, failed: false
    }]
  }
}

export function applyFlow(flow: Flow, action: Action, now: number): Flow {
  const team = action.type === 'grant' ? action.team : flow.team
  const agent = `${team} · 缺陷归类 v1.0.0`
  const knowledge = `${team} · 缺陷分级标准 第 3 版`

  function record(step: Flow['step'], title: string, object: string, reason: string, result: string, failed = false): Flow {
    const event = {
      id: `${now}-${flow.events.length}`, at: now, actor: '研发部管理员',
      title, object, reason, result, failed
    }
    return {
      step, team, granted: action.type === 'grant' || (flow.granted && action.type !== 'revoke'),
      version: step === 3 ? 3 : 2, events: [event, ...flow.events]
    }
  }

  switch (action.type) {
    case 'grant':
      if (flow.step !== 0) return flow
      return record(1, '授予使用权', agent, '团队需要归类缺陷', '仅可使用 Agent，不含知识管理权')
    case 'revoke':
      if (!flow.granted) return flow
      return record(flow.step === 3 ? 3 : 0, '撤销使用权', agent, '结束团队使用授权', `已撤权，第 ${flow.version} 版仍生效`)
    case 'verify':
      if (flow.step !== 1) return flow
      if (action.answer === 'P2') {
        return record(1, '验证未通过', knowledge, '样本判为 P2', '全员无法登录且无替代路径，应判为 P1', true)
      }
      return record(2, '验证通过', knowledge, '样本判为 P1，符合分级规则', '待发布，第 2 版仍生效')
    case 'publish':
      if (flow.step !== 2) return flow
      if (action.fail) return record(2, '发布失败', knowledge, '验证已通过', '模拟失败，第 2 版仍生效', true)
      return record(3, '发布知识', knowledge, '验证已通过', '第 3 版已替换第 2 版')
    case 'rollback': {
      const reason = action.reason.trim()
      if (flow.step !== 3 || !reason) return flow
      if (action.fail) return record(3, '回滚失败', knowledge, reason, '模拟失败，第 3 版仍生效', true)
      return record(flow.granted ? 4 : 0, '回滚知识', knowledge, reason, '已恢复第 2 版')
    }
    case 'recheck':
      if (flow.step !== 4) return flow
      return record(1, '重新验证', knowledge, '回滚后重新核对分级规则', '待验证，第 2 版仍生效')
    default:
      return flow
  }
}
