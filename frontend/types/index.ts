export interface PriceData {
  ticker: string
  price: number
  change: number
  changePercent: number
  volume: number
  timestamp: number
}

export interface HistoricalDataPoint {
  timestamp: number
  price: number
  volume: number
}

