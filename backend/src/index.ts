import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { MarketDataService } from './services/MarketDataService';
import { AuthService } from './services/AuthService';
import { CacheService } from './services/CacheService';
import { AlertService } from './services/AlertService';
import { apiRouter } from './routes/api';
import { authRouter } from './routes/auth';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

const cacheService = new CacheService();
const marketDataService = new MarketDataService(cacheService);
const authService = new AuthService();
const alertService = new AlertService(io, marketDataService);

app.use('/api/auth', authRouter(authService));
app.use('/api', apiRouter(marketDataService, cacheService, alertService));

const connectedClients = new Map<string, Set<string>>();

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error('Authentication error'));
  }
  try {
    const decoded = authService.verifyToken(token);
    socket.data.userId = decoded.userId;
    next();
  } catch (error) {
    next(new Error('Authentication error'));
  }
});

io.on('connection', (socket) => {
  const userId = socket.data.userId;
  if (!connectedClients.has(userId)) {
    connectedClients.set(userId, new Set());
  }
  connectedClients.get(userId)!.add(socket.id);

  socket.on('subscribe', (ticker: string) => {
    socket.join(`ticker:${ticker}`);
    marketDataService.subscribe(ticker, (data) => {
      io.to(`ticker:${ticker}`).emit('priceUpdate', data);
    });
  });

  socket.on('unsubscribe', (ticker: string) => {
    socket.leave(`ticker:${ticker}`);
  });

  socket.on('setAlert', async (data: { ticker: string; threshold: number; direction: 'above' | 'below' }) => {
    await alertService.setAlert(userId, data.ticker, data.threshold, data.direction);
  });

  socket.on('disconnect', () => {
    const userSockets = connectedClients.get(userId);
    if (userSockets) {
      userSockets.delete(socket.id);
      if (userSockets.size === 0) {
        connectedClients.delete(userId);
      }
    }
  });
});

marketDataService.start();

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

