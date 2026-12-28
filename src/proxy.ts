import { dashboardPreview } from '@/server/env'

export function proxy() {
  if (!dashboardPreview) {
    return new Response('未找到页面', {
      status: 404,
      headers: {
        'Cache-Control': 'private, no-store',
        'Content-Type': 'text/plain; charset=utf-8',
      },
    })
  }
}

export const config = {
  matcher: ['/dashboard/:path*', '/login', '/signup'],
}
