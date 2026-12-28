import { BookOpen, Bot, ClipboardCheck, CodeXml, FileText, History, ScanSearch } from 'lucide-react'

export const sections = [
  { id: 'agents', label: 'Agent 管理', icon: Bot },
  { id: 'knowledge', label: '知识库', icon: BookOpen },
  { id: 'runs', label: '运行记录', icon: History },
] as const
export type Section = (typeof sections)[number]['id']

export const pages = {
  agents: {
    title: 'Agent 管理',
    summary: '研发部已接入 4 个 Agent，1 个待授权。',
    columns: ['名称与版本', '使用授权', '运行状态'],
    filter: '待授权',
    rows: [
      {
        title: '代码评审',
        detail: 'v2.4.1',
        owner: '平台组',
        status: '运行中',
        tone: 'info',
        icon: CodeXml,
      },
      {
        title: '用例生成',
        detail: 'v1.8.0',
        owner: '测试组',
        status: '空闲',
        tone: 'neutral',
        icon: ClipboardCheck,
      },
      {
        title: '接口文档整理',
        detail: 'v1.3.2',
        owner: '研发部',
        status: '已暂停',
        tone: 'warning',
        icon: FileText,
      },
      {
        title: '缺陷归类',
        detail: 'v1.0.0',
        owner: '待授权',
        status: '未启动',
        tone: 'neutral',
        icon: ScanSearch,
      },
    ],
  },
  knowledge: {
    title: '知识库',
    summary: '3 份研发文档已发布，1 份待验证。',
    columns: ['文档与版本', '维护团队', '发布状态'],
    filter: '待验证',
    rows: [
      {
        title: '代码评审规范',
        detail: '第 8 版',
        owner: '平台组',
        status: '已发布',
        tone: 'success',
        icon: CodeXml,
      },
      {
        title: '回归测试清单',
        detail: '第 5 版',
        owner: '测试组',
        status: '已发布',
        tone: 'success',
        icon: ClipboardCheck,
      },
      {
        title: '接口变更指南',
        detail: '第 3 版',
        owner: '平台组',
        status: '待验证',
        tone: 'warning',
        icon: FileText,
      },
      {
        title: '缺陷分级标准',
        detail: '第 2 版',
        owner: '测试组',
        status: '已发布',
        tone: 'success',
        icon: ScanSearch,
      },
    ],
  },
  runs: {
    title: '运行记录',
    summary: '3 次运行已结束，1 项结果待复核。',
    columns: ['任务与开始时间', '业务结果', '运行状态'],
    filter: '待复核',
    rows: [
      {
        title: '评审合并请求',
        detail: '今天 14:26',
        owner: '尚无结果',
        status: '运行中',
        tone: 'info',
        icon: CodeXml,
      },
      {
        title: '生成回归用例',
        detail: '今天 13:02',
        owner: '待复核',
        status: '已完成',
        tone: 'success',
        icon: ClipboardCheck,
      },
      {
        title: '核对接口文档',
        detail: '今天 10:45',
        owner: '已采纳 3 项',
        status: '已完成',
        tone: 'success',
        icon: FileText,
      },
      {
        title: '评审提交记录',
        detail: '今天 09:18',
        owner: '未采纳',
        status: '已完成',
        tone: 'success',
        icon: CodeXml,
      },
    ],
  },
} as const
