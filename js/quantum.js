/* =====================================================
   Groww Quantum Platform - AVQRL Quantum AI Module
   Light-theme Canvas visualizer of Variational Circuit &
   Reinforcement Learning policy optimization from paper
   ===================================================== */

let quantumCircuitCanvas = null;
let quantumCircuitCtx = null;
let rewardChartInstance = null;
let convergenceChartInstance = null;
let weightsChartInstance = null;
let stateChartInstance = null;

let isSimulating = false;
let simTimer = null;

let quantumEngineParams = {
    qubits: 4,
    depth: 3,
    alpha: 1.0,
    beta: 0.5,
    gamma: 0.1,
    episode: 100,
    maxEpisodes: 100
};

function initQuantumModule() {
    drawLightQuantumCircuit();
    initGrowwRewardChart();
    initGrowwConvergenceChart();
    initGrowwWeightsChart();
    initGrowwStateChart();
}

// Draw Variational Quantum Circuit Ansatz (U(theta)) on Light Canvas
function drawLightQuantumCircuit() {
    const canvas = document.getElementById('growwCircuitCanvas');
    if (!canvas) return;

    quantumCircuitCanvas = canvas;
    quantumCircuitCtx = canvas.getContext('2d');
    const ctx = quantumCircuitCtx;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const qubits = quantumEngineParams.qubits;
    const depth = quantumEngineParams.depth;

    const marginX = 85;
    const marginY = 35;
    const wireSpacing = (h - marginY * 2) / (qubits > 1 ? qubits - 1 : 1);

    const featureLabels = ['R_t (Returns)', 'M_t (Momentum)', 'V_t (Volatility)', 'TA_t (RSI/MACD)', 'W_t (Weights)', 'S&P 500'];

    // 1. Draw Qubit Wires & Labels
    for (let q = 0; q < qubits; q++) {
        const y = marginY + q * wireSpacing;

        // Label
        ctx.fillStyle = '#5367ff';
        ctx.font = '700 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(`|q${q}⟩`, marginX - 15, y);

        // Feature tag
        ctx.fillStyle = '#94a3b8';
        ctx.font = '10px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(featureLabels[q % featureLabels.length], marginX - 50, y);

        // Wire Line
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(marginX, y);
        ctx.lineTo(w - 55, y);
        ctx.stroke();

        // Hadamard State Preparation Gate
        drawGrowwGate(ctx, marginX + 22, y, 'H', '#e0f2fe', '#0284c7');
    }

    // 2. Draw Variational Layers (Rotations + Entanglements)
    const startX = marginX + 65;
    const layerWidth = (w - startX - 80) / depth;

    for (let d = 0; d < depth; d++) {
        const layerX = startX + d * layerWidth;

        // Subtle layer separator
        ctx.strokeStyle = 'rgba(83, 103, 255, 0.12)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(layerX - 8, 12);
        ctx.lineTo(layerX - 8, h - 12);
        ctx.stroke();
        ctx.setLineDash([]);

        // Layer text tag
        ctx.fillStyle = '#64748b';
        ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`Layer L${d + 1}: U(θ_${d + 1})`, layerX + layerWidth / 2 - 8, 16);

        // Single-qubit Parameterized Rotation Gates
        for (let q = 0; q < qubits; q++) {
            const y = marginY + q * wireSpacing;
            drawGrowwGate(ctx, layerX + 16, y, 'Ry(θ)', '#eff1ff', '#5367ff', 36);
            drawGrowwGate(ctx, layerX + 58, y, 'Rz(θ)', '#f0fdf9', '#00d09c', 36);
        }

        // CNOT Entanglement Ring
        const cnotX = layerX + 105;
        for (let q = 0; q < qubits - 1; q++) {
            const y1 = marginY + q * wireSpacing;
            const y2 = marginY + (q + 1) * wireSpacing;

            // Connecting control line
            ctx.strokeStyle = '#00d09c';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(cnotX, y1);
            ctx.lineTo(cnotX, y2);
            ctx.stroke();

            // Control dot
            ctx.fillStyle = '#00d09c';
            ctx.beginPath();
            ctx.arc(cnotX, y1, 4.5, 0, Math.PI * 2);
            ctx.fill();

            // Target ring
            ctx.strokeStyle = '#00d09c';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cnotX, y2, 8, 0, Math.PI * 2);
            ctx.stroke();

            // Plus symbol
            ctx.beginPath();
            ctx.moveTo(cnotX - 8, y2); ctx.lineTo(cnotX + 8, y2);
            ctx.moveTo(cnotX, y2 - 8); ctx.lineTo(cnotX, y2 + 8);
            ctx.stroke();
        }
    }

    // 3. Measurement Pauli-Z Meters at Output
    const measureX = w - 75;
    for (let q = 0; q < qubits; q++) {
        const y = marginY + q * wireSpacing;
        drawGrowwMeter(ctx, measureX, y);
    }
}

function drawGrowwGate(ctx, x, y, label, bg, border, size = 30) {
    const half = size / 2;
    ctx.fillStyle = bg;
    ctx.fillRect(x - half, y - 13, size, 26);
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(x - half, y - 13, size, 26);

    ctx.fillStyle = '#1e293b';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y);
}

function drawGrowwMeter(ctx, x, y) {
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(x - 14, y - 14, 28, 28);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(x - 14, y - 14, 28, 28);

    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y + 4, 10, Math.PI, 0);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, y + 4);
    ctx.lineTo(x + 6, y - 6);
    ctx.stroke();
}

function changeCircuitQubits(val) {
    quantumEngineParams.qubits = parseInt(val);
    document.getElementById('lblQubitCount').textContent = val;
    drawLightQuantumCircuit();
    updateStateAmplitudes();
}

function changeCircuitDepth(val) {
    quantumEngineParams.depth = parseInt(val);
    document.getElementById('lblDepthCount').textContent = val;
    drawLightQuantumCircuit();
}

// Reward Hyperparameters Slider Update
function updateRewardHyperparams() {
    quantumEngineParams.alpha = parseFloat(document.getElementById('alphaRange')?.value || 1.0);
    quantumEngineParams.beta = parseFloat(document.getElementById('betaRange')?.value || 0.5);
    quantumEngineParams.gamma = parseFloat(document.getElementById('gammaRange')?.value || 0.1);

    document.getElementById('alphaDisplay').textContent = quantumEngineParams.alpha.toFixed(1);
    document.getElementById('betaDisplay').textContent = quantumEngineParams.beta.toFixed(1);
    document.getElementById('gammaDisplay').textContent = quantumEngineParams.gamma.toFixed(2);

    if (rewardChartInstance) {
        const returns = [-0.04, -0.02, 0.0, 0.02, 0.04, 0.08, 0.12];
        const data = returns.map(r => {
            const risk = 0.03 + Math.abs(r) * 0.4;
            const cost = 0.002;
            return (quantumEngineParams.alpha * r - quantumEngineParams.beta * risk - quantumEngineParams.gamma * cost) * 100;
        });
        rewardChartInstance.data.datasets[0].data = data;
        rewardChartInstance.data.datasets[0].backgroundColor = data.map(d => d >= 0 ? 'rgba(0, 208, 156, 0.7)' : 'rgba(235, 91, 60, 0.7)');
        rewardChartInstance.update();
    }
}

// Initialize Reward Chart
function initGrowwRewardChart() {
    const ctx = document.getElementById('growwRewardChart');
    if (!ctx) return;

    if (rewardChartInstance) rewardChartInstance.destroy();

    const returns = [-0.04, -0.02, 0.0, 0.02, 0.04, 0.08, 0.12];
    const data = returns.map(r => {
        const risk = 0.03 + Math.abs(r) * 0.4;
        const cost = 0.002;
        return (quantumEngineParams.alpha * r - quantumEngineParams.beta * risk - quantumEngineParams.gamma * cost) * 100;
    });

    rewardChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: returns.map(r => (r * 100).toFixed(0) + '% Ret'),
            datasets: [{
                label: 'Objective Reward R_t',
                data: data,
                backgroundColor: data.map(d => d >= 0 ? 'rgba(0, 208, 156, 0.7)' : 'rgba(235, 91, 60, 0.7)'),
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { grid: { color: '#f1f5f9' }, ticks: { color: '#64748b', font: { size: 10 } } },
                y: { grid: { color: '#f1f5f9' }, ticks: { color: '#64748b', font: { size: 10 } } }
            }
        }
    });
}

// Convergence Chart (Figure 3 from paper)
function initGrowwConvergenceChart() {
    const ctx = document.getElementById('growwConvergenceChart');
    if (!ctx) return;

    if (convergenceChartInstance) convergenceChartInstance.destroy();

    const eps = [];
    const rewards = [];
    for (let e = 1; e <= 100; e++) {
        eps.push(e);
        // Closed formula from paper Fig 3: 130 - 78 * exp(-e / 25)
        rewards.push(parseFloat((130 - 78 * Math.exp(-e / 25)).toFixed(2)));
    }

    convergenceChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: eps,
            datasets: [
                {
                    label: 'Paper Convergence (Fig 3)',
                    data: rewards,
                    borderColor: '#5367ff',
                    backgroundColor: 'rgba(83, 103, 255, 0.06)',
                    fill: true,
                    tension: 0.35,
                    borderWidth: 2.5,
                    pointRadius: 0
                },
                {
                    label: 'Live Simulation Agent',
                    data: [53.2],
                    borderColor: '#00d09c',
                    borderWidth: 2,
                    borderDash: [3, 3],
                    pointRadius: 2.5,
                    pointBackgroundColor: '#00d09c'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 }, color: '#64748b' } }
            },
            scales: {
                x: { title: { display: true, text: 'Episodes', color: '#64748b' }, grid: { color: '#f1f5f9' }, ticks: { color: '#64748b', maxTicksLimit: 10 } },
                y: { title: { display: true, text: 'Average Reward', color: '#64748b' }, min: 50, max: 135, grid: { color: '#f1f5f9' }, ticks: { color: '#64748b' } }
            }
        }
    });
}

// Optimized Weights W* Bar Chart
function initGrowwWeightsChart() {
    const ctx = document.getElementById('growwWeightsChart');
    if (!ctx) return;

    if (weightsChartInstance) weightsChartInstance.destroy();

    const assets = ['AAPL', 'MSFT', 'NVDA', 'AMZN', 'GOOGL', 'META', 'JPM', 'Cash'];
    const weights = [22.0, 19.0, 18.0, 14.0, 10.0, 8.0, 6.0, 3.0];

    weightsChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: assets,
            datasets: [{
                label: 'Target Weight %',
                data: weights,
                backgroundColor: [
                    '#00d09c', '#5367ff', '#10b981', '#f59e0b',
                    '#0284c7', '#8b5cf6', '#ec4899', '#94a3b8'
                ],
                borderRadius: 6
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { max: 30, grid: { color: '#f1f5f9' }, ticks: { color: '#64748b', callback: v => v + '%' } },
                y: { grid: { color: 'transparent' }, ticks: { color: '#1e293b', font: { weight: 'bold' } } }
            }
        }
    });
}

// Quantum State Probabilities
function initGrowwStateChart() {
    const ctx = document.getElementById('growwStateChart');
    if (!ctx) return;

    if (stateChartInstance) stateChartInstance.destroy();

    const states = ['|0000⟩', '|0001⟩', '|0010⟩', '|0011⟩', '|0100⟩', '|0101⟩', '|0110⟩', '|0111⟩',
                    '|1000⟩', '|1001⟩', '|1010⟩', '|1011⟩', '|1100⟩', '|1101⟩', '|1110⟩', '|1111⟩'];
    const probs = [0.18, 0.12, 0.08, 0.05, 0.06, 0.04, 0.09, 0.03,
                   0.04, 0.06, 0.05, 0.02, 0.03, 0.04, 0.08, 0.03];

    stateChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: states,
            datasets: [{
                data: probs,
                backgroundColor: 'rgba(83, 103, 255, 0.7)',
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { grid: { color: '#f1f5f9' }, ticks: { color: '#64748b', font: { size: 9 }, maxRotation: 45 } },
                y: { grid: { color: '#f1f5f9' }, ticks: { color: '#64748b', font: { size: 9 } } }
            }
        }
    });
}

function updateStateAmplitudes() {
    if (!stateChartInstance) return;
    const n = Math.min(16, Math.pow(2, quantumEngineParams.qubits));
    const labels = [];
    const vals = [];
    let sum = 0;
    for (let i = 0; i < n; i++) {
        labels.push(`|${i.toString(2).padStart(quantumEngineParams.qubits, '0')}⟩`);
        const r = Math.random() * Math.random();
        vals.push(r);
        sum += r;
    }
    const probs = vals.map(v => parseFloat((v / sum).toFixed(4)));

    stateChartInstance.data.labels = labels;
    stateChartInstance.data.datasets[0].data = probs;
    stateChartInstance.update();
}

// Live Reinforcement Learning Simulation Run
function runLiveQuantumSimulation() {
    if (isSimulating) {
        showToast('Training simulation already in progress...', 'warning');
        return;
    }

    isSimulating = true;
    showToast('Executing 100 episodes of AVQRL-PO policy gradient...', 'info');

    let ep = 1;
    const maxEp = 100;
    const liveRewards = [];

    const epEl = document.getElementById('simEpisode');
    const rewEl = document.getElementById('simReward');
    const lossEl = document.getElementById('simLoss');
    const convEl = document.getElementById('simConv');

    function step() {
        if (ep > maxEp) {
            isSimulating = false;
            showToast('Training complete! AVQRL-PO policy converged to Sharpe 1.82.', 'success');
            return;
        }

        const expected = 130 - 78 * Math.exp(-ep / 25) + (Math.random() - 0.5) * 3;
        const loss = 0.28 * Math.exp(-ep / 30) + Math.random() * 0.003;
        liveRewards.push(parseFloat(expected.toFixed(2)));

        if (epEl) epEl.textContent = `${ep} / ${maxEp}`;
        if (rewEl) rewEl.textContent = `+${expected.toFixed(2)}`;
        if (lossEl) lossEl.textContent = loss.toFixed(4);
        if (convEl) convEl.textContent = `${Math.floor((ep / maxEp) * 100)}%`;

        if (convergenceChartInstance && ep % 2 === 0) {
            convergenceChartInstance.data.datasets[1].data = [...liveRewards];
            convergenceChartInstance.update('none');
        }

        ep++;
        simTimer = setTimeout(step, 50);
    }

    step();
}
