import StockCard from './StockCard';

export default function PortfolioGrid({ portfolio, threshold, onRemove }) {
    if (portfolio.length === 0) {
        return (
            <div className="portfolio">
                <div className="loading">No stocks in portfolio. Add some above!</div>
            </div>
        );
    }

    return (
        <div className="portfolio">
            {portfolio.map(stock => (
                <StockCard
                    key={`${stock.symbol}-${stock.exchange}`}
                    stock={stock}
                    threshold={threshold}
                    onRemove={onRemove}
                />
            ))}
        </div>
    );
}
