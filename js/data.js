/* =====================================================
   Quantum Trade Platform - Data Module
   S&P 500 constituents, real/demo wallets, booked orders,
   completed orders history, user profile & customer support
   ===================================================== */

const StockData = {
    // Wallet State (Real vs Demo)
    wallets: {
        active: 'demo', // 'real' or 'demo'
        realBalance: 25480.00,
        demoBalance: 500000.00,
        currency: 'USD'
    },

    // User Profile
    userProfile: {
        name: 'Nirnaya Mula',
        initials: 'NM',
        email: '2303a51060@sru.edu.in',
        phone: '+91 98765 43210',
        university: 'SR University, Warangal',
        department: 'Dept. of Computer Science & Engineering',
        memberSince: 'October 2024',
        kycStatus: 'VERIFIED',
        panNumber: 'ABCDE1234F',
        dematId: 'QT-889201948',
        linkedBanks: [
            { bank: 'HDFC Bank Ltd.', accNo: '•••• •••• 4892', type: 'Primary Salary / Savings', verified: true, ifsc: 'HDFC0001234' },
            { bank: 'State Bank of India', accNo: '•••• •••• 9012', type: 'Secondary Trading Account', verified: true, ifsc: 'SBIN0004567' }
        ]
    },

    // S&P 500 Stocks with Quantum Trade metadata
    stocks: {
        AAPL: { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology', price: 178.56, change: 2.34, changePct: 1.33, volume: '52.3M', marketCap: '$2.78T', pe: 28.45, high52: 199.62, low52: 124.17, avgCost: 145.20, shares: 120, avqrlScore: 87.3, signal: 'Strong Buy', initial: 'A', color: '#00d09c' },
        NVDA: { symbol: 'NVDA', name: 'NVIDIA Corporation', sector: 'Technology', price: 903.56, change: 18.34, changePct: 2.07, volume: '45.8M', marketCap: '$2.22T', pe: 72.84, high52: 974.00, low52: 390.00, avgCost: 650.25, shares: 45, avqrlScore: 91.2, signal: 'Strong Buy', initial: 'N', color: '#10b981' },
        MSFT: { symbol: 'MSFT', name: 'Microsoft Corp.', sector: 'Technology', price: 378.91, change: 4.56, changePct: 1.22, volume: '28.4M', marketCap: '$2.81T', pe: 35.67, high52: 420.82, low52: 275.37, avgCost: 310.50, shares: 80, avqrlScore: 84.1, signal: 'Buy', initial: 'M', color: '#5367ff' },
        AMZN: { symbol: 'AMZN', name: 'Amazon.com Inc.', sector: 'Consumer Cyclical', price: 185.60, change: 3.21, changePct: 1.76, volume: '42.6M', marketCap: '$1.91T', pe: 60.12, high52: 201.20, low52: 118.35, avgCost: 155.90, shares: 90, avqrlScore: 79.5, signal: 'Buy', initial: 'A', color: '#f59e0b' },
        GOOGL: { symbol: 'GOOGL', name: 'Alphabet Inc.', sector: 'Technology', price: 141.80, change: -0.95, changePct: -0.67, volume: '24.1M', marketCap: '$1.76T', pe: 24.32, high52: 155.78, low52: 101.56, avgCost: 118.75, shares: 100, avqrlScore: 72.8, signal: 'Hold', initial: 'G', color: '#ea4335' },
        META: { symbol: 'META', name: 'Meta Platforms Inc.', sector: 'Technology', price: 505.72, change: 7.89, changePct: 1.59, volume: '18.7M', marketCap: '$1.28T', pe: 27.18, high52: 542.81, low52: 274.38, avgCost: 380.60, shares: 35, avqrlScore: 76.4, signal: 'Buy', initial: 'M', color: '#0668e1' },
        TSLA: { symbol: 'TSLA', name: 'Tesla Inc.', sector: 'Consumer Cyclical', price: 248.42, change: -5.67, changePct: -2.23, volume: '95.6M', marketCap: '$789B', pe: 62.10, high52: 299.29, low52: 138.80, avgCost: 220.45, shares: 50, avqrlScore: 45.3, signal: 'Sell', initial: 'T', color: '#e82127' },
        JPM: { symbol: 'JPM', name: 'JPMorgan Chase & Co.', sector: 'Financials', price: 196.34, change: 1.23, changePct: 0.63, volume: '9.8M', marketCap: '$565B', pe: 11.45, high52: 215.32, low52: 135.67, avgCost: 165.80, shares: 60, avqrlScore: 68.9, signal: 'Hold', initial: 'J', color: '#0a2f64' },
        V: { symbol: 'V', name: 'Visa Inc.', sector: 'Financials', price: 275.60, change: 2.78, changePct: 1.02, volume: '8.1M', marketCap: '$557B', pe: 30.56, high52: 290.96, low52: 227.33, avgCost: 245.75, shares: 40, avqrlScore: 73.4, signal: 'Buy', initial: 'V', color: '#1a1f71' },
        MA: { symbol: 'MA', name: 'Mastercard Inc.', sector: 'Financials', price: 458.90, change: 5.67, changePct: 1.25, volume: '3.8M', marketCap: '$429B', pe: 35.89, high52: 490.80, low52: 356.90, avgCost: 395.25, shares: 25, avqrlScore: 77.8, signal: 'Buy', initial: 'M', color: '#eb001b' },
        UNH: { symbol: 'UNH', name: 'UnitedHealth Group', sector: 'Healthcare', price: 527.45, change: -3.21, changePct: -0.61, volume: '4.2M', marketCap: '$486B', pe: 22.34, high52: 579.56, low52: 436.38, avgCost: 480.60, shares: 20, avqrlScore: 65.2, signal: 'Hold', initial: 'U', color: '#002677' },
        XOM: { symbol: 'XOM', name: 'Exxon Mobil Corp.', sector: 'Energy', price: 104.56, change: -1.23, changePct: -1.16, volume: '15.6M', marketCap: '$418B', pe: 12.34, high52: 120.65, low52: 95.78, avgCost: 98.40, shares: 80, avqrlScore: 52.3, signal: 'Hold', initial: 'E', color: '#fe000c' },
        DIS: { symbol: 'DIS', name: 'The Walt Disney Co.', sector: 'Communication', price: 114.80, change: 1.45, changePct: 1.28, volume: '12.4M', marketCap: '$210B', pe: 42.10, high52: 123.74, low52: 78.73, avgCost: 95.00, shares: 0, avqrlScore: 68.5, signal: 'Hold', initial: 'D', color: '#006e99' },
        NFLX: { symbol: 'NFLX', name: 'Netflix Inc.', sector: 'Communication', price: 624.15, change: 12.40, changePct: 2.03, volume: '8.7M', marketCap: '$274B', pe: 38.60, high52: 645.00, low52: 375.20, avgCost: 520.00, shares: 0, avqrlScore: 82.4, signal: 'Buy', initial: 'N', color: '#e50914' },
        AMD: { symbol: 'AMD', name: 'Advanced Micro Devices', sector: 'Technology', price: 168.90, change: 4.80, changePct: 2.92, volume: '62.1M', marketCap: '$273B', pe: 118.2, high52: 227.30, low52: 94.04, avgCost: 140.00, shares: 0, avqrlScore: 86.0, signal: 'Strong Buy', initial: 'A', color: '#ed1c24' },
        COST: { symbol: 'COST', name: 'Costco Wholesale', sector: 'Consumer Defensive', price: 742.60, change: 5.30, changePct: 0.72, volume: '2.1M', marketCap: '$329B', pe: 49.30, high52: 760.00, low52: 480.00, avgCost: 650.00, shares: 0, avqrlScore: 74.2, signal: 'Hold', initial: 'C', color: '#005baa' }
    },

    // Booked / Closed Positions (Realized P&L)
    bookedPositions: [
        { id: 'BP-101', symbol: 'NVDA', name: 'NVIDIA Corp.', shares: 20, buyPrice: 580.00, sellPrice: 890.50, pnl: 6210.00, pnlPct: 53.53, closedDate: '18 Nov 2026', type: 'Delivery' },
        { id: 'BP-102', symbol: 'MSFT', name: 'Microsoft Corp.', shares: 30, buyPrice: 320.00, sellPrice: 375.40, pnl: 1662.00, pnlPct: 17.31, closedDate: '15 Nov 2026', type: 'Delivery' },
        { id: 'BP-103', symbol: 'TSLA', name: 'Tesla Inc.', shares: 25, buyPrice: 260.00, sellPrice: 242.00, pnl: -450.00, pnlPct: -6.92, closedDate: '12 Nov 2026', type: 'Intraday' },
        { id: 'BP-104', symbol: 'AAPL', name: 'Apple Inc.', shares: 50, buyPrice: 152.00, sellPrice: 176.80, pnl: 1240.00, pnlPct: 16.32, closedDate: '08 Nov 2026', type: 'Delivery' },
        { id: 'BP-105', symbol: 'AMZN', name: 'Amazon.com Inc.', shares: 40, buyPrice: 142.50, sellPrice: 182.20, pnl: 1588.00, pnlPct: 27.86, closedDate: '02 Nov 2026', type: 'Delivery' }
    ],

    // Completed & Booked Orders History
    completedOrders: [
        { orderId: 'QT-ORD-9021', date: '19 Nov 2026, 03:42 PM', symbol: 'AAPL', type: 'Market', side: 'BUY', qty: 10, price: 178.56, amount: 1785.60, status: 'Completed', product: 'Delivery' },
        { orderId: 'QT-ORD-8942', date: '19 Nov 2026, 01:15 PM', symbol: 'NVDA', type: 'Limit', side: 'BUY', qty: 5, price: 902.10, amount: 4510.50, status: 'Completed', product: 'Delivery' },
        { orderId: 'QT-ORD-8812', date: '18 Nov 2026, 11:20 AM', symbol: 'TSLA', type: 'Market', side: 'SELL', qty: 15, price: 251.20, amount: 3768.00, status: 'Completed', product: 'Intraday' },
        { orderId: 'QT-ORD-8799', date: '18 Nov 2026, 10:05 AM', symbol: 'MSFT', type: 'Market', side: 'BUY', qty: 12, price: 376.50, amount: 4518.00, status: 'Completed', product: 'Delivery' },
        { orderId: 'QT-ORD-8650', date: '17 Nov 2026, 02:40 PM', symbol: 'AMZN', type: 'Limit', side: 'BUY', qty: 20, price: 184.20, amount: 3684.00, status: 'Completed', product: 'Delivery' },
        { orderId: 'QT-ORD-8519', date: '16 Nov 2026, 12:10 PM', symbol: 'GOOGL', type: 'Market', side: 'BUY', qty: 25, price: 142.30, amount: 3557.50, status: 'Completed', product: 'Delivery' },
        { orderId: 'QT-ORD-8480', date: '15 Nov 2026, 09:35 AM', symbol: 'META', type: 'Market', side: 'BUY', qty: 8, price: 501.40, amount: 4011.20, status: 'Completed', product: 'Delivery' },
        { orderId: 'QT-ORD-8321', date: '14 Nov 2026, 03:15 PM', symbol: 'XOM', type: 'Stop-Loss', side: 'SELL', qty: 30, price: 105.80, amount: 3174.00, status: 'Completed', product: 'Delivery' }
    ],

    // Sectors overview
    sectors: [
        { name: 'Technology', code: 'XLK', change: +1.64, up: true },
        { name: 'Financials', code: 'XLF', change: +0.78, up: true },
        { name: 'Consumer Cyclical', code: 'XLY', change: +1.15, up: true },
        { name: 'Healthcare', code: 'XLV', change: -0.34, up: false },
        { name: 'Industrials', code: 'XLI', change: +0.67, up: true },
        { name: 'Communication', code: 'XLC', change: +1.78, up: true },
        { name: 'Consumer Staples', code: 'XLP', change: +0.23, up: true },
        { name: 'Energy', code: 'XLE', change: -1.56, up: false },
        { name: 'Real Estate', code: 'XLRE', change: -0.89, up: false },
        { name: 'Materials', code: 'XLB', change: -0.45, up: false },
        { name: 'Utilities', code: 'XLU', change: +0.12, up: true },
        { name: 'S&P 500 Index', code: 'SPY', change: +0.84, up: true }
    ],

    // News feed items
    news: [
        { time: '5m ago', title: 'NVIDIA introduces Blackwell AI accelerators for financial modeling', source: 'Quantum Insights' },
        { time: '18m ago', title: 'Federal Reserve hints at favorable interest rate cuts', source: 'Reuters' },
        { time: '42m ago', title: 'Quantum reinforcement learning reaches 21.68% ROI in S&P 500 test', source: 'SR University Lab' },
        { time: '1h ago', title: 'Apple Vision Pro global enterprise adoption surges', source: 'Bloomberg' },
        { time: '2h ago', title: 'S&P 500 tech rally extends into 4th consecutive green session', source: 'MarketWatch' }
    ],

    // AVQRL Donut Allocation
    allocation: [
        { label: 'Technology (AVQRL)', value: 44.5, color: '#00d09c' },
        { label: 'Financials', value: 16.2, color: '#5367ff' },
        { label: 'Consumer Cyclical', value: 14.8, color: '#f59e0b' },
        { label: 'Healthcare', value: 12.0, color: '#0284c7' },
        { label: 'Energy & Industrials', value: 7.5, color: '#8b5cf6' },
        { label: 'Cash Buffer', value: 5.0, color: '#94a3b8' }
    ],

    // Customer Support Tickets
    supportTickets: [
        { id: 'TKT-5510', subject: 'AVQRL Quantum rebalancing strategy inquiry', category: 'Quantum AI', status: 'Resolved', date: '18 Nov 2026' },
        { id: 'TKT-5492', subject: 'Instant deposit verification from HDFC Bank', category: 'Funds / Wallet', status: 'Completed', date: '15 Nov 2026' },
        { id: 'TKT-5310', subject: 'Paper Trading Demo Reset request', category: 'Demo Trading', status: 'Closed', date: '10 Nov 2026' }
    ],

    // Generate OHLC candlestick data
    generateCandlestickData(days = 120, basePrice = 175) {
        const data = [];
        let price = basePrice;
        const now = new Date();

        for (let i = days; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            if (date.getDay() === 0 || date.getDay() === 6) continue;

            const volatility = 0.018;
            const drift = 0.0004;
            const change = (Math.random() - 0.48) * volatility + drift;
            const open = price;
            const close = price * (1 + change);
            const high = Math.max(open, close) * (1 + Math.random() * 0.008);
            const low = Math.min(open, close) * (1 - Math.random() * 0.008);
            const volume = Math.floor(25000000 + Math.random() * 45000000);

            data.push({
                time: Math.floor(date.getTime() / 1000),
                open: parseFloat(open.toFixed(2)),
                high: parseFloat(high.toFixed(2)),
                low: parseFloat(low.toFixed(2)),
                close: parseFloat(close.toFixed(2)),
                volume: volume
            });
            price = close;
        }
        return data;
    },

    // Generate mini sparkline values
    generateSparkline(points = 24, startVal = 100, trend = 'up') {
        const result = [];
        let v = startVal;
        for (let i = 0; i < points; i++) {
            const drift = trend === 'up' ? 0.003 : -0.002;
            v += (Math.random() - 0.48 + drift) * (startVal * 0.012);
            result.push(v);
        }
        return result;
    },

    // Orderbook depth
    generateOrderBook(midPrice = 178.56) {
        const bids = [];
        const asks = [];
        for (let i = 0; i < 6; i++) {
            const bidP = midPrice - (i + 1) * 0.04 - Math.random() * 0.02;
            const askP = midPrice + (i + 1) * 0.04 + Math.random() * 0.02;
            bids.push({ price: bidP.toFixed(2), size: Math.floor(150 + Math.random() * 1200) });
            asks.push({ price: askP.toFixed(2), size: Math.floor(150 + Math.random() * 1200) });
        }
        return { bids, asks };
    },

    // Recent trades tape
    generateRecentTrades(midPrice = 178.56, count = 12) {
        const trades = [];
        const now = new Date();
        for (let i = 0; i < count; i++) {
            const delta = (Math.random() - 0.48) * 0.4;
            const isBuy = Math.random() > 0.45;
            const time = new Date(now.getTime() - i * 15000);
            trades.push({
                price: (midPrice + delta).toFixed(2),
                size: Math.floor(10 + Math.random() * 200),
                time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                side: isBuy ? 'buy' : 'sell'
            });
        }
        return trades;
    }
};
