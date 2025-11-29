'use client'

import { useState } from 'react'
import { useSocket } from '@/contexts/SocketContext'
import { useAuth } from '@/contexts/AuthContext'
import axios from 'axios'

interface Alert {
  userId: string
  ticker: string
  threshold: number
  direction: 'above' | 'below'
  triggered: boolean
}

interface AlertPanelProps {
  ticker: string
  alerts: Alert[]
  onAlertsChange: (alerts: Alert[]) => void
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export default function AlertPanel({ ticker, alerts, onAlertsChange }: AlertPanelProps) {
  const { user } = useAuth()
  const { setAlert: setSocketAlert } = useSocket()
  const [threshold, setThreshold] = useState('')
  const [direction, setDirection] = useState<'above' | 'below'>('above')
  const [loading, setLoading] = useState(false)

  const handleSetAlert = async () => {
    if (!threshold || !user) return

    const thresholdNum = parseFloat(threshold)
    if (isNaN(thresholdNum)) {
      alert('Please enter a valid number')
      return
    }

    setLoading(true)
    try {
      await axios.post(
        `${API_URL}/api/alerts`,
        {
          ticker,
          threshold: thresholdNum,
          direction,
        },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      )

      if (setSocketAlert) {
        setSocketAlert(ticker, thresholdNum, direction)
      }

      setThreshold('')
      const response = await axios.get(`${API_URL}/api/alerts`, {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      })
      onAlertsChange(response.data.alerts)
    } catch (error) {
      console.error('Failed to set alert:', error)
      alert('Failed to set alert')
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveAlert = async (alertTicker: string, alertThreshold: number, alertDirection: 'above' | 'below') => {
    if (!user) return

    try {
      await axios.delete(`${API_URL}/api/alerts`, {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
        data: {
          ticker: alertTicker,
          threshold: alertThreshold,
          direction: alertDirection,
        },
      })

      const response = await axios.get(`${API_URL}/api/alerts`, {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      })
      onAlertsChange(response.data.alerts)
    } catch (error) {
      console.error('Failed to remove alert:', error)
    }
  }

  const tickerAlerts = alerts.filter((a) => a.ticker === ticker)

  return (
    <div
      style={{
        backgroundColor: '#1a1f3a',
        borderRadius: '10px',
        padding: '20px',
        height: 'fit-content',
      }}
    >
      <h2 style={{ marginBottom: '20px', fontSize: '20px', fontWeight: 'bold' }}>Price Alerts</h2>

      <div style={{ marginBottom: '20px' }}>
        <div style={{ marginBottom: '15px' }}>
          <label
            style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#b0b0b0' }}
          >
            Threshold Price
          </label>
          <input
            type="number"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            placeholder="Enter price"
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '5px',
              border: '1px solid #333',
              backgroundColor: '#0f1419',
              color: 'white',
              fontSize: '14px',
            }}
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label
            style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#b0b0b0' }}
          >
            Direction
          </label>
          <select
            value={direction}
            onChange={(e) => setDirection(e.target.value as 'above' | 'below')}
            style={{
              width: '100%',
              padding: '10px',
              borderRadius: '5px',
              border: '1px solid #333',
              backgroundColor: '#0f1419',
              color: 'white',
              fontSize: '14px',
            }}
          >
            <option value="above">Above</option>
            <option value="below">Below</option>
          </select>
        </div>

        <button
          onClick={handleSetAlert}
          disabled={loading || !threshold}
          style={{
            width: '100%',
            padding: '12px',
            backgroundColor: loading || !threshold ? '#555' : '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            fontSize: '14px',
            fontWeight: 'bold',
            cursor: loading || !threshold ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? 'Setting...' : 'Set Alert'}
        </button>
      </div>

      <div>
        <h3 style={{ marginBottom: '15px', fontSize: '16px', color: '#b0b0b0' }}>
          Active Alerts for {ticker}
        </h3>
        {tickerAlerts.length === 0 ? (
          <div style={{ color: '#666', fontSize: '14px', textAlign: 'center', padding: '20px' }}>
            No alerts set
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {tickerAlerts.map((alert, index) => (
              <div
                key={index}
                style={{
                  padding: '12px',
                  backgroundColor: alert.triggered ? '#2d5a3d' : '#0f1419',
                  borderRadius: '5px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 'bold' }}>
                    {alert.direction === 'above' ? '↑' : '↓'} ${alert.threshold.toFixed(2)}
                  </div>
                  {alert.triggered && (
                    <div style={{ fontSize: '12px', color: '#2ecc71', marginTop: '5px' }}>
                      Triggered
                    </div>
                  )}
                </div>
                <button
                  onClick={() => handleRemoveAlert(alert.ticker, alert.threshold, alert.direction)}
                  style={{
                    padding: '5px 10px',
                    backgroundColor: '#e74c3c',
                    color: 'white',
                    border: 'none',
                    borderRadius: '3px',
                    cursor: 'pointer',
                    fontSize: '12px',
                  }}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

