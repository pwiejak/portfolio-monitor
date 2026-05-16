const path = require('path');
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const YahooFinance = require('yahoo-finance2').default;
const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey'] });
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client/dist')));

// API Routes

// Get all stocks in portfolio
app.get('/api/portfolio', async (req, res) => {
    try {
        const stocks = await db.getAllStocks();
        res.json(stocks);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add stock to portfolio
app.post('/api/portfolio', async (req, res) => {
    try {
        const { symbol, exchange } = req.body;

        if (!symbol || !exchange) {
            return res.status(400).json({ error: 'Symbol and exchange are required' });
        }

        try {
            await validateTicker(symbol.toUpperCase(), exchange);
        } catch (validationError) {
            return res.status(400).json({ error: validationError.message });
        }

        const id = await db.addStock(symbol.toUpperCase(), exchange);
        res.json({ id, symbol: symbol.toUpperCase(), exchange });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Remove stock from portfolio
app.delete('/api/portfolio/:id', async (req, res) => {
    try {
        await db.removeStock(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get stock price data
app.get('/api/stock/:symbol', async (req, res) => {
    try {
        const { symbol } = req.params;
        const { exchange } = req.query;

        const priceData = await fetchStockPrice(symbol, exchange);

        // Save price history
        await db.savePriceHistory(symbol, exchange, priceData.price, priceData.change, priceData.changePercent);

        res.json(priceData);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get alerts
app.get('/api/alerts', async (req, res) => {
    try {
        const alerts = await db.getRecentAlerts(20);
        res.json(alerts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create alert
app.post('/api/alerts', async (req, res) => {
    try {
        const { symbol, exchange, changePercent, price } = req.body;
        const id = await db.createAlert(symbol, exchange, changePercent, price);
        res.json({ id, success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get price history for a stock
app.get('/api/history/:symbol', async (req, res) => {
    try {
        const { symbol } = req.params;
        const { exchange, limit } = req.query;
        const history = await db.getPriceHistory(symbol, exchange, limit || 50);
        res.json(history);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Resolve the Yahoo Finance symbol for a GPW ticker.
// Tries SYMBOL.WA first; if that returns no price, searches Yahoo Finance
// for a WSE-listed match (handles cases like CDP→CDR.WA for CD Projekt).
async function resolveGpwYahooSymbol(symbol) {
    const direct = `${symbol.toUpperCase()}.WA`;
    try {
        const q = await yahooFinance.quote(direct);
        if (q && q.regularMarketPrice != null) return direct;
    } catch (_) { /* fall through to search */ }

    const results = await yahooFinance.search(symbol);
    const match = results.quotes?.find(q => q.symbol?.endsWith('.WA'));
    if (match) return match.symbol;

    return null;
}

// Validate that a ticker exists on the given exchange via the real API.
// Throws with a user-friendly message if the symbol is not found.
// Skips validation when USE_MOCK_DATA=true (no real API available).
async function validateTicker(symbol, exchange) {
    if (process.env.USE_MOCK_DATA === 'true') return;

    if (exchange === 'GPW') {
        const yahooSymbol = await resolveGpwYahooSymbol(symbol);
        if (!yahooSymbol) throw new Error(`Ticker "${symbol}" not found on GPW`);

    } else if (exchange === 'US') {
        if (!process.env.STOCK_API_KEY) return; // can't validate without a key
        const response = await axios.get('https://www.alphavantage.co/query', {
            params: { function: 'GLOBAL_QUOTE', symbol, apikey: process.env.STOCK_API_KEY }
        });
        const quote = response.data['Global Quote'];
        if (!quote || !quote['05. price']) throw new Error(`Ticker "${symbol}" not found on US markets`);
    }
}

// Fetch stock price from external API
async function fetchStockPrice(symbol, exchange) {
    if (process.env.USE_MOCK_DATA === 'true') {
        return generateMockPriceData(symbol);
    }

    try {
        if (exchange === 'GPW') {
            // yahoo-finance2 handles auth automatically; resolves GPW→Yahoo Finance ticker mapping
            const yahooSymbol = await resolveGpwYahooSymbol(symbol);
            if (!yahooSymbol) throw new Error(`No Yahoo Finance listing found for "${symbol}" on GPW`);
            const quote = await yahooFinance.quote(yahooSymbol);
            if (!quote || quote.regularMarketPrice == null) throw new Error('Invalid data from Yahoo Finance');

            const close = quote.regularMarketPrice;
            const open = quote.regularMarketOpen ?? quote.regularMarketPreviousClose ?? close;
            const change = parseFloat((close - open).toFixed(2));
            const changePercent = parseFloat(((change / open) * 100).toFixed(2));

            return { price: close, change, changePercent };

        } else if (exchange === 'US') {
            if (!process.env.STOCK_API_KEY) return generateMockPriceData(symbol);

            // Alpha Vantage - requires STOCK_API_KEY
            const response = await axios.get('https://www.alphavantage.co/query', {
                params: {
                    function: 'GLOBAL_QUOTE',
                    symbol: symbol,
                    apikey: process.env.STOCK_API_KEY
                }
            });

            const quote = response.data['Global Quote'];
            return {
                price: parseFloat(quote['05. price']),
                change: parseFloat(quote['09. change']),
                changePercent: parseFloat(quote['10. change percent'].replace('%', ''))
            };
        }
    } catch (error) {
        console.error('Error fetching stock price:', error.message);
        return generateMockPriceData(symbol);
    }

    return generateMockPriceData(symbol);
}

function generateMockPriceData(symbol) {
    const basePrice = 50 + Math.random() * 500;
    const changePercent = (Math.random() - 0.5) * 8; // -4% to +4%
    const change = basePrice * (changePercent / 100);

    return {
        price: parseFloat((basePrice + change).toFixed(2)),
        change: parseFloat(change.toFixed(2)),
        changePercent: parseFloat(changePercent.toFixed(2))
    };
}

// Initialize database and start server
try {
    db.initialize();
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
        console.log(`API endpoints available at http://localhost:${PORT}/api`);
    });
} catch (error) {
    console.error('Failed to initialize database:', error);
    process.exit(1);
}
