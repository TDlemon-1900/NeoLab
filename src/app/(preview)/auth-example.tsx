'use client'

import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'

const GlassSplitSignin = dynamic(
  () => import('@/components/arc/blocks/glass-split-signin/glass-split-signin'),
  { ssr: false },
)
const SignupForm = dynamic(() => import('@/components/arc/blocks/signup-form/signup-form'), {
  ssr: false,
})

export default function AuthExample({ page }: { page: 'login' | 'signup' }) {
  const router = useRouter()
  const login = page === 'login'
  return (
    <main className="preview-auth" aria-label={login ? '登录预览' : '注册预览'}>
      <p>本机演示 · 仅使用测试信息，{login ? '不会登录真实账号。' : '不会创建账号或发送邮件。'}</p>
      <div lang="en">
        {login ? (
          <GlassSplitSignin onCreateAccount={() => router.push('/signup')} />
        ) : (
          <SignupForm />
        )}
      </div>
    </main>
  )
}
