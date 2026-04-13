const API_URL = 'http://localhost:3000/api';
let portfolio = [];
let updateInterval;

// Initialize app
async function init() {
    try {
        await loadPortfolio();
        await loadAlerts();
        setConnected(true);
        startUpdates();
    } catch (error) {
        console.error('Initialization error:', error);
        setConnected(false);
        showMessage('Cannot connect to server. Make sure the backend is running on port 3000.', 'error');
    }
}

function setConnected(connected) {
    const indicator = document.getElementById('statusIndicator');
    const text = document.getElementById('statusText');

    if (connected) {
        indicator.className = 'status-indicator connected';
        text.textContent = 'Connected to server';
    } else {
        indicator.className = 'status-indicator disconnected';
        text.textContent = 'Disconnected from server';
    }
}

function showMessage(message, type = 'success') {
    const messageArea = document.getElementById('messageArea');
    const div = document.createElement('div');
    div.className = type;
    div.textContent = message;
    messageArea.appendChild(div);

    setTimeout(() => {
        div.remove();
    }, 5000);
}

async function loadPortfolio() {
    try {
        const response = await fetch(`${API_URL}/portfolio`);
        if (!response.ok) throw new Error('Failed to load portfolio');

        portfolio = await response.json();
        renderPortfolio();
    } catch (error) {
        console.error('Error loading portfolio:', error);
        throw error;
    }
}

async function addStock() {
    const symbol = document.getElementById('tickerInput').value.trim().toUpperCase();
    const exchange = document.getElementById('exchangeSelect').value;
    const button = document.getElementById('addButton');

    if (!symbol) {
        showMessage('Please enter a ticker symbol', 'error');
        return;
    }

    try {
        debugger
        button.disabled = true;
        button.textContent = 'Adding...';

        const response = await fetch(`${API_URL}/portfolio`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ symbol, exchange })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to add stock');
        }

        document.getElementById('tickerInput').value = '';
        showMessage(`Added ${symbol} to portfolio`, 'success');
        await loadPortfolio();

        // Immediately fetch price for new stock
        const newStock = portfolio.find(s => s.symbol === symbol && s.exchange === exchange);
        if (newStock) {
            await updateStock(newStock);
        }
    } catch (error) {
        showMessage(error.message, 'error');
    } finally {
        button.disabled = false;
        button.textContent = 'Add Stock';
    }
}

async function removeStock(id, symbol) {
    if (!confirm(`Remove ${symbol} from portfolio?`)) return;

    try {
        const response = await fetch(`${API_URL}/portfolio/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Failed to remove stock');

        showMessage(`Removed ${symbol} from portfolio`, 'success');
        await loadPortfolio();
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

async function updateStock(stock) {
    try {
        const response = await fetch(`${API_URL}/stock/${stock.symbol}?exchange=${stock.exchange}`);
        if (!response.ok) throw new Error('Failed to fetch stock data');

        const data = await response.json();
        stock.price = data.price;
        stock.change = data.change;
        stock.changePercent = data.changePercent;
        stock.lastUpdate = new Date().toLocaleTimeString();

        // Check for alerts
        const threshold = parseFloat(document.getElementById('thresholdInput').value);
        if (Math.abs(stock.changePercent) >= threshold) {
            await createAlert(stock);
        }

        renderPortfolio();
    } catch (error) {
        console.error(`Error updating ${stock.symbol}:`, error);
    }
}

async function createAlert(stock) {
    try {
        const response = await fetch(`${API_URL}/alerts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                symbol: stock.symbol,
                exchange: stock.exchange,
                changePercent: stock.changePercent,
                price: stock.price
            })
        });

        if (response.ok) {
            await loadAlerts();
        }
    } catch (error) {
        console.error('Error creating alert:', error);
    }
}

async function loadAlerts() {
    try {
        const response = await fetch(`${API_URL}/alerts`);
        if (!response.ok) throw new Error('Failed to load alerts');

        const alerts = await response.json();
        renderAlerts(alerts);
    } catch (error) {
        console.error('Error loading alerts:', error);
    }
}

function renderPortfolio() {
    const container = document.getElementById('portfolio');

    if (portfolio.length === 0) {
        container.innerHTML = '<div class="loading">No stocks in portfolio. Add some above!</div>';
        return;
    }

    container.innerHTML = portfolio.map(stock => {
        const isPositive = stock.change >= 0;
        const threshold = parseFloat(document.getElementById('thresholdInput').value);
        const isAlerting = stock.changePercent && Math.abs(stock.changePercent) >= threshold;

        return `
            <div class="stock-card ${isAlerting ? 'alerting' : ''}">
                <button class="delete-btn" onclick="removeStock(${stock.id}, '${stock.symbol}')">×</button>
                <div class="stock-header">
                    <div class="stock-symbol">${stock.symbol}</div>
                    <div class="exchange-badge">${stock.exchange}</div>
                </div>
                <div class="stock-price">$${stock.price || '---'}</div>
                ${stock.change !== undefined ? `
                    <div class="stock-change ${isPositive ? 'change-positive' : 'change-negative'}">
                        ${isPositive ? '▲' : '▼'}
                        ${Math.abs(stock.change).toFixed(2)} (${stock.changePercent}%)
                    </div>
                ` : '<div class="loading">Loading...</div>'}
                ${stock.lastUpdate ? `
                    <div class="stock-info">
                        Last update: ${stock.lastUpdate}
                    </div>
                ` : ''}
            </div>
        `;
    }).join('');
}

function renderAlerts(alerts) {
    const container = document.getElementById('alertsList');

    if (!alerts || alerts.length === 0) {
        container.innerHTML = '<div class="loading">No alerts yet</div>';
        return;
    }

    container.innerHTML = alerts.map(alert => {
        const date = new Date(alert.created_at);
        const timeString = date.toLocaleTimeString();
        const changeSign = alert.change_percent > 0 ? '+' : '';

        return `
            <div class="alert-item">
                <strong>${alert.symbol} (${alert.exchange})</strong> moved ${changeSign}${alert.change_percent}%
                ${alert.price ? ` to $${alert.price}` : ''}
                <div class="alert-time">${timeString}</div>
            </div>
        `;
    }).join('');
}

function startUpdates() {
    // Initial update
    portfolio.forEach(stock => updateStock(stock));

    // Update every 30 seconds
    if (updateInterval) clearInterval(updateInterval);
    updateInterval = setInterval(() => {
        portfolio.forEach(stock => updateStock(stock));
    }, 30000);
}

// Initialize on page load
init();