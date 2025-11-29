import { Server } from 'socket.io';
import { MarketDataService, PriceData } from './MarketDataService';

interface Alert {
  userId: string;
  ticker: string;
  threshold: number;
  direction: 'above' | 'below';
  triggered: boolean;
}

export class AlertService {
  private alerts: Map<string, Alert[]> = new Map();
  private priceCheckInterval: NodeJS.Timeout | null = null;

  constructor(private io: Server, private marketDataService: MarketDataService) {
    this.startPriceMonitoring();
  }

  async setAlert(userId: string, ticker: string, threshold: number, direction: 'above' | 'below'): Promise<void> {
    const alertId = `${userId}:${ticker}:${threshold}:${direction}`;
    const alert: Alert = {
      userId,
      ticker,
      threshold,
      direction,
      triggered: false
    };

    if (!this.alerts.has(userId)) {
      this.alerts.set(userId, []);
    }

    const userAlerts = this.alerts.get(userId)!;
    const existingIndex = userAlerts.findIndex(
      a => a.ticker === ticker && a.threshold === threshold && a.direction === direction
    );

    if (existingIndex >= 0) {
      userAlerts[existingIndex] = alert;
    } else {
      userAlerts.push(alert);
    }
  }

  removeAlert(userId: string, ticker: string, threshold: number, direction: 'above' | 'below'): void {
    const userAlerts = this.alerts.get(userId);
    if (!userAlerts) return;

    const index = userAlerts.findIndex(
      a => a.ticker === ticker && a.threshold === threshold && a.direction === direction
    );

    if (index >= 0) {
      userAlerts.splice(index, 1);
    }
  }

  getUserAlerts(userId: string): Alert[] {
    return this.alerts.get(userId) || [];
  }

  private startPriceMonitoring(): void {
    this.priceCheckInterval = setInterval(() => {
      this.checkAlerts();
    }, 2000);
  }

  private async checkAlerts(): Promise<void> {
    for (const [userId, alerts] of this.alerts.entries()) {
      for (const alert of alerts) {
        if (alert.triggered) continue;

        const priceData = await this.getCurrentPrice(alert.ticker);
        if (!priceData) continue;

        const shouldTrigger =
          (alert.direction === 'above' && priceData.price >= alert.threshold) ||
          (alert.direction === 'below' && priceData.price <= alert.threshold);

        if (shouldTrigger) {
          alert.triggered = true;
          this.io.to(`user:${userId}`).emit('alertTriggered', {
            ticker: alert.ticker,
            price: priceData.price,
            threshold: alert.threshold,
            direction: alert.direction
          });
        }
      }
    }
  }

  private async getCurrentPrice(ticker: string): Promise<PriceData | null> {
    return this.marketDataService.getCurrentPrice(ticker);
  }

  stop(): void {
    if (this.priceCheckInterval) {
      clearInterval(this.priceCheckInterval);
      this.priceCheckInterval = null;
    }
  }
}

