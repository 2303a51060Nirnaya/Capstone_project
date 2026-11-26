/* =====================================================
   Groww Quantum Platform - Charts Module
   Light theme TradingView Lightweight Charts & Chart.js
   ===================================================== */

let growwChartInstance = null;
let growwCandleSeries = null;
let growwAreaSeries = null;
let growwVolumeSeries = null;
let growwSmaSeries = null;
let growwEmaSeries = null;
let currentChartMode = 'candle'; // 'candle' or 'area'

let exploreDonutInstance = null;
let portfolioGrowthInstance = null;
let riskReturnScatterInstance = null;

// Initialize Main Trading Chart
function initMainTradingChart(symbol = 'AAPL') {
    const container = document.getElementById('growwMainChart');
    if (!container) return;

    // Remove existing if re-initializing
    container.innerHTML = '';
    const volContainer = document.getElementById('growwVolumeChart');
    if (volContainer) volContainer.innerHTML = '';

    growwChartInstance = LightweightCharts.createChart(container, {
        width: container.clientWidth || 800,
        height: 460,
        layout: {
            background: { type: 'solid', color: '#ffffff' },
            textColor: '#64748b',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: 12
        },
        grid: {
            vertLines: { color: '#f1f5f9' },
            horzLines: { color: '#f1f5f9' }
        },
        crosshair: {
            mode: LightweightCharts.CrosshairMode.Normal,
            vertLine: { color: '#cbd5e1', width: 1, style: 2, labelBackgroundColor: '#1e293b' },
            horzLine: { color: '#cbd5e1', width: 1, style: 2, labelBackgroundColor: '#1e293b' }
        },
        rightPriceScale: {
            borderColor: '#e2e8f0',
            scaleMargins: { top: 0.1, bottom: 0.15 }
        },
        timeScale: {
            borderColor: '#e2e8f0',
            timeVisible: true
        }
    });

    const stock = StockData.stocks[symbol] || StockData.stocks['AAPL'];
    const candleData = StockData.generateCandlestickData(140, stock.price);

    // Candlestick Series (Groww Green #00d09c & Groww Red #eb5b3c)
    growwCandleSeries = growwChartInstance.addCandlestickSeries({
        upColor: '#00d09c',
        downColor: '#eb5b3c',
        borderUpColor: '#00d09c',
        borderDownColor: '#eb5b3c',
        wickUpColor: '#00d09c',
        wickDownColor: '#eb5b3c'
    });
    growwCandleSeries.setData(candleData);

    // Area Series (Smooth Groww Green Fill for 1-click area view)
    growwAreaSeries = growwChartInstance.addAreaSeries({
        topColor: 'rgba(0, 208, 156, 0.28)',
        bottomColor: 'rgba(0, 208, 156, 0.02)',
        lineColor: '#00d09c',
        lineWidth: 2.5,
        visible: false
    });
    growwAreaSeries.setData(candleData.map(d => ({ time: d.time, value: d.close })));

    // Technical Overlays: SMA (20) & EMA (12)
    growwSmaSeries = growwChartInstance.addLineSeries({
        color: '#f59e0b',
        lineWidth: 1.5,
        title: 'SMA 20'
    });
    growwSmaSeries.setData(calculateSMA(candleData, 20));

    growwEmaSeries = growwChartInstance.addLineSeries({
        color: '#5367ff',
        lineWidth: 1.5,
        title: 'EMA 12',
        visible: false
    });
    growwEmaSeries.setData(calculateEMA(candleData, 12));

    // Volume Chart below
    if (volContainer) {
        const volumeChart = LightweightCharts.createChart(volContainer, {
            width: volContainer.clientWidth || 800,
            height: 80,
            layout: {
                background: { type: 'solid', color: '#ffffff' },
                textColor: '#94a3b8',
                fontSize: 10
            },
            grid: {
                vertLines: { color: 'transparent' },
                horzLines: { color: '#f8fafc' }
            },
            rightPriceScale: { visible: false },
            timeScale: { visible: false }
        });

        growwVolumeSeries = volumeChart.addHistogramSeries({
            priceFormat: { type: 'volume' }
        });

        growwVolumeSeries.setData(candleData.map(d => ({
            time: d.time,
            value: d.volume,
            color: d.close >= d.open ? 'rgba(0, 208, 156, 0.35)' : 'rgba(235, 91, 60, 0.35)'
        })));

        // Sync timescale range
        growwChartInstance.timeScale().subscribeVisibleLogicalRangeChange(range => {
            if (range) volumeChart.timeScale().setVisibleLogicalRange(range);
        });
        volumeChart.timeScale().subscribeVisibleLogicalRangeChange(range => {
            if (range) growwChartInstance.timeScale().setVisibleLogicalRange(range);
        });

        window.addEventListener('resize', () => {
            growwChartInstance.applyOptions({ width: container.clientWidth });
            volumeChart.applyOptions({ width: volContainer.clientWidth });
        });
    }

    growwChartInstance.timeScale().fitContent();
}

// Switch between Candlestick and Area Chart
function setChartType(type) {
    currentChartMode = type;
    const btnCandle = document.getElementById('btnTypeCandle');
    const btnArea = document.getElementById('btnTypeArea');

    if (type === 'candle') {
        growwCandleSeries.applyOptions({ visible: true });
        growwAreaSeries.applyOptions({ visible: false });
        btnCandle?.classList.add('active');
        btnArea?.classList.remove('active');
    } else {
        growwCandleSeries.applyOptions({ visible: false });
        growwAreaSeries.applyOptions({ visible: true });
        btnArea?.classList.add('active');
        btnCandle?.classList.remove('active');
    }
}

// Toggle Indicator Overlays
function toggleIndicator(ind) {
    if (ind === 'sma' && growwSmaSeries) {
        const isChecked = document.getElementById('chkSMA')?.checked;
        growwSmaSeries.applyOptions({ visible: isChecked });
    } else if (ind === 'ema' && growwEmaSeries) {
        const isChecked = document.getElementById('chkEMA')?.checked;
        growwEmaSeries.applyOptions({ visible: isChecked });
    }
}

// Timeframe switcher
function changeTimeframe(tf, elem) {
    document.querySelectorAll('.tf-pill').forEach(p => p.classList.remove('active'));
    elem.classList.add('active');

    const symbol = document.getElementById('tradeStockSymbol')?.textContent || 'AAPL';
    const basePrice = StockData.stocks[symbol]?.price || 178;

    let days = 140;
    if (tf === '1D') days = 15;
    else if (tf === '1W') days = 30;
    else if (tf === '1M') days = 60;
    else if (tf === '1Y') days = 250;
    else if (tf === '5Y') days = 500;

    const candleData = StockData.generateCandlestickData(days, basePrice);
    if (growwCandleSeries) growwCandleSeries.setData(candleData);
    if (growwAreaSeries) growwAreaSeries.setData(candleData.map(d => ({ time: d.time, value: d.close })));
    if (growwSmaSeries) growwSmaSeries.setData(calculateSMA(candleData, 20));
    if (growwEmaSeries) growwEmaSeries.setData(calculateEMA(candleData, 12));
    if (growwVolumeSeries) {
        growwVolumeSeries.setData(candleData.map(d => ({
            time: d.time,
            value: d.volume,
            color: d.close >= d.open ? 'rgba(0, 208, 156, 0.35)' : 'rgba(235, 91, 60, 0.35)'
        })));
    }
    growwChartInstance.timeScale().fitContent();
    showToast(`Timeframe switched to ${tf}`, 'info');
}

// Math Helpers for Indicators
function calculateSMA(data, period = 20) {
    const res = [];
    for (let i = period - 1; i < data.length; i++) {
        let sum = 0;
        for (let j = 0; j < period; j++) sum += data[i - j].close;
        res.push({ time: data[i].time, value: parseFloat((sum / period).toFixed(2)) });
    }
    return res;
}

function calculateEMA(data, period = 12) {
    const res = [];
    const multiplier = 2 / (period + 1);
    let ema = data[0].close;
    for (let i = 0; i < data.length; i++) {
        ema = (data[i].close - ema) * multiplier + ema;
        if (i >= period - 1) {
            res.push({ time: data[i].time, value: parseFloat(ema.toFixed(2)) });
        }
    }
    return res;
}

// Mini Sparklines for Index Cards
function drawSparkline(containerId, data, color = '#00d09c') {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = '';
    const canvas = document.createElement('canvas');
    canvas.width = container.clientWidth || 220;
    canvas.height = 38;
    canvas.style.width = '100%';
    canvas.style.height = '38px';
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;

    // Gradient fill
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, color === '#00d09c' ? 'rgba(0, 208, 156, 0.25)' : 'rgba(235, 91, 60, 0.25)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let i = 0; i < data.length; i++) {
        const x = (i / (data.length - 1)) * w;
        const y = h - ((data[i] - min) / range) * (h * 0.8) - 4;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.fillStyle = grad;
    ctx.fill();

    // Line
    ctx.beginPath();
    for (let i = 0; i < data.length; i++) {
        const x = (i / (data.length - 1)) * w;
        const y = h - ((data[i] - min) / range) * (h * 0.8) - 4;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
}

// Explore Page Donut Chart
function initExploreDonut() {
    const ctx = document.getElementById('exploreDonutChart');
    if (!ctx) return;

    if (exploreDonutInstance) exploreDonutInstance.destroy();

    exploreDonutInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: StockData.allocation.map(a => a.label),
            datasets: [{
                data: StockData.allocation.map(a => a.value),
                backgroundColor: StockData.allocation.map(a => a.color),
                borderWidth: 2,
                borderColor: '#ffffff',
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '68%',
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#1e293b',
                    padding: 10,
                    titleFont: { family: "'Plus Jakarta Sans', sans-serif", weight: 'bold' },
                    callbacks: {
                        label: ctx => ` ${ctx.label}: ${ctx.parsed}%`
                    }
                }
            }
        }
    });

    const legendContainer = document.getElementById('exploreDonutLegend');
    if (legendContainer) {
        legendContainer.innerHTML = StockData.allocation.map(a => `
            <div class="alloc-chip">
                <span class="alloc-color-dot" style="background:${a.color};"></span>
                <span>${a.label} <strong>${a.value}%</strong></span>
            </div>
        `).join('');
    }
}

// Portfolio Growth vs S&P 500 Benchmark Line Chart
function initPortfolioGrowthChart() {
    const ctx = document.getElementById('growwPortfolioGrowthChart');
    if (!ctx) return;

    if (portfolioGrowthInstance) portfolioGrowthInstance.destroy();

    const labels = ['2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025'];
    // AVQRL (+21.68% CAGR) vs Benchmark (+10.82% CAGR)
    const avqrlGrowth = [100, 122, 149, 181, 220, 268, 326, 396];
    const sp500Growth = [100, 111, 123, 136, 151, 167, 185, 205];

    portfolioGrowthInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: [
                {
                    label: 'AVQRL-PO Portfolio (+21.68% Annual)',
                    data: avqrlGrowth,
                    borderColor: '#00d09c',
                    backgroundColor: 'rgba(0, 208, 156, 0.08)',
                    fill: true,
                    tension: 0.35,
                    borderWidth: 3,
                    pointRadius: 3,
                    pointBackgroundColor: '#00d09c'
                },
                {
                    label: 'S&P 500 Classical (+10.82%)',
                    data: sp500Growth,
                    borderColor: '#94a3b8',
                    borderDash: [5, 5],
                    fill: false,
                    tension: 0.35,
                    borderWidth: 2,
                    pointRadius: 0
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { boxWidth: 12, font: { family: "'Plus Jakarta Sans'", size: 11 }, color: '#475569' }
                },
                tooltip: { backgroundColor: '#1e293b' }
            },
            scales: {
                x: { grid: { color: '#f1f5f9' }, ticks: { color: '#64748b' } },
                y: { grid: { color: '#f1f5f9' }, ticks: { color: '#64748b', callback: v => v + '%' } }
            }
        }
    });
}

// Research Paper Figure 4: Risk-Return Scatter
function initRiskReturnScatterChart() {
    const ctx = document.getElementById('growwRiskReturnScatterChart');
    if (!ctx) return;

    if (riskReturnScatterInstance) riskReturnScatterInstance.destroy();

    // Data from Table I & Figure 4 in Paper
    const models = [
        { name: 'Markowitz (MVO)', risk: 14.21, ret: 10.82, color: '#94a3b8' },
        { name: 'Black-Litterman', risk: 13.84, ret: 12.35, color: '#64748b' },
        { name: 'DQN Agent', risk: 12.72, ret: 15.74, color: '#f59e0b' },
        { name: 'PPO Agent', risk: 11.95, ret: 17.21, color: '#3b82f6' },
        { name: 'Actor-Critic RL', risk: 11.63, ret: 18.05, color: '#5367ff' },
        { name: 'AVQRL-PO (Proposed)', risk: 9.85, ret: 21.68, color: '#00d09c' }
    ];

    riskReturnScatterInstance = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: models.map(m => ({
                label: m.name,
                data: [{ x: m.risk, y: m.ret }],
                backgroundColor: m.color,
                borderColor: m.color,
                pointRadius: m.name.includes('AVQRL') ? 10 : 7,
                pointHoverRadius: 12
            }))
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { boxWidth: 10, font: { size: 10 }, color: '#475569' }
                },
                tooltip: {
                    backgroundColor: '#1e293b',
                    callbacks: {
                        label: ctx => ` ${ctx.dataset.label} -> Return: ${ctx.parsed.y}%, Volatility Risk: ${ctx.parsed.x}%`
                    }
                }
            },
            scales: {
                x: {
                    title: { display: true, text: 'Portfolio Risk / Volatility (%)', color: '#64748b', font: { weight: 'bold' } },
                    grid: { color: '#f1f5f9' },
                    ticks: { color: '#64748b' }
                },
                y: {
                    title: { display: true, text: 'Annual Return (%)', color: '#64748b', font: { weight: 'bold' } },
                    grid: { color: '#f1f5f9' },
                    ticks: { color: '#64748b' }
                }
            }
        }
    });
}
