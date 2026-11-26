/* =====================================================
   Quantum Trade Platform - Main Application Controller
   Navigation, search autocomplete, themes, sparklines & toasts
   ===================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initThemeManager();
    initGlobalSearch();
    initIndexSparklines();
    initTradingSystem();
    initExploreDonut();

    // Default to AAPL on start
    initMainTradingChart('AAPL');
});

// Category Page Switcher
function switchPage(pageId) {
    // Update navigation active state
    document.querySelectorAll('.category-tabs .cat-tab').forEach(tab => {
        tab.classList.toggle('active', tab.getAttribute('data-page') === pageId);
    });

    // Hide all pages, show target
    document.querySelectorAll('.page-view').forEach(view => {
        view.classList.remove('active');
    });

    const target = document.getElementById(`page-${pageId}`);
    if (target) {
        target.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Lazy load specific charts/data when navigated
    if (pageId === 'trading' && growwChartInstance) {
        setTimeout(() => {
            const container = document.getElementById('growwMainChart');
            if (container) growwChartInstance.applyOptions({ width: container.clientWidth });
            growwChartInstance.timeScale().fitContent();
        }, 150);
    } else if (pageId === 'stocks') {
        renderDedicatedStocksTable();
    } else if (pageId === 'quantum') {
        setTimeout(() => {
            initQuantumModule();
        }, 150);
    } else if (pageId === 'portfolio') {
        setTimeout(() => {
            renderHoldingsTable();
            renderBookedPositionsTable();
            renderCompletedOrdersTable();
        }, 150);
    } else if (pageId === 'profile') {
        updateWalletDisplayUI();
    } else if (pageId === 'customer') {
        renderCustomerTickets();
    } else if (pageId === 'explore') {
        setTimeout(() => {
            initExploreDonut();
            initIndexSparklines();
        }, 150);
    }
}

function initNavigation() {
    document.querySelectorAll('.category-tabs .cat-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            const pid = this.getAttribute('data-page');
            switchPage(pid);
        });
    });
}

// Sparklines on Sub-header / Top Overview Cards
function initIndexSparklines() {
    setTimeout(() => {
        drawSparkline('spxSpark', StockData.generateSparkline(24, 5380, 'up'), '#00d09c');
        drawSparkline('nasdaqSpark', StockData.generateSparkline(24, 17100, 'up'), '#00d09c');
        drawSparkline('djiSpark', StockData.generateSparkline(24, 39950, 'down'), '#eb5b3c');
        drawSparkline('portfolioSpark', StockData.generateSparkline(24, 1260000, 'up'), '#00d09c');
    }, 200);
}

// Light & Dark Theme Manager (Defaults to Clean Light View)
function initThemeManager() {
    const html = document.documentElement;
    const btn = document.getElementById('themeToggleBtn');

    // Default to clean Light View
    const saved = localStorage.getItem('quantum_theme') || 'light';
    html.setAttribute('data-theme', saved);
    updateThemeIcon(saved);

    if (btn) {
        btn.addEventListener('click', () => {
            const current = html.getAttribute('data-theme');
            const next = current === 'light' ? 'dark' : 'light';
            html.setAttribute('data-theme', next);
            localStorage.setItem('quantum_theme', next);
            updateThemeIcon(next);
            showToast(`Theme switched to ${next.toUpperCase()} mode`, 'info');

            // Re-render charts with appropriate theme colors
            const symbol = document.getElementById('tradeStockSymbol')?.textContent || 'AAPL';
            initMainTradingChart(symbol);
            if (document.getElementById('page-quantum')?.classList.contains('active')) {
                drawLightQuantumCircuit();
            }
        });
    }
}

function updateThemeIcon(theme) {
    const btn = document.getElementById('themeToggleBtn');
    if (!btn) return;
    const icon = btn.querySelector('i');
    if (!icon) return;
    icon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
}

// Global Search (Ctrl+K) with Dropdown Autocomplete
function initGlobalSearch() {
    const input = document.getElementById('globalSearch');
    const dropdown = document.getElementById('searchDropdown');

    window.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            input?.focus();
        }
    });

    if (input && dropdown) {
        input.addEventListener('input', () => {
            const q = input.value.trim().toLowerCase();
            if (!q) {
                dropdown.style.display = 'none';
                return;
            }

            const matches = Object.values(StockData.stocks).filter(s =>
                s.name.toLowerCase().includes(q) || s.symbol.toLowerCase().includes(q) || s.sector.toLowerCase().includes(q)
            );

            if (matches.length === 0) {
                dropdown.innerHTML = `<div style="padding:12px; font-size:0.85rem; color:#94a3b8; text-align:center;">No matching stocks found</div>`;
            } else {
                dropdown.innerHTML = matches.slice(0, 6).map(s => `
                    <div class="search-drop-item" onclick="onSearchSelect('${s.symbol}')" style="display:flex; align-items:center; justify-content:space-between; padding:10px 14px; border-bottom:1px solid #f1f5f9; cursor:pointer;">
                        <div style="display:flex; align-items:center; gap:10px;">
                            <span style="font-weight:700; color:#1e293b; font-size:0.9rem;">${s.symbol}</span>
                            <span style="font-size:0.8rem; color:#64748b;">${s.name}</span>
                        </div>
                        <span style="font-family:'JetBrains Mono'; font-weight:700; color:#1e293b;">$${s.price.toFixed(2)}</span>
                    </div>
                `).join('');
            }
            dropdown.style.display = 'block';
        });

        // Hide dropdown on click outside
        document.addEventListener('click', (e) => {
            if (!input.contains(e.target) && !dropdown.contains(e.target)) {
                dropdown.style.display = 'none';
            }
        });
    }
}

function onSearchSelect(sym) {
    const input = document.getElementById('globalSearch');
    const dropdown = document.getElementById('searchDropdown');
    if (input) input.value = '';
    if (dropdown) dropdown.style.display = 'none';
    selectStock(sym);
}

// Toast Notifications
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `groww-toast ${type}`;

    let icon = 'info-circle';
    if (type === 'success') icon = 'check-circle';
    else if (type === 'warning') icon = 'exclamation-circle';

    toast.innerHTML = `
        <i class="fas fa-${icon}" style="color:${type === 'success' ? '#00d09c' : (type === 'warning' ? '#f59e0b' : '#5367ff')};"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        toast.style.transition = 'all 0.25s ease';
        setTimeout(() => toast.remove(), 250);
    }, 3200);
}
