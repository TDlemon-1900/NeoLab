import type { ReactNode } from 'react'
import Workspace from './_components/workspace'

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <Workspace>{children}</Workspace>
}
