'use client'

import { PriceData } from '@/types'

interface TickerListProps {
  tickers: string[]
  selectedTicker: string
  onSelectTicker: (ticker: string) => void
  priceData: Map<string, PriceData>
}

export default function TickerList({
  tickers,
  selectedTicker,
  onSelectTicker,
  priceData,
}: TickerListProps) {
  const getPriceColor = (changePercent: number) => {
    if (changePercent > 0) return '#2ecc71'
    if (changePercent < 0) return '#e74c3c'
    return '#95a5a6'
  }

  return (
    <div
      style={{
        backgroundColor: '#1a1f3a',
        borderRadius: '10px',
        padding: '20px',
        height: 'fit-content',
      }}
    >
      <h2 style={{ marginBottom: '20px', fontSize: '20px', fontWeight: 'bold' }}>Tickers</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {tickers.map((ticker) => {
          const price = priceData.get(ticker)
          return (
            <div
              key={ticker}
              onClick={() => onSelectTicker(ticker)}
              style={{
                padding: '15px',
                backgroundColor: selectedTicker === ticker ? '#667eea' : '#0f1419',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                border: selectedTicker === ticker ? '2px solid #667eea' : '2px solid transparent',
              }}
              onMouseEnter={(e) => {
                if (selectedTicker !== ticker) {
                  e.currentTarget.style.backgroundColor = '#1e2338'
                }
              }}
              onMouseLeave={(e) => {
                if (selectedTicker !== ticker) {
                  e.currentTarget.style.backgroundColor = '#0f1419'
                }
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '5px' }}>
                    {ticker}
                  </div>
                  {price && (
                    <div style={{ fontSize: '14px', color: '#b0b0b0' }}>
                      Vol: {price.volume.toLocaleString()}
                    </div>
                  )}
                </div>
                {price && (
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '5px' }}>
                      ${price.price.toFixed(2)}
                    </div>
                    <div
                      style={{
                        fontSize: '14px',
                        color: getPriceColor(price.changePercent),
                        fontWeight: 'bold',
                      }}
                    >
                      {price.changePercent > 0 ? '+' : ''}
                      {price.changePercent.toFixed(2)}%
                    </div>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

