'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useSocket } from '@/contexts/SocketContext'
import LoginForm from './LoginForm'
import TickerList from './TickerList'
import PriceChart from './PriceChart'
import AlertPanel from './AlertPanel'
import axios from 'axios'
import { PriceData, HistoricalDataPoint } from '@/types'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function Dashboard() {
  const { user, isLoading, logout } = useAuth()
  const { socket, subscribe, unsubscribe } = useSocket()
  const [selectedTicker, setSelectedTicker] = useState<string>('')
  const [tickers, setTickers] = useState<string[]>([])
  const [priceData, setPriceData] = useState<Map<string, PriceData>>(new Map())
  const [historicalData, setHistoricalData] = useState<HistoricalDataPoint[]>([])
  const [alerts, setAlerts] = useState<any[]>([])

  useEffect(() => {
    if (!user) return

    const fetchTickers = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/tickers`, {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        })
        setTickers(response.data.tickers)
        if (response.data.tickers.length > 0 && !selectedTicker) {
          setSelectedTicker(response.data.tickers[0])
        }
      } catch (error) {
        console.error('Failed to fetch tickers:', error)
      }
    }

    fetchTickers()
  }, [user])

  useEffect(() => {
    if (!user) return

    const fetchHistoricalData = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/api/tickers/${selectedTicker}/historical?hours=24`,
          {
            headers: {
              Authorization: `Bearer ${user.token}`,
            },
          }
        )
        setHistoricalData(response.data.data)
      } catch (error) {
        console.error('Failed to fetch historical data:', error)
      }
    }

    fetchHistoricalData()
  }, [selectedTicker, user])

  useEffect(() => {
    if (!socket || !user) return

    const handlePriceUpdate = (data: PriceData) => {
      setPriceData((prev) => {
        const newMap = new Map(prev)
        newMap.set(data.ticker, data)
        return newMap
      })
    }

    const handleAlertTriggered = (alertData: any) => {
      window.alert(`Alert triggered! ${alertData.ticker} price ${alertData.direction === 'above' ? 'rose above' : 'fell below'} ${alertData.threshold}`)
    }

    socket.on('priceUpdate', handlePriceUpdate)
    socket.on('alertTriggered', handleAlertTriggered)

    return () => {
      socket.off('priceUpdate', handlePriceUpdate)
      socket.off('alertTriggered', handleAlertTriggered)
    }
  }, [socket, user])

  useEffect(() => {
    if (!selectedTicker || !subscribe) return

    subscribe(selectedTicker)

    return () => {
      if (unsubscribe) {
        unsubscribe(selectedTicker)
      }
    }
  }, [selectedTicker, subscribe, unsubscribe])

  useEffect(() => {
    if (!user) return

    const fetchAlerts = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/alerts`, {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        })
        setAlerts(response.data.alerts)
      } catch (error) {
        console.error('Failed to fetch alerts:', error)
      }
    }

    fetchAlerts()
    const interval = setInterval(fetchAlerts, 5000)
    return () => clearInterval(interval)
  }, [user])

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div>Loading...</div>
      </div>
    )
  }

  if (!user) {
    return <LoginForm />
  }

  return (
    <div style={{ minHeight: '100vh', padding: '20px' }}>
      <header style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 'bold' }}>Real-Time Trading Dashboard</h1>
        <button
          onClick={() => {
            logout()
          }}
          style={{
            padding: '10px 20px',
            backgroundColor: '#e74c3c',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '14px',
          }}
        >
          Logout
        </button>
      </header>

      <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '300px 1fr 350px', gap: '20px' }}>
        <div>
          <TickerList
            tickers={tickers}
            selectedTicker={selectedTicker}
            onSelectTicker={setSelectedTicker}
            priceData={priceData}
          />
        </div>

        <div>
          <PriceChart
            ticker={selectedTicker}
            historicalData={historicalData}
            currentPrice={priceData.get(selectedTicker)}
          />
        </div>

        <div>
          <AlertPanel
            ticker={selectedTicker}
            alerts={alerts}
            onAlertsChange={setAlerts}
          />
        </div>
      </div>
    </div>
  )
}

