import { useState, useEffect, useRef, useCallback } from 'react';
import './App.css';
import { getPortfolio, addStock, removeStock, getStockPrice, getAlerts, createAlert } from './api';
import Header from './components/Header';
import MessageArea from './components/MessageArea';
import AddStockForm from './components/AddStockForm';
import PortfolioGrid from './components/PortfolioGrid';
import AlertsPanel from './components/AlertsPanel';

export default function App() {
    const [portfolio, setPortfolio] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [threshold, setThreshold] = useState(3);
    const [connected, setConnected] = useState(false);
    const [messages, setMessages] = useState([]);
    const intervalRef = useRef(null);
    const thresholdRef = useRef(threshold);

    // Keep thresholdRef in sync so the polling closure always reads the latest value
    useEffect(() => { thresholdRef.current = threshold; }, [threshold]);

    function showMessage(text, type = 'success') {
        const id = Date.now();
        setMessages(prev => [...prev, { id, text, type }]);
        setTimeout(() => setMessages(prev => prev.filter(m => m.id !== id)), 5000);
    }

    const loadAlerts = useCallback(async () => {
        try {
            const data = await getAlerts();
            setAlerts(data);
        } catch (err) {
            console.error('Error loading alerts:', err);
        }
    }, []);

    const updateStock = useCallback(async (stock) => {
        try {
            const data = await getStockPrice(stock.symbol, stock.exchange);
            const updated = {
                ...stock,
                price: data.price,
                change: data.change,
                changePercent: data.changePercent,
                lastUpdate: new Date().toLocaleTimeString()
            };

            setPortfolio(prev => prev.map(s =>
                s.id === stock.id ? updated : s
            ));

            if (Math.abs(data.changePercent) >= thresholdRef.current) {
                await createAlert({
                    symbol: stock.symbol,
                    exchange: stock.exchange,
                    changePercent: data.changePercent,
                    price: data.price
                });
                await loadAlerts();
            }
        } catch (err) {
            console.error(`Error updating ${stock.symbol}:`, err);
        }
    }, [loadAlerts]);

    const loadPortfolio = useCallback(async () => {
        const data = await getPortfolio();
        setPortfolio(data);
        return data;
    }, []);

    function startPolling(stocks) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        stocks.forEach(s => updateStock(s));
        intervalRef.current = setInterval(() => {
            setPortfolio(current => {
                current.forEach(s => updateStock(s));
                return current;
            });
        }, 30000);
    }

    // Initialise on mount
    useEffect(() => {
        async function init() {
            try {
                const [stocks] = await Promise.all([loadPortfolio(), loadAlerts()]);
                setConnected(true);
                startPolling(stocks);
            } catch (err) {
                console.error('Init error:', err);
                setConnected(false);
                showMessage('Cannot connect to server. Make sure the backend is running on port 3000.', 'error');
            }
        }
        init();
        return () => clearInterval(intervalRef.current);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    async function handleAdd(symbol, exchange) {
        try {
            const res = await addStock(symbol, exchange);
            if (!res.ok) {
                const err = await res.json();
                showMessage(err.error || 'Failed to add stock', 'error');
                return;
            }
            showMessage(`Added ${symbol} to portfolio`, 'success');
            const stocks = await loadPortfolio();
            const newStock = stocks.find(s => s.symbol === symbol && s.exchange === exchange);
            if (newStock) await updateStock(newStock);
        } catch (err) {
            showMessage(err.message, 'error');
        }
    }

    async function handleRemove(id, symbol) {
        if (!confirm(`Remove ${symbol} from portfolio?`)) return;
        try {
            const res = await removeStock(id);
            if (!res.ok) throw new Error('Failed to remove stock');
            showMessage(`Removed ${symbol} from portfolio`, 'success');
            await loadPortfolio();
        } catch (err) {
            showMessage(err.message, 'error');
        }
    }

    return (
        <div className="container">
            <Header connected={connected} />
            <MessageArea messages={messages} />
            <AddStockForm
                threshold={threshold}
                onThresholdChange={setThreshold}
                onAdd={handleAdd}
            />
            <PortfolioGrid
                portfolio={portfolio}
                threshold={threshold}
                onRemove={handleRemove}
            />
            <AlertsPanel alerts={alerts} />
        </div>
    );
}
