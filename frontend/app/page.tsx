'use client'

import { AuthProvider } from '@/contexts/AuthContext'
import { SocketProvider } from '@/contexts/SocketContext'
import Dashboard from '@/components/Dashboard'

export default function Home() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Dashboard />
      </SocketProvider>
    </AuthProvider>
  )
}

