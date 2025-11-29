# Real-Time Trading Dashboard

A full-stack real-time trading dashboard application that displays live ticker prices and interactive charts for selected financial instruments.

## Project Overview

This project consists of a microservices-based architecture with:

- **Backend Service**: Node.js + TypeScript + Express + Socket.io
- **Frontend Dashboard**: Next.js + React + TypeScript
- **Real-time Communication**: WebSocket via Socket.io
- **Charts**: Recharts for data visualization
- **Authentication**: JWT-based authentication
- **Caching**: In-memory caching for historical data
- **Alerting**: Price threshold alerts
- **Containerization**: Docker support
- **Orchestration**: Kubernetes manifests

## Architecture

### Backend Service

The backend is a Node.js microservice that:

- Simulates real-time market data feed
- Streams price updates via WebSocket
- Provides RESTful API endpoints
- Implements JWT authentication
- Caches historical data
- Manages price alerts

**Key Services:**
- `MarketDataService`: Generates and manages real-time price data
- `AuthService`: Handles user authentication and JWT tokens
- `CacheService`: Provides in-memory caching for performance
- `AlertService`: Manages price threshold alerts

### Frontend Dashboard

The frontend is a Next.js application that:

- Displays live ticker prices in real-time
- Shows interactive charts using Recharts
- Allows users to switch between tickers
- Supports price alerts
- Provides responsive UI

**Key Components:**
- `Dashboard`: Main dashboard component
- `TickerList`: List of available tickers with live prices
- `PriceChart`: Real-time price chart visualization
- `AlertPanel`: Price alert management
- `LoginForm`: User authentication

## Features

### Core Features

1. **Real-Time Price Updates**: Live price streaming via WebSocket
2. **Interactive Charts**: Historical and real-time price visualization
3. **Ticker Selection**: Switch between multiple financial instruments
4. **RESTful API**: Complete API for ticker data and alerts

### Bonus Features

1. **User Authentication**: JWT-based authentication with login/register
2. **Caching**: In-memory caching for historical data (5-minute TTL)
3. **Price Alerts**: Set alerts for price thresholds (above/below)
4. **Kubernetes Deployment**: Complete K8s manifests for production deployment

## Project Structure

```
real-time-stock/
├── backend/
│   ├── src/
│   │   ├── services/
│   │   │   ├── MarketDataService.ts
│   │   │   ├── AuthService.ts
│   │   │   ├── CacheService.ts
│   │   │   └── AlertService.ts
│   │   ├── routes/
│   │   │   ├── api.ts
│   │   │   └── auth.ts
│   │   ├── __tests__/
│   │   └── index.ts
│   ├── package.json
│   ├── tsconfig.json
│   ├── jest.config.js
│   └── Dockerfile
├── frontend/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── Dashboard.tsx
│   │   ├── TickerList.tsx
│   │   ├── PriceChart.tsx
│   │   ├── AlertPanel.tsx
│   │   └── LoginForm.tsx
│   ├── contexts/
│   │   ├── AuthContext.tsx
│   │   └── SocketContext.tsx
│   ├── types/
│   │   └── index.ts
│   ├── package.json
│   ├── tsconfig.json
│   ├── next.config.js
│   └── Dockerfile
├── kubernetes/
│   ├── backend-deployment.yaml
│   ├── frontend-deployment.yaml
│   └── secrets.yaml
├── docker-compose.yml
└── README.md
```

## Prerequisites

- Node.js 20+
- npm or yarn
- Docker (optional, for containerization)
- Kubernetes cluster (optional, for K8s deployment)

## Quick Start

**Default Test Credentials:**
- Username: `admin` / Password: `password`
- Username: `user` / Password: `password`

Or register a new account through the login form.

## Installation & Setup

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd real-time-stock
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   npm run build
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   ```

4. **Environment Variables**

   Create `backend/.env`:
   ```
   PORT=3001
   JWT_SECRET=your-secret-key-change-in-production
   FRONTEND_URL=http://localhost:3000
   ```

   Create `frontend/.env.local`:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:3001
   ```

### Running the Application

1. **Start Backend**
   ```bash
   cd backend
   npm run dev
   ```
   Backend will run on `http://localhost:3001`

2. **Start Frontend**
   ```bash
   cd frontend
   npm run dev
   ```
   Frontend will run on `http://localhost:3000`

### Docker Deployment

1. **Build and run with Docker Compose**
   ```bash
   docker-compose up --build
   ```

2. **Access the application**
   - Frontend: `http://localhost:3000`
   - Backend API: `http://localhost:3001`

### Kubernetes Deployment

1. **Create secrets**
   ```bash
   kubectl apply -f kubernetes/secrets.yaml
   ```

2. **Deploy backend**
   ```bash
   kubectl apply -f kubernetes/backend-deployment.yaml
   ```

3. **Deploy frontend**
   ```bash
   kubectl apply -f kubernetes/frontend-deployment.yaml
   ```

4. **Get service URLs**
   ```bash
   kubectl get services
   ```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login and get JWT token

### Tickers

- `GET /api/tickers` - Get all available tickers (requires auth)
- `GET /api/tickers/:ticker/price` - Get current price for a ticker (requires auth)
- `GET /api/tickers/:ticker/historical?hours=24` - Get historical data (requires auth)

### Alerts

- `POST /api/alerts` - Set a price alert (requires auth)
- `GET /api/alerts` - Get user's alerts (requires auth)
- `DELETE /api/alerts` - Remove an alert (requires auth)

### WebSocket Events

- `subscribe` - Subscribe to price updates for a ticker
- `unsubscribe` - Unsubscribe from price updates
- `setAlert` - Set a price alert via WebSocket
- `priceUpdate` - Receive real-time price updates
- `alertTriggered` - Receive alert notifications

## Testing

### Backend Tests

```bash
cd backend
npm test
```

### Test Coverage

```bash
cd backend
npm run test:coverage
```

## Assumptions & Trade-offs

### Assumptions

1. **Mock Data**: Market data is simulated rather than connected to a real data feed
2. **In-Memory Storage**: User data and alerts are stored in memory (not persistent)
3. **Single Instance**: WebSocket connections are not shared across multiple backend instances
4. **Authentication**: Mock authentication without database persistence

### Trade-offs

1. **Caching Strategy**: 5-minute TTL for historical data balances freshness and performance
2. **Real-time Updates**: 1-second update interval provides good UX without overwhelming the client
3. **Alert Monitoring**: 2-second check interval for alerts balances responsiveness and resource usage
4. **No Database**: Chosen for simplicity; production would require persistent storage

## Production Considerations

For production deployment, consider:

1. **Database**: Replace in-memory storage with PostgreSQL/MongoDB
2. **Redis**: Use Redis for distributed caching and WebSocket session management
3. **Message Queue**: Use RabbitMQ/Kafka for reliable message delivery
4. **Monitoring**: Add Prometheus metrics and Grafana dashboards
5. **Logging**: Implement structured logging with ELK stack
6. **Security**: Add rate limiting, input validation, and HTTPS
7. **Scaling**: Implement horizontal scaling with load balancers
8. **CI/CD**: Set up automated testing and deployment pipelines

## License


   - Username: `admin`
   - Password: `password`
   