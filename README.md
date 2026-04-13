# Portfolio Monitor

Real-time stock portfolio monitoring system with alerts for significant price changes.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

## Quick Links

- 📖 [Setup Instructions](#setup-instructions)
- 🚀 [Deployment Guide](DEPLOYMENT.md)
- 🤝 [Contributing](CONTRIBUTING.md)
- 📋 [API Documentation](#api-endpoints)

## Features

- 📊 Track stocks from NASDAQ, NYSE, and Polish GPW
- 🔄 Real-time price updates (every 30 seconds)
- 🔔 Customizable alerts for significant price changes
- 💾 SQLite database for persistent storage
- 📈 Price history tracking
- 🎨 Modern, responsive UI built with React
- 🚀 Easy deployment to Render, Railway, or Fly.io
- 🔄 GitHub Actions CI/CD pipeline

## Project Structure

```
portfolio-monitor/
├── api/
│   ├── server.js          # Express API server
│   └── database.js        # SQLite database operations
├── client/
│   ├── src/
│   │   ├── App.jsx        # Root React component
│   │   ├── App.css        # Styles
│   │   ├── api.js         # API client functions
│   │   └── components/    # React components
│   ├── index.html
│   └── vite.config.js     # Vite config (dev proxy to Express)
├── package.json
├── .env                   # Configuration
└── portfolio.db           # SQLite database (created on first run)
```

## Setup Instructions

### 1. Install Dependencies

Install backend dependencies:
```bash
npm install
```

Install frontend dependencies:
```bash
cd client && npm install
```

### 2. Configure Environment

Edit the `.env` file:

```env
PORT=3000
USE_MOCK_DATA=false
STOCK_API_KEY=your_alpha_vantage_key  # Required for US stocks only
```

### 3. Run in Development

Start the Express backend (terminal 1):
```bash
npm run dev
```

Start the React frontend with hot reload (terminal 2):
```bash
cd client && npm run dev
```

Open `http://localhost:5173` in your browser.

### 4. Run in Production

Build the React frontend:
```bash
npm run build
```

Start the server (serves the built frontend at `/`):
```bash
npm start
```

Open `http://localhost:3000` in your browser.

## Data Sources

### GPW (Polish Exchange) — no API key required

Prices are fetched live from [Stooq](https://stooq.com/) for free. Just add a stock with the GPW exchange selected and it works out of the box.

### US Stocks (NASDAQ / NYSE)

Prices are fetched from [Alpha Vantage](https://www.alphavantage.co/).

1. Get a free API key: https://www.alphavantage.co/support/#api-key (25 requests/day on free tier)
2. Set `STOCK_API_KEY=your_key` in `.env`
3. Set `USE_MOCK_DATA=false`

Without a key, US stocks will return mock data.

## API Endpoints

### Portfolio Management
- `GET /api/portfolio` — Get all stocks in portfolio
- `POST /api/portfolio` — Add stock (validates ticker against the real API before saving)
  ```json
  { "symbol": "AAPL", "exchange": "US" }
  ```
- `DELETE /api/portfolio/:id` — Remove stock from portfolio

### Stock Data
- `GET /api/stock/:symbol?exchange=US` — Get current stock price

### Alerts
- `GET /api/alerts` — Get recent alerts
- `POST /api/alerts` — Create new alert

### Price History
- `GET /api/history/:symbol?exchange=US&limit=50` — Get price history

## Database Schema

### portfolio
- `id` — Primary key
- `symbol` — Stock ticker symbol
- `exchange` — Exchange (`US` or `GPW`)
- `created_at` — Timestamp

### price_history
- `id` — Primary key
- `symbol`, `exchange`
- `price` — Recorded price
- `change_amount` — Absolute price change
- `change_percent` — Percentage change
- `timestamp` — When recorded

### alerts
- `id` — Primary key
- `symbol`, `exchange`
- `change_percent` — Percentage change that triggered the alert
- `price` — Price at time of alert
- `created_at` — Timestamp

## Usage

1. **Add Stocks**: Enter a ticker symbol, select the exchange, click "Add Stock" — the ticker is validated against the real API before being saved
2. **Monitor**: Prices update automatically every 30 seconds
3. **Set Alerts**: Adjust the threshold percentage in the controls panel
4. **View Alerts**: Triggered alerts are shown in the alerts panel
5. **Remove Stocks**: Click the × button on any stock card

## Tech Stack

- **Backend**: Node.js, Express (`api/`)
- **Frontend**: React, Vite (`client/`)
- **Database**: SQLite (better-sqlite3)
- **Stock data**: Stooq (GPW, free), Alpha Vantage (US)
- **Deployment**: Render, Railway, or Fly.io
- **CI/CD**: GitHub Actions

## Getting Started

### Prerequisites
- Node.js 18+
- npm
- Git

### Local Development

1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/portfolio-monitor.git
cd portfolio-monitor
```

2. Install dependencies
```bash
npm install && cd client && npm install && cd ..
```

3. Configure environment
```bash
cp .env.example .env
# Edit .env with your settings
```

4. Start backend + frontend
```bash
# Terminal 1
npm run dev

# Terminal 2
cd client && npm run dev
```

5. Open `http://localhost:5173`

### Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions on:
- Setting up GitHub repository
- Deploying to Render (recommended)
- Deploying to Railway or Fly.io
- Configuring CI/CD pipelines
- Setting up custom domains

## Future Enhancements

- [ ] Charts and graphs for price history
- [ ] Email/SMS notifications for alerts
- [ ] Multiple portfolios
- [ ] Portfolio performance analytics
- [ ] WebSocket for real-time updates
- [ ] Mobile app
- [ ] Export data to CSV/Excel
- [ ] Support for more exchanges (LSE, TSE, etc.)
- [ ] Dark mode toggle
- [ ] Portfolio sharing

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

- 📧 Open an issue for bug reports or feature requests
- 💬 Discussions tab for questions and ideas
- ⭐ Star this repo if you find it useful!

## Acknowledgments

- Stock data: [Stooq](https://stooq.com/) (GPW), [Alpha Vantage](https://www.alphavantage.co/) (US)
- UI built with React + Vite

---

Made with ❤️ for stock market enthusiasts
