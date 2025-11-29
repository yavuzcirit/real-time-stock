import { CacheService } from './CacheService';

export interface PriceData {
  ticker: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  timestamp: number;
}

export interface HistoricalData {
  ticker: string;
  data: Array<{
    timestamp: number;
    price: number;
    volume: number;
  }>;
}

type PriceUpdateCallback = (data: PriceData) => void;

export class MarketDataService {
  private subscribers: Map<string, Set<PriceUpdateCallback>> = new Map();
  private intervals: Map<string, NodeJS.Timeout> = new Map();
  private basePrices: Map<string, number> = new Map();
  private isRunning = false;

  constructor(private cacheService: CacheService) {
    this.initializeBasePrices();
  }

  private initializeBasePrices(): void {
    const tickers = ['AAPL', 'TSLA', 'BTCUSD', 'MSFT', 'GOOGL', 'AMZN'];
    tickers.forEach(ticker => {
      const basePrice = this.generateBasePrice(ticker);
      this.basePrices.set(ticker, basePrice);
    });
  }

  private generateBasePrice(ticker: string): number {
    const ranges: Record<string, [number, number]> = {
      AAPL: [150, 200],
      TSLA: [200, 300],
      BTCUSD: [30000, 50000],
      MSFT: [300, 400],
      GOOGL: [100, 150],
      AMZN: [100, 150]
    };
    const [min, max] = ranges[ticker] || [100, 200];
    return Math.random() * (max - min) + min;
  }

  start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.updatePrices();
  }

  private updatePrices(): void {
    this.basePrices.forEach((basePrice, ticker) => {
      const change = (Math.random() - 0.5) * basePrice * 0.02;
      const newPrice = basePrice + change;
      this.basePrices.set(ticker, newPrice);

      const priceData: PriceData = {
        ticker,
        price: Number(newPrice.toFixed(2)),
        change: Number(change.toFixed(2)),
        changePercent: Number(((change / basePrice) * 100).toFixed(2)),
        volume: Math.floor(Math.random() * 1000000) + 100000,
        timestamp: Date.now()
      };

      this.cacheService.set(`price:${ticker}`, priceData, 60);
      this.notifySubscribers(ticker, priceData);
    });

    setTimeout(() => this.updatePrices(), 1000);
  }

  subscribe(ticker: string, callback: PriceUpdateCallback): void {
    if (!this.subscribers.has(ticker)) {
      this.subscribers.set(ticker, new Set());
    }
    this.subscribers.get(ticker)!.add(callback);

    const cached = this.cacheService.get<PriceData>(`price:${ticker}`);
    if (cached) {
      callback(cached);
    }
  }

  unsubscribe(ticker: string, callback: PriceUpdateCallback): void {
    const callbacks = this.subscribers.get(ticker);
    if (callbacks) {
      callbacks.delete(callback);
      if (callbacks.size === 0) {
        this.subscribers.delete(ticker);
      }
    }
  }

  private notifySubscribers(ticker: string, data: PriceData): void {
    const callbacks = this.subscribers.get(ticker);
    if (callbacks) {
      callbacks.forEach(callback => callback(data));
    }
  }

  getCurrentPrice(ticker: string): PriceData | null {
    return this.cacheService.get<PriceData>(`price:${ticker}`) || null;
  }

  getAllTickers(): string[] {
    return Array.from(this.basePrices.keys());
  }

  getHistoricalData(ticker: string, hours: number = 24): HistoricalData {
    const cacheKey = `historical:${ticker}:${hours}`;
    const cached = this.cacheService.get<HistoricalData>(cacheKey);
    if (cached) {
      return cached;
    }

    const basePrice = this.basePrices.get(ticker) || this.generateBasePrice(ticker);
    const data: HistoricalData['data'] = [];
    const now = Date.now();
    const interval = hours * 60 * 60 * 1000 / 100;

    for (let i = 100; i >= 0; i--) {
      const timestamp = now - (i * interval);
      const variation = (Math.random() - 0.5) * basePrice * 0.1;
      const price = basePrice + variation;
      data.push({
        timestamp,
        price: Number(price.toFixed(2)),
        volume: Math.floor(Math.random() * 1000000) + 100000
      });
    }

    const historicalData: HistoricalData = {
      ticker,
      data
    };

    this.cacheService.set(cacheKey, historicalData, 300);
    return historicalData;
  }
}

