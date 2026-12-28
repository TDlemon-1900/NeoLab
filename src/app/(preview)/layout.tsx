import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '@/components/arc/foundation.css'
import './preview.css'
import PreviewHeader from './preview-header'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: { template: '%s · NeoLab', default: 'NeoLab' },
  robots: { index: false, follow: false },
}

export default function PreviewLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN" data-accent="neo" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'",
          }}
        />
      </head>
      <body>
        <PreviewHeader />
        {children}
      </body>
    </html>
  )
}
