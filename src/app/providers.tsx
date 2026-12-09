'use client'

import {Provider as JotaiProvider} from 'jotai'
import SessionHeartbeat from "@/components/auth/SessionHeartbeat";
import SessionTimeoutWarning from "@/components/auth/SessionTimeoutWarning";

export function Providers({children}: { children: React.ReactNode }) {
  return (
    <JotaiProvider>
      <SessionHeartbeat />
      <SessionTimeoutWarning />
      {children}
    </JotaiProvider>
  )
}
