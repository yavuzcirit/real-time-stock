'use client'

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAuth } from './AuthContext'

interface SocketContextType {
  socket: Socket | null
  isConnected: boolean
  subscribe: (ticker: string) => void
  unsubscribe: (ticker: string) => void
  setAlert: (ticker: string, threshold: number, direction: 'above' | 'below') => void
}

const SocketContext = createContext<SocketContextType | undefined>(undefined)

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export function SocketProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [socket, setSocket] = useState<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    if (!user?.token) {
      if (socket) {
        socket.disconnect()
        setSocket(null)
        setIsConnected(false)
      }
      return
    }

    const newSocket = io(API_URL, {
      auth: {
        token: user.token,
      },
      transports: ['websocket'],
    })

    newSocket.on('connect', () => {
      setIsConnected(true)
    })

    newSocket.on('disconnect', () => {
      setIsConnected(false)
    })

    setSocket(newSocket)

    return () => {
      newSocket.close()
    }
  }, [user?.token])

  const subscribe = (ticker: string) => {
    if (socket && isConnected) {
      socket.emit('subscribe', ticker)
    }
  }

  const unsubscribe = (ticker: string) => {
    if (socket && isConnected) {
      socket.emit('unsubscribe', ticker)
    }
  }

  const setAlert = (ticker: string, threshold: number, direction: 'above' | 'below') => {
    if (socket && isConnected) {
      socket.emit('setAlert', { ticker, threshold, direction })
    }
  }

  return (
    <SocketContext.Provider value={{ socket, isConnected, subscribe, unsubscribe, setAlert }}>
      {children}
    </SocketContext.Provider>
  )
}

export function useSocket() {
  const context = useContext(SocketContext)
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider')
  }
  return context
}

