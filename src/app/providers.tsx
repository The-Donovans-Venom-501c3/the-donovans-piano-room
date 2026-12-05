'use client'

import {Provider as JotaiProvider} from 'jotai'
import SessionHeartbeat from "@/components/auth/SessionHeartbeat";

export function Providers({children}: { children: React.ReactNode }) {
  return (
    <JotaiProvider>
      <SessionHeartbeat />
      {children}
    </JotaiProvider>
  )
}
