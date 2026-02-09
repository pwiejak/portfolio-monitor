const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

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

// Fetch stock price from external API
async function fetchStockPrice(symbol, exchange) {
    // For demo purposes, generate mock data
    // In production, integrate with real APIs:
    // - Alpha Vantage (supports US & international)
    // - Twelve Data (supports GPW)
    // - Yahoo Finance API
    
    if (process.env.USE_MOCK_DATA === 'true' || !process.env.STOCK_API_KEY) {
        return generateMockPriceData(symbol);
    }
    
    try {
        // Example: Alpha Vantage API call (you'll need an API key)
        if (exchange === 'US') {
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
        } else if (exchange === 'GPW') {
            // For GPW, you'd use a service like Twelve Data or GPW's own API
            // This is a placeholder
            return generateMockPriceData(symbol);
        }
    } catch (error) {
        console.error('Error fetching stock price:', error.message);
        return generateMockPriceData(symbol);
    }
}

function generateMockPriceData(symbol) {
    // Generate realistic mock data for testing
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
db.initialize().then(() => {
    app.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
        console.log(`📊 API endpoints available at http://localhost:${PORT}/api`);
    });
}).catch(error => {
    console.error('Failed to initialize database:', error);
    process.exit(1);
});
