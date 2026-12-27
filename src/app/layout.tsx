import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { appOrigin } from '../server/env'

export const metadata: Metadata = {
  title: 'NeoLab',
  metadataBase: appOrigin,
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  )
}
