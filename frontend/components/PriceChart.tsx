'use client'

import { useEffect, useState } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts'
import { PriceData } from '@/types'

interface HistoricalDataPoint {
  timestamp: number
  price: number
  volume: number
}

interface PriceChartProps {
  ticker: string
  historicalData: HistoricalDataPoint[]
  currentPrice: PriceData | undefined
}

export default function PriceChart({ ticker, historicalData, currentPrice }: PriceChartProps) {
  const [chartData, setChartData] = useState<any[]>([])

  useEffect(() => {
    if (historicalData.length === 0) return

    const formatted = historicalData.map((point) => ({
      time: new Date(point.timestamp).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      price: point.price,
      timestamp: point.timestamp,
    }))

    if (currentPrice) {
      formatted.push({
        time: 'Now',
        price: currentPrice.price,
        timestamp: currentPrice.timestamp,
      })
    }

    setChartData(formatted)
  }, [historicalData, currentPrice])

  const getPriceColor = () => {
    if (!currentPrice) return '#667eea'
    return currentPrice.changePercent >= 0 ? '#2ecc71' : '#e74c3c'
  }

  return (
    <div
      style={{
        backgroundColor: '#1a1f3a',
        borderRadius: '10px',
        padding: '20px',
        marginBottom: '20px',
      }}
    >
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '10px' }}>{ticker}</h2>
        {currentPrice && (
          <div>
            <div
              style={{
                fontSize: '36px',
                fontWeight: 'bold',
                color: getPriceColor(),
                marginBottom: '5px',
              }}
            >
              ${currentPrice.price.toFixed(2)}
            </div>
            <div style={{ display: 'flex', gap: '20px', fontSize: '14px', color: '#b0b0b0' }}>
              <span>
                Change: <span style={{ color: getPriceColor() }}>${currentPrice.change.toFixed(2)}</span>
              </span>
              <span>
                Change %:{' '}
                <span style={{ color: getPriceColor() }}>
                  {currentPrice.changePercent > 0 ? '+' : ''}
                  {currentPrice.changePercent.toFixed(2)}%
                </span>
              </span>
              <span>Volume: {currentPrice.volume.toLocaleString()}</span>
            </div>
          </div>
        )}
      </div>

      {chartData.length > 0 && (
        <ResponsiveContainer width="100%" height={400}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={getPriceColor()} stopOpacity={0.3} />
                <stop offset="95%" stopColor={getPriceColor()} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2f4a" />
            <XAxis
              dataKey="time"
              stroke="#b0b0b0"
              style={{ fontSize: '12px' }}
              interval="preserveStartEnd"
            />
            <YAxis
              stroke="#b0b0b0"
              style={{ fontSize: '12px' }}
              domain={['dataMin - 1', 'dataMax + 1']}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1a1f3a',
                border: '1px solid #333',
                borderRadius: '5px',
                color: '#fff',
              }}
              formatter={(value: any) => [`$${value.toFixed(2)}`, 'Price']}
            />
            <Area
              type="monotone"
              dataKey="price"
              stroke={getPriceColor()}
              fillOpacity={1}
              fill="url(#colorPrice)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}

