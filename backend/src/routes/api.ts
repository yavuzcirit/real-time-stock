import { Router, Request, Response, NextFunction } from 'express';
import { MarketDataService } from '../services/MarketDataService';
import { CacheService } from '../services/CacheService';
import { AlertService } from '../services/AlertService';
import { AuthService } from '../services/AuthService';

const authService = new AuthService();

const authenticateToken = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Access token required' });
    return;
  }

  try {
    const decoded = authService.verifyToken(token);
    (req as any).userId = decoded.userId;
    next();
  } catch (error) {
    res.status(403).json({ error: 'Invalid or expired token' });
  }
};

export const apiRouter = (
  marketDataService: MarketDataService,
  cacheService: CacheService,
  alertService: AlertService
): Router => {
  const router = Router();

  router.use(authenticateToken);

  router.get('/tickers', (req: Request, res: Response) => {
    const tickers = marketDataService.getAllTickers();
    res.json({ tickers });
  });

  router.get('/tickers/:ticker/price', (req: Request, res: Response) => {
    const { ticker } = req.params;
    const price = marketDataService.getCurrentPrice(ticker.toUpperCase());
    if (!price) {
      return res.status(404).json({ error: 'Ticker not found' });
    }
    res.json(price);
  });

  router.get('/tickers/:ticker/historical', (req: Request, res: Response) => {
    const { ticker } = req.params;
    const hours = parseInt(req.query.hours as string) || 24;
    const historicalData = marketDataService.getHistoricalData(ticker.toUpperCase(), hours);
    res.json(historicalData);
  });

  router.post('/alerts', (req: Request, res: Response) => {
    const userId = (req as any).userId;
    const { ticker, threshold, direction } = req.body;
    if (!ticker || threshold === undefined || !direction) {
      return res.status(400).json({ error: 'Ticker, threshold, and direction are required' });
    }
    alertService.setAlert(userId, ticker.toUpperCase(), threshold, direction);
    res.json({ message: 'Alert set successfully' });
  });

  router.get('/alerts', (req: Request, res: Response) => {
    const userId = (req as any).userId;
    const alerts = alertService.getUserAlerts(userId);
    res.json({ alerts });
  });

  router.delete('/alerts', (req: Request, res: Response) => {
    const userId = (req as any).userId;
    const { ticker, threshold, direction } = req.body;
    if (!ticker || threshold === undefined || !direction) {
      return res.status(400).json({ error: 'Ticker, threshold, and direction are required' });
    }
    alertService.removeAlert(userId, ticker.toUpperCase(), threshold, direction);
    res.json({ message: 'Alert removed successfully' });
  });

  return router;
};

