import { MarketDataService } from '../services/MarketDataService';
import { CacheService } from '../services/CacheService';

describe('MarketDataService', () => {
  let marketDataService: MarketDataService;
  let cacheService: CacheService;

  beforeEach(() => {
    cacheService = new CacheService();
    marketDataService = new MarketDataService(cacheService);
  });

  test('should return all tickers', () => {
    const tickers = marketDataService.getAllTickers();
    expect(tickers.length).toBeGreaterThan(0);
    expect(tickers).toContain('AAPL');
    expect(tickers).toContain('TSLA');
  });

  test('should get historical data for a ticker', () => {
    const historicalData = marketDataService.getHistoricalData('AAPL', 24);
    expect(historicalData.ticker).toBe('AAPL');
    expect(historicalData.data.length).toBeGreaterThan(0);
    expect(historicalData.data[0]).toHaveProperty('timestamp');
    expect(historicalData.data[0]).toHaveProperty('price');
    expect(historicalData.data[0]).toHaveProperty('volume');
  });

  test('should subscribe to price updates', (done) => {
    const callback = jest.fn();
    marketDataService.subscribe('AAPL', callback);
    marketDataService.start();

    setTimeout(() => {
      expect(callback).toHaveBeenCalled();
      const callArgs = callback.mock.calls[0][0];
      expect(callArgs).toHaveProperty('ticker', 'AAPL');
      expect(callArgs).toHaveProperty('price');
      expect(callArgs).toHaveProperty('change');
      expect(callArgs).toHaveProperty('changePercent');
      done();
    }, 1500);
  });

  test('should cache current price', () => {
    marketDataService.start();
    setTimeout(() => {
      const price = marketDataService.getCurrentPrice('AAPL');
      expect(price).not.toBeNull();
      expect(price?.ticker).toBe('AAPL');
    }, 1500);
  });
});

