# Quick Start Guide

## Prerequisites
- Node.js 20+ installed
- npm installed

## Installation

Dependencies have been installed. You're ready to run!

## Running the Application

### Option 1: Using Scripts (Recommended)

**Terminal 1 - Backend:**
```bash
./start-backend.sh
```
Or manually:
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
./start-frontend.sh
```
Or manually:
```bash
cd frontend
npm run dev
```

### Option 2: Using Docker Compose

```bash
docker-compose up --build
```

## Access the Application

1. Open your browser to: `http://localhost:3000`
2. Login with:
   - Username: `admin`
   - Password: `password`
   
   OR register a new account

## Default Test Accounts

- **admin** / **password**
- **user** / **password**

## Available Tickers

- AAPL (Apple)
- TSLA (Tesla)
- BTCUSD (Bitcoin)
- MSFT (Microsoft)
- GOOGL (Google)
- AMZN (Amazon)

## Features to Try

1. **View Live Prices**: Prices update every second
2. **Switch Tickers**: Click on different tickers in the left panel
3. **View Charts**: See historical and real-time price charts
4. **Set Alerts**: Set price alerts for thresholds (above/below)
5. **Real-time Updates**: Watch prices update in real-time via WebSocket

## Troubleshooting

### Backend won't start
- Check if port 3001 is available
- Verify `.env` file exists in `backend/` directory (optional, defaults work)

### Frontend won't start
- Check if port 3000 is available
- Verify backend is running first

### Can't connect to WebSocket
- Ensure backend is running on port 3001
- Check browser console for errors
- Verify CORS settings in backend

### Authentication issues
- Try registering a new account
- Clear browser localStorage and try again

## Testing

Run backend tests:
```bash
cd backend
npm test
```

## Production Build

**Backend:**
```bash
cd backend
npm run build
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm start
```

