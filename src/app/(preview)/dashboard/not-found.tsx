import Link from 'next/link'
import { EmptyState } from '@/components/arc/empty-state/empty-state'

export default function NotFound() {
  return (
    <EmptyState
      title="找不到这个栏目"
      description="请从工作台选择可用栏目。"
      action={<Link href="/dashboard/agents">返回工作台</Link>}
    />
  )
}
