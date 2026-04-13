export default function StockCard({ stock, threshold, onRemove }) {
    const isPositive = stock.change >= 0;
    const isAlerting = stock.changePercent != null && Math.abs(stock.changePercent) >= threshold;

    return (
        <div className={`stock-card ${isAlerting ? 'alerting' : ''}`}>
            <button
                className="delete-btn"
                onClick={() => onRemove(stock.id, stock.symbol)}
                title={`Remove ${stock.symbol}`}
            >
                ×
            </button>
            <div className="stock-header">
                <div className="stock-symbol">{stock.symbol}</div>
                <div className="exchange-badge">{stock.exchange}</div>
            </div>
            <div className="stock-price">
                ${stock.price != null ? stock.price : '---'}
            </div>
            {stock.change != null ? (
                <div className={`stock-change ${isPositive ? 'change-positive' : 'change-negative'}`}>
                    {isPositive ? '▲' : '▼'}{' '}
                    {Math.abs(stock.change).toFixed(2)} ({stock.changePercent}%)
                </div>
            ) : (
                <div className="loading">Loading...</div>
            )}
            {stock.lastUpdate && (
                <div className="stock-info">Last update: {stock.lastUpdate}</div>
            )}
        </div>
    );
}
