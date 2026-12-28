'use client'

import { Alert } from '@/components/arc/alert/alert'
import { Button } from '@/components/arc/button/button'

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <Alert tone="danger" title="列表加载失败">
      <p>请检查连接，恢复后重试。</p>
      <Button type="button" variant="secondary" onClick={reset}>
        重试
      </Button>
    </Alert>
  )
}
