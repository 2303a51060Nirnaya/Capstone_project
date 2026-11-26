/* =====================================================
   Quantum Trade Platform - Trading, Portfolio & Orders
   Real & Demo Wallets, Booked Positions, Completed Orders,
   Dedicated Stocks Page, and Customer Support Actions
   ===================================================== */

let currentTradeSide = 'buy';
let currentProductType = 'delivery';

function initTradingSystem() {
    renderExploreStockCards();
    renderExploreSectors();
    renderExploreNews();
    renderDedicatedStocksTable();
    renderHoldingsTable();
    renderBookedPositionsTable();
    renderCompletedOrdersTable();
    renderCustomerTickets();
    updateWalletDisplayUI();

    // Delivery vs Intraday tabs
    document.querySelectorAll('.prod-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            document.querySelectorAll('.prod-tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            currentProductType = this.getAttribute('data-prod');
            showToast(`Switched to ${currentProductType.toUpperCase()} mode`, 'info');
        });
    });

    // Start background live market simulation
    startSimulatedPriceStream();
}

// Side Switcher (Buy / Sell)
function setTradeSide(side) {
    currentTradeSide = side;
    const btnBuy = document.getElementById('btnSideBuy');
    const btnSell = document.getElementById('btnSideSell');
    const submitBtn = document.getElementById('btnSubmitOrder');
    const sym = document.getElementById('tradeStockSymbol')?.textContent || 'AAPL';

    if (side === 'buy') {
        btnBuy.classList.add('active');
        btnSell.classList.remove('active');
        submitBtn.className = 'groww-btn btn-order-submit buy-style';
        submitBtn.innerHTML = `<i class="fas fa-check-circle"></i> BUY ${sym}`;
    } else {
        btnSell.classList.add('active');
        btnBuy.classList.remove('active');
        submitBtn.className = 'groww-btn btn-order-submit sell-style';
        submitBtn.innerHTML = `<i class="fas fa-check-circle"></i> SELL ${sym}`;
    }
    recalcOrderTotal();
}

function toggleLimitPriceField() {
    const val = document.getElementById('ticketOrderType')?.value;
    const field = document.getElementById('limitPriceField');
    if (field) {
        field.style.display = (val === 'limit' || val === 'stop') ? 'block' : 'none';
    }
    recalcOrderTotal();
}

function stepQty(delta) {
    const input = document.getElementById('ticketQty');
    if (!input) return;
    let v = parseInt(input.value) || 1;
    v = Math.max(1, v + delta);
    input.value = v;
    recalcOrderTotal();
}

function setOrderPercent(pct) {
    const sym = document.getElementById('tradeStockSymbol')?.textContent || 'AAPL';
    const price = StockData.stocks[sym]?.price || 178;
    const curCash = StockData.wallets.active === 'real' ? StockData.wallets.realBalance : StockData.wallets.demoBalance;
    const alloc = (curCash * (pct / 100));
    const qty = Math.max(1, Math.floor(alloc / price));
    const input = document.getElementById('ticketQty');
    if (input) {
        input.value = qty;
        recalcOrderTotal();
    }
}

function recalcOrderTotal() {
    const sym = document.getElementById('tradeStockSymbol')?.textContent || 'AAPL';
    const stock = StockData.stocks[sym];
    if (!stock) return;

    const qty = parseInt(document.getElementById('ticketQty')?.value) || 1;
    const orderType = document.getElementById('ticketOrderType')?.value || 'market';
    let execPrice = stock.price;

    if (orderType === 'limit') {
        const lim = parseFloat(document.getElementById('ticketLimitPrice')?.value);
        if (lim && lim > 0) execPrice = lim;
    }

    const total = qty * execPrice;
    const estEl = document.getElementById('ticketEstPrice');
    const totalEl = document.getElementById('ticketTotalAmount');

    if (estEl) estEl.textContent = `$${execPrice.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `$${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Modal Order Confirmation
function openOrderConfirmModal() {
    const sym = document.getElementById('tradeStockSymbol')?.textContent || 'AAPL';
    const stock = StockData.stocks[sym];
    if (!stock) return;

    const qty = parseInt(document.getElementById('ticketQty')?.value) || 1;
    const orderType = document.getElementById('ticketOrderType')?.value || 'market';
    const execPrice = stock.price;
    const total = qty * execPrice;
    const activeWalletName = StockData.wallets.active === 'real' ? 'Real Account' : 'Demo Account';
    const curCash = StockData.wallets.active === 'real' ? StockData.wallets.realBalance : StockData.wallets.demoBalance;

    if (currentTradeSide === 'buy' && total > curCash) {
        showToast(`Insufficient cash in ${activeWalletName}! Required: $${total.toFixed(2)}, Available: $${curCash.toFixed(2)}`, 'warning');
        return;
    }

    // Populate modal details
    document.getElementById('modalOrderSideTitle').textContent = `${currentTradeSide.toUpperCase()} ${sym}`;
    document.getElementById('modalOrderProduct').textContent = currentProductType.toUpperCase();
    document.getElementById('modalWalletModeLabel').textContent = `${activeWalletName} (${StockData.wallets.active === 'real' ? 'Real Funds' : 'Virtual Money'})`;
    document.getElementById('modalStockLogo').textContent = stock.initial;
    document.getElementById('modalStockName').textContent = stock.name;
    document.getElementById('modalStockExchange').textContent = `NASDAQ &middot; ${stock.sector}`;
    document.getElementById('modalOrderShares').textContent = `${qty} Shares`;
    document.getElementById('modalOrderPrice').textContent = `$${execPrice.toFixed(2)}`;
    document.getElementById('modalOrderType').textContent = orderType.toUpperCase();
    document.getElementById('modalOrderTotal').textContent = `$${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const btnExec = document.getElementById('btnFinalExecuteOrder');
    if (currentTradeSide === 'buy') {
        btnExec.className = 'groww-btn btn-primary';
        btnExec.textContent = `Confirm & Execute BUY`;
    } else {
        btnExec.className = 'groww-btn btn-order-submit sell-style';
        btnExec.textContent = `Confirm & Execute SELL`;
    }

    const modal = document.getElementById('orderConfirmModal');
    if (modal) modal.style.display = 'flex';
}

function closeOrderConfirmModal() {
    const modal = document.getElementById('orderConfirmModal');
    if (modal) modal.style.display = 'none';
}

function executeConfirmedTrade() {
    closeOrderConfirmModal();
    const sym = document.getElementById('tradeStockSymbol')?.textContent || 'AAPL';
    const stock = StockData.stocks[sym];
    const qty = parseInt(document.getElementById('ticketQty')?.value) || 1;
    const orderType = document.getElementById('ticketOrderType')?.value || 'market';
    const execPrice = stock.price;
    const total = qty * execPrice;
    const isReal = StockData.wallets.active === 'real';

    if (currentTradeSide === 'buy') {
        if (isReal) {
            StockData.wallets.realBalance -= total;
        } else {
            StockData.wallets.demoBalance -= total;
        }
        stock.shares += qty;
        showToast(`Successfully bought ${qty} shares of ${sym} ($${total.toFixed(2)})!`, 'success');
    } else {
        if (stock.shares < qty) {
            showToast(`You only hold ${stock.shares} shares of ${sym}!`, 'warning');
            return;
        }
        if (isReal) {
            StockData.wallets.realBalance += total;
        } else {
            StockData.wallets.demoBalance += total;
        }
        stock.shares -= qty;

        // Record Booked Position (Realized P&L)
        const profit = (execPrice - stock.avgCost) * qty;
        const profitPct = ((execPrice - stock.avgCost) / stock.avgCost) * 100;
        StockData.bookedPositions.unshift({
            id: `BP-${Math.floor(100 + Math.random() * 900)}`,
            symbol: sym,
            name: stock.name,
            shares: qty,
            buyPrice: stock.avgCost,
            sellPrice: execPrice,
            pnl: parseFloat(profit.toFixed(2)),
            pnlPct: parseFloat(profitPct.toFixed(2)),
            closedDate: 'Today, Just Now',
            type: currentProductType === 'delivery' ? 'Delivery' : 'Intraday'
        });

        showToast(`Sold ${qty} shares of ${sym} & booked $${profit.toFixed(2)} P&L!`, 'success');
    }

    // Add to Completed Orders Ledger
    const now = new Date();
    StockData.completedOrders.unshift({
        orderId: `QT-ORD-${Math.floor(9000 + Math.random() * 1000)}`,
        date: now.toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        symbol: sym,
        type: orderType.charAt(0).toUpperCase() + orderType.slice(1),
        side: currentTradeSide.toUpperCase(),
        qty: qty,
        price: execPrice,
        amount: parseFloat(total.toFixed(2)),
        status: 'Completed',
        product: currentProductType === 'delivery' ? 'Delivery' : 'Intraday'
    });

    updateWalletDisplayUI();
    renderHoldingsTable();
    renderBookedPositionsTable();
    renderCompletedOrdersTable();
    renderDedicatedStocksTable();
}

// Select a stock to view in the Trading Terminal
function selectStock(symbol) {
    const stock = StockData.stocks[symbol];
    if (!stock) return;

    // Update Terminal Header
    document.getElementById('tradeStockLogo').textContent = stock.initial;
    document.getElementById('tradeStockFullName').textContent = stock.name;
    document.getElementById('tradeStockSymbol').textContent = stock.symbol;
    document.getElementById('tradeStockSector').textContent = stock.sector;
    document.getElementById('tradeStockLivePrice').textContent = `$${stock.price.toFixed(2)}`;

    const chgEl = document.getElementById('tradeStockLiveChange');
    if (chgEl) {
        const isUp = stock.change >= 0;
        chgEl.className = `live-change-pill ${isUp ? 'up' : 'down'}`;
        chgEl.innerHTML = `<i class="fas fa-arrow-${isUp ? 'up' : 'down'}"></i> ${isUp ? '+' : ''}$${stock.change.toFixed(2)} (${isUp ? '+' : ''}${stock.changePct.toFixed(2)}%)`;
    }

    switchPage('trading');
    initMainTradingChart(symbol);
    renderMarketDepth(symbol);
    renderTimeAndSales(symbol);
    recalcOrderTotal();
    setTradeSide(currentTradeSide);
}

// Render Explore Page Stock Cards
function renderExploreStockCards(filter = 'all') {
    const container = document.getElementById('exploreStockGrid');
    if (!container) return;

    let list = Object.values(StockData.stocks);

    if (filter === 'gainers') {
        list = list.filter(s => s.changePct > 0).sort((a, b) => b.changePct - a.changePct);
    } else if (filter === 'losers') {
        list = list.filter(s => s.changePct < 0).sort((a, b) => a.changePct - b.changePct);
    } else if (filter === 'quantum') {
        list = list.filter(s => s.signal === 'Strong Buy');
    } else if (filter === 'tech') {
        list = list.filter(s => s.sector === 'Technology');
    }

    container.innerHTML = list.slice(0, 8).map(s => {
        const isUp = s.change >= 0;
        return `
            <div class="stock-card-groww" onclick="selectStock('${s.symbol}')">
                <div class="scg-header">
                    <div class="scg-logo" style="background:${s.color}15; color:${s.color};">
                        ${s.initial}
                    </div>
                    <div class="scg-names">
                        <strong>${s.name}</strong>
                        <span>${s.symbol} &middot; ${s.sector}</span>
                    </div>
                </div>
                <div class="scg-bottom">
                    <div>
                        <div class="scg-price">$${s.price.toFixed(2)}</div>
                        <div class="scg-change ${isUp ? 'up' : 'down'}">
                            ${isUp ? '+' : ''}${s.changePct.toFixed(2)}%
                        </div>
                    </div>
                    <span class="scg-badge">${s.signal}</span>
                </div>
            </div>
        `;
    }).join('');
}

function filterExploreList(category, elem) {
    document.querySelectorAll('.filter-pills-row .pill-btn').forEach(b => b.classList.remove('active'));
    elem.classList.add('active');
    renderExploreStockCards(category);
}

// Render Dedicated Stocks Page Table
function renderDedicatedStocksTable(filterQuery = '', categoryFilter = 'all') {
    const tbody = document.getElementById('dedicatedStocksTableBody');
    if (!tbody) return;

    let list = Object.values(StockData.stocks);

    if (filterQuery) {
        list = list.filter(s => s.name.toLowerCase().includes(filterQuery.toLowerCase()) || s.symbol.toLowerCase().includes(filterQuery.toLowerCase()));
    }

    if (categoryFilter === 'tech') list = list.filter(s => s.sector === 'Technology');
    else if (categoryFilter === 'financials') list = list.filter(s => s.sector === 'Financials');
    else if (categoryFilter === 'consumer') list = list.filter(s => s.sector.includes('Consumer'));
    else if (categoryFilter === 'healthcare') list = list.filter(s => s.sector === 'Healthcare');
    else if (categoryFilter === 'energy') list = list.filter(s => s.sector === 'Energy');
    else if (categoryFilter === 'strong-buy') list = list.filter(s => s.signal === 'Strong Buy');

    tbody.innerHTML = list.map(s => {
        const isUp = s.change >= 0;
        return `
            <tr>
                <td>
                    <div class="table-company-cell">
                        <div class="t-logo" style="background:${s.color}15; color:${s.color};">${s.initial}</div>
                        <div class="t-info">
                            <strong>${s.name}</strong>
                            <span>${s.symbol} &middot; ${s.sector}</span>
                        </div>
                    </div>
                </td>
                <td><strong style="font-family:'JetBrains Mono'; font-size:0.95rem;">$${s.price.toFixed(2)}</strong></td>
                <td style="color:${isUp ? 'var(--groww-green)' : 'var(--groww-red)'}; font-weight:700;">
                    ${isUp ? '+' : ''}$${s.change.toFixed(2)} (${isUp ? '+' : ''}${s.changePct.toFixed(2)}%)
                </td>
                <td style="font-size:0.8rem; color:var(--text-body);">$${s.high52.toFixed(2)} / $${s.low52.toFixed(2)}</td>
                <td>${s.marketCap}</td>
                <td>${s.pe.toFixed(1)}</td>
                <td>${s.volume}</td>
                <td><strong class="text-purple">${s.avqrlScore}</strong></td>
                <td><span class="p-badge ${s.signal === 'Strong Buy' ? 'verified' : (s.signal === 'Sell' ? 'down' : 'pro')}">${s.signal}</span></td>
                <td>
                    <button class="groww-btn btn-primary" style="padding:6px 14px; font-size:0.75rem;" onclick="selectStock('${s.symbol}')">
                        <i class="fas fa-chart-line"></i> Trade
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function filterStocksPage(cat, elem) {
    document.querySelectorAll('#page-stocks .filter-pills-row .pill-btn').forEach(b => b.classList.remove('active'));
    elem.classList.add('active');
    const q = document.getElementById('stocksPageFilterInput')?.value || '';
    renderDedicatedStocksTable(q, cat);
}

// Render Sectors Grid
function renderExploreSectors() {
    const container = document.getElementById('exploreSectorGrid');
    if (!container) return;

    container.innerHTML = StockData.sectors.map(sec => `
        <div class="sector-tile ${sec.up ? 'up' : 'down'}">
            <span class="sector-tile-name">${sec.name}</span>
            <span class="sector-tile-val">${sec.up ? '+' : ''}${sec.change.toFixed(2)}%</span>
        </div>
    `).join('');
}

// Render News
function renderExploreNews() {
    const container = document.getElementById('exploreNewsList');
    if (!container) return;

    container.innerHTML = StockData.news.map(n => `
        <div class="news-card-item">
            <div class="news-card-title">${n.title}</div>
            <div class="news-card-meta">
                <span>${n.time}</span>
                <span>&bull;</span>
                <span>${n.source}</span>
            </div>
        </div>
    `).join('');
}

// Depth & Tape
function renderMarketDepth(symbol) {
    const stock = StockData.stocks[symbol] || StockData.stocks['AAPL'];
    const ob = StockData.generateOrderBook(stock.price);

    const bidsEl = document.getElementById('terminalBidsList');
    const asksEl = document.getElementById('terminalAsksList');
    if (!bidsEl || !asksEl) return;

    bidsEl.innerHTML = ob.bids.map(b => `
        <div class="depth-row bid">
            <span>${b.size}</span>
            <span class="d-price">$${b.price}</span>
        </div>
    `).join('');

    asksEl.innerHTML = ob.asks.map(a => `
        <div class="depth-row ask">
            <span class="d-price">$${a.price}</span>
            <span>${a.size}</span>
        </div>
    `).join('');
}

function renderTimeAndSales(symbol) {
    const container = document.getElementById('terminalTapeList');
    if (!container) return;

    const stock = StockData.stocks[symbol] || StockData.stocks['AAPL'];
    const trades = StockData.generateRecentTrades(stock.price, 8);

    container.innerHTML = trades.map(t => `
        <div class="tape-row">
            <span style="color:${t.side === 'buy' ? 'var(--groww-green)' : 'var(--groww-red)'}; font-weight:700;">
                $${t.price}
            </span>
            <span>${t.size} shs</span>
            <span style="color:var(--text-light); font-size:0.72rem;">${t.time}</span>
        </div>
    `).join('');
}

// Render Holdings Table in Portfolio Page
function renderHoldingsTable(filterText = '') {
    const tbody = document.getElementById('holdingsTableBody');
    if (!tbody) return;

    let holdings = Object.values(StockData.stocks).filter(s => s.shares > 0);
    if (filterText) {
        holdings = holdings.filter(s => s.name.toLowerCase().includes(filterText.toLowerCase()) || s.symbol.toLowerCase().includes(filterText.toLowerCase()));
    }

    let totalVal = 0;
    holdings.forEach(s => totalVal += s.shares * s.price);

    tbody.innerHTML = holdings.map(s => {
        const curVal = s.shares * s.price;
        const pnl = (s.price - s.avgCost) * s.shares;
        const pnlPct = ((s.price - s.avgCost) / s.avgCost) * 100;
        const isProfitable = pnl >= 0;
        const weight = totalVal > 0 ? ((curVal / totalVal) * 100).toFixed(1) : '0.0';

        return `
            <tr>
                <td>
                    <div class="table-company-cell">
                        <div class="t-logo" style="background:${s.color}15; color:${s.color};">${s.initial}</div>
                        <div class="t-info">
                            <strong>${s.name}</strong>
                            <span>${s.symbol} &middot; ${s.sector}</span>
                        </div>
                    </div>
                </td>
                <td><strong>${s.shares}</strong></td>
                <td>$${s.avgCost.toFixed(2)}</td>
                <td>$${s.price.toFixed(2)}</td>
                <td><strong>$${curVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></td>
                <td style="color:${isProfitable ? 'var(--groww-green)' : 'var(--groww-red)'}; font-weight:700;">
                    ${isProfitable ? '+' : ''}$${pnl.toFixed(2)} (${isProfitable ? '+' : ''}${pnlPct.toFixed(2)}%)
                </td>
                <td>
                    <span class="constraint-badge">${weight}%</span>
                </td>
                <td>
                    <button class="groww-btn btn-secondary" style="padding:4px 12px; font-size:0.75rem;" onclick="selectStock('${s.symbol}')">
                        Trade
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    const curCash = StockData.wallets.active === 'real' ? StockData.wallets.realBalance : StockData.wallets.demoBalance;
    const totFormatted = `$${(totalVal + curCash).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    const portMain = document.getElementById('portfolioMainValue');
    const expMain = document.getElementById('explorePortValue');
    if (portMain) portMain.textContent = totFormatted;
    if (expMain) expMain.textContent = totFormatted;
}

function filterHoldingsTable(query) {
    renderHoldingsTable(query);
}

// Render Booked / Realized Positions Table
function renderBookedPositionsTable() {
    const tbody = document.getElementById('bookedPositionsTableBody');
    if (!tbody) return;

    tbody.innerHTML = StockData.bookedPositions.map(bp => {
        const isProf = bp.pnl >= 0;
        return `
            <tr>
                <td><span style="font-family:'JetBrains Mono'; font-weight:700;">${bp.id}</span></td>
                <td>
                    <strong>${bp.symbol}</strong>
                    <span style="font-size:0.75rem; color:var(--text-muted); display:block;">${bp.name}</span>
                </td>
                <td>${bp.shares}</td>
                <td>$${bp.buyPrice.toFixed(2)}</td>
                <td>$${bp.sellPrice.toFixed(2)}</td>
                <td style="color:${isProf ? 'var(--groww-green)' : 'var(--groww-red)'}; font-weight:700;">
                    ${isProf ? '+' : ''}$${bp.pnl.toFixed(2)}
                </td>
                <td style="color:${isProf ? 'var(--groww-green)' : 'var(--groww-red)'}; font-weight:700;">
                    ${isProf ? '+' : ''}${bp.pnlPct.toFixed(2)}%
                </td>
                <td><span class="modal-badge-groww">${bp.type}</span></td>
                <td style="color:var(--text-muted); font-size:0.8rem;">${bp.closedDate}</td>
            </tr>
        `;
    }).join('');
}

// Render Completed Orders Table
function renderCompletedOrdersTable() {
    const tbody = document.getElementById('completedOrdersTableBody');
    if (!tbody) return;

    tbody.innerHTML = StockData.completedOrders.map(o => `
        <tr>
            <td><span style="font-family:'JetBrains Mono'; font-weight:700; color:var(--groww-purple);">${o.orderId}</span></td>
            <td style="font-size:0.78rem; color:var(--text-muted);">${o.date}</td>
            <td><strong>${o.symbol}</strong></td>
            <td>${o.type}</td>
            <td>
                <span class="p-badge ${o.side === 'BUY' ? 'verified' : 'down'}" style="font-size:0.72rem;">
                    ${o.side}
                </span>
            </td>
            <td><strong>${o.qty}</strong></td>
            <td>$${o.price.toFixed(2)}</td>
            <td><strong>$${o.amount.toFixed(2)}</strong></td>
            <td><span class="modal-badge-groww">${o.product}</span></td>
            <td><span class="status-badge completed"><i class="fas fa-check-circle"></i> ${o.status}</span></td>
        </tr>
    `).join('');
}

// Portfolio Sub-Tabs Switcher (Holdings vs Booked vs Orders)
function switchPortfolioSubTab(tabName) {
    document.querySelectorAll('.pnt-tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.port-subtab-content').forEach(c => c.style.display = 'none');

    if (tabName === 'holdings') {
        document.getElementById('tabBtnHoldings')?.classList.add('active');
        document.getElementById('subtab-holdings').style.display = 'block';
    } else if (tabName === 'booked') {
        document.getElementById('tabBtnBooked')?.classList.add('active');
        document.getElementById('subtab-booked').style.display = 'block';
        renderBookedPositionsTable();
    } else if (tabName === 'orders') {
        document.getElementById('tabBtnOrders')?.classList.add('active');
        document.getElementById('subtab-orders').style.display = 'block';
        renderCompletedOrdersTable();
    }
}

// Customer Support Tickets
function renderCustomerTickets() {
    const container = document.getElementById('customerTicketsList');
    if (!container) return;

    container.innerHTML = StockData.supportTickets.map(t => `
        <div class="ticket-item-tile">
            <div>
                <strong>${t.subject}</strong>
                <span>#${t.id} &bull; ${t.category} &bull; ${t.date}</span>
            </div>
            <span class="status-badge completed">${t.status}</span>
        </div>
    `).join('');
}

function handleSupportTicketSubmit(e) {
    e.preventDefault();
    const cat = document.getElementById('ticketCategory').value;
    const sub = document.getElementById('ticketSubject').value;
    const msg = document.getElementById('ticketMessage').value;

    const newTkt = {
        id: `TKT-${Math.floor(5600 + Math.random() * 500)}`,
        subject: sub,
        category: cat,
        status: 'Submitted',
        date: 'Today, Just Now'
    };
    StockData.supportTickets.unshift(newTkt);
    renderCustomerTickets();

    document.getElementById('ticketSubject').value = '';
    document.getElementById('ticketMessage').value = '';
    showToast(`Support Ticket #${newTkt.id} submitted! Our team will respond shortly.`, 'success');
}

// Quick AI Chatbot
function sendQuickChatMessage() {
    const input = document.getElementById('aiChatInput');
    const container = document.querySelector('.ai-chat-preview');
    if (!input || !container) return;

    const txt = input.value.trim();
    if (!txt) return;

    // User message
    const uMsg = document.createElement('div');
    uMsg.className = 'chat-msg user';
    uMsg.innerHTML = `<strong>You:</strong> ${txt}`;
    container.appendChild(uMsg);
    input.value = '';

    setTimeout(() => {
        const aiMsg = document.createElement('div');
        aiMsg.className = 'chat-msg ai';

        let reply = "I'm monitoring the S&P 500 market feed. According to our AVQRL Quantum model, tech assets like NVDA and AAPL maintain optimal risk-adjusted reward.";
        if (txt.toLowerCase().includes('deposit') || txt.toLowerCase().includes('money')) {
            reply = "You can instantly add funds to your Real Wallet or practice with your Demo $500,000 wallet using the '+ Add' button on the top right.";
        } else if (txt.toLowerCase().includes('portfolio') || txt.toLowerCase().includes('order')) {
            reply = "All active holdings, realized booked profits, and order history can be inspected in the 'Portfolio & Orders' tab.";
        }

        aiMsg.innerHTML = `<strong>Quantum Bot:</strong> ${reply}`;
        container.appendChild(aiMsg);
        container.scrollTop = container.scrollHeight;
    }, 600);
}

// Wallet & Account Mode Switcher (Real vs Demo)
function setWalletMode(mode) {
    StockData.wallets.active = mode;
    const btnReal = document.getElementById('btnModeReal');
    const btnDemo = document.getElementById('btnModeDemo');

    if (mode === 'real') {
        btnReal?.classList.add('active');
        btnDemo?.classList.remove('active');
        showToast('Switched to Real Account (Live Trading)', 'info');
    } else {
        btnDemo?.classList.add('active');
        btnReal?.classList.remove('active');
        showToast('Switched to Demo Account (Paper Trading)', 'info');
    }

    updateWalletDisplayUI();
    renderHoldingsTable();
}

function updateWalletDisplayUI() {
    const isReal = StockData.wallets.active === 'real';
    const bal = isReal ? StockData.wallets.realBalance : StockData.wallets.demoBalance;
    const label = isReal ? 'REAL CASH' : 'DEMO CASH';

    const lblEl = document.getElementById('walletLabel');
    const amtEl = document.getElementById('availableCashDisplay');
    const portCashEl = document.getElementById('portCashDisplay');
    const portTypeEl = document.getElementById('portCashType');
    const userTierEl = document.getElementById('userAccountTypeBadge');
    const tickBadge = document.getElementById('ticketAccountBadge');
    const tickAvail = document.getElementById('ticketAvailableBal');

    if (lblEl) lblEl.textContent = label;
    if (amtEl) amtEl.textContent = `$${bal.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
    if (portCashEl) portCashEl.textContent = `$${bal.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
    if (portTypeEl) portTypeEl.textContent = isReal ? 'Real' : 'Demo';
    if (userTierEl) userTierEl.textContent = isReal ? 'Real Account' : 'Demo Practice';

    if (tickBadge) {
        tickBadge.innerHTML = `<i class="fas fa-shield-halved"></i> Using <strong>${isReal ? 'Real Account Wallet' : 'Demo Account Wallet'}</strong> ($${bal.toLocaleString('en-US', { minimumFractionDigits: 2 })})`;
    }
    if (tickAvail) tickAvail.textContent = `$${bal.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

    const profReal = document.getElementById('profRealBal');
    const profDemo = document.getElementById('profDemoBal');
    if (profReal) profReal.textContent = `$${StockData.wallets.realBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
    if (profDemo) profDemo.textContent = `$${StockData.wallets.demoBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

    recalcOrderTotal();
}

// Add Money Modal Flow
function openAddMoneyModal() {
    const isReal = StockData.wallets.active === 'real';
    const bal = isReal ? StockData.wallets.realBalance : StockData.wallets.demoBalance;

    document.getElementById('modalTargetAccountBadge').textContent = isReal ? 'Real Account' : 'Demo Account';
    document.getElementById('modalCurBalance').textContent = `$${bal.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

    const depAmt = parseFloat(document.getElementById('depositAmountInput')?.value) || 1000;
    document.getElementById('modalNewBalance').textContent = `$${(bal + depAmt).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

    const modal = document.getElementById('addMoneyModal');
    if (modal) modal.style.display = 'flex';
}

function closeAddMoneyModal() {
    const modal = document.getElementById('addMoneyModal');
    if (modal) modal.style.display = 'none';
}

function setDepositAmount(amount) {
    const input = document.getElementById('depositAmountInput');
    if (input) {
        input.value = amount;
        const isReal = StockData.wallets.active === 'real';
        const bal = isReal ? StockData.wallets.realBalance : StockData.wallets.demoBalance;
        document.getElementById('modalNewBalance').textContent = `$${(bal + amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
    }
}

function confirmDepositFunds() {
    const amount = parseFloat(document.getElementById('depositAmountInput')?.value) || 0;
    if (amount <= 0) {
        showToast('Please enter a valid deposit amount', 'warning');
        return;
    }

    const isReal = StockData.wallets.active === 'real';
    if (isReal) {
        StockData.wallets.realBalance += amount;
    } else {
        StockData.wallets.demoBalance += amount;
    }

    closeAddMoneyModal();
    updateWalletDisplayUI();
    showToast(`Successfully deposited $${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })} into your ${isReal ? 'Real' : 'Demo'} Wallet!`, 'success');
}

function openWithdrawModal() {
    showToast(`Withdrawal portal opened. Available Real Balance: $${StockData.wallets.realBalance.toFixed(2)}`, 'info');
}

function resetDemoBalance() {
    StockData.wallets.demoBalance = 500000.00;
    updateWalletDisplayUI();
    showToast('Demo practice wallet reset to $500,000.00 virtual capital!', 'success');
}

// Background Simulated Price Stream (3 sec)
function startSimulatedPriceStream() {
    setInterval(() => {
        Object.keys(StockData.stocks).forEach(k => {
            const s = StockData.stocks[k];
            const change = (Math.random() - 0.48) * 0.35;
            s.price = parseFloat((s.price + change).toFixed(2));
        });

        const currentSym = document.getElementById('tradeStockSymbol')?.textContent;
        if (currentSym && StockData.stocks[currentSym]) {
            const s = StockData.stocks[currentSym];
            const lp = document.getElementById('tradeStockLivePrice');
            if (lp) lp.textContent = `$${s.price.toFixed(2)}`;
        }
    }, 3000);
}
