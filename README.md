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
- 🎨 Modern, responsive UI
- 🚀 Easy deployment to Render, Railway, or Fly.io
- 🔄 GitHub Actions CI/CD pipeline

## Project Structure

```
portfolio-monitor/
├── server.js           # Express API server
├── database.js         # SQLite database operations
├── package.json        # Dependencies
├── .env               # Configuration
├── public/
│   └── index.html     # Frontend UI
└── portfolio.db       # SQLite database (created on first run)
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Edit the `.env` file:

```env
PORT=3000
USE_MOCK_DATA=true          # Set to false when using real APIs
STOCK_API_KEY=your_key_here # Optional: for real stock data
```

### 3. Start the Server

```bash
npm start
```

Or for development with auto-restart:

```bash
npm run dev
```

The server will start on `http://localhost:3000`

### 4. Open the App

Open your browser and navigate to:
```
http://localhost:3000
```

## API Endpoints

### Portfolio Management
- `GET /api/portfolio` - Get all stocks in portfolio
- `POST /api/portfolio` - Add stock to portfolio
  ```json
  { "symbol": "AAPL", "exchange": "US" }
  ```
- `DELETE /api/portfolio/:id` - Remove stock from portfolio

### Stock Data
- `GET /api/stock/:symbol?exchange=US` - Get current stock price

### Alerts
- `GET /api/alerts` - Get recent alerts
- `POST /api/alerts` - Create new alert

### Price History
- `GET /api/history/:symbol?exchange=US&limit=50` - Get price history

## Database Schema

### portfolio
- `id` - Primary key
- `symbol` - Stock ticker symbol
- `exchange` - Exchange (US or GPW)
- `created_at` - Timestamp

### price_history
- `id` - Primary key
- `symbol` - Stock ticker symbol
- `exchange` - Exchange
- `price` - Current price
- `change_amount` - Price change
- `change_percent` - Percentage change
- `timestamp` - When price was recorded

### alerts
- `id` - Primary key
- `symbol` - Stock ticker symbol
- `exchange` - Exchange
- `change_percent` - Percentage change that triggered alert
- `price` - Price at time of alert
- `created_at` - When alert was created

## Integrating Real Stock Data

Currently using mock data. To integrate real APIs:

### For US Stocks (NASDAQ/NYSE)

1. **Alpha Vantage** (Free tier: 25 requests/day)
   - Get API key: https://www.alphavantage.co/support/#api-key
   - Update `.env`: `STOCK_API_KEY=your_key`
   - Set `USE_MOCK_DATA=false`

2. **Twelve Data** (Free tier: 800 requests/day)
   - Register at: https://twelvedata.com/

### For Polish GPW Stocks

1. **Twelve Data** - Supports international markets including GPW
2. **Stooq** - Free Polish market data
   - API: https://stooq.com/

### Example Integration (server.js)

```javascript
// Already set up in server.js - just add your API key!
async function fetchStockPrice(symbol, exchange) {
    if (exchange === 'US') {
        const response = await axios.get('https://www.alphavantage.co/query', {
            params: {
                function: 'GLOBAL_QUOTE',
                symbol: symbol,
                apikey: process.env.STOCK_API_KEY
            }
        });
        // Parse and return data
    }
}
```

## Usage

1. **Add Stocks**: Enter ticker symbol and select exchange, click "Add Stock"
2. **Monitor**: Prices update automatically every 30 seconds
3. **Set Alerts**: Adjust the threshold percentage in the controls
4. **View History**: Alerts are saved and displayed in the alerts section
5. **Remove Stocks**: Click the × button on any stock card

## Tech Stack

- **Backend**: Node.js, Express
- **Database**: SQLite3
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **APIs**: Alpha Vantage, Twelve Data (optional)
- **Deployment**: Render, Railway, or Fly.io
- **CI/CD**: GitHub Actions

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Git

### Local Development

1. **Clone the repository**
```bash
git clone https://github.com/YOUR_USERNAME/portfolio-monitor.git
cd portfolio-monitor
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your settings
```

4. **Start the server**
```bash
npm start
```

5. **Open the app**
```
http://localhost:3000
```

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

- Stock data APIs: Alpha Vantage, Twelve Data
- UI inspiration: Modern dashboard designs
- Community contributors

---

Made with ❤️ for stock market enthusiasts
