<<<<<<< HEAD
# Quantum Trade | AVQRL-PO Intelligent Stock Trading & Portfolio Platform

An institutional-grade, modern financial trading and portfolio management web application inspired by **Groww's clean light design language**, integrated with the breakthrough research paper:

> **"A Variational Quantum Reinforcement Learning Framework for Adaptive Portfolio Optimization in Dynamic Financial Markets"**  
> *Authors: Mohammed Ali Shaik, Yamsani Sai prasanna, Mula Nirnaya, Methuku Hindu, Pabbu Srivarsha*  
> *Department of Computer Science & Engineering, SR University, Warangal, Telangana, India*

---

## 🌟 What's New in Quantum Trade

1. **Dual Wallet System (Real vs. Demo Account)**:
   - **Original / Real Account Wallet**: Real capital balance ($25,480.00) with functional "+ Add Money" deposit gateway (Instant UPI, NetBanking, Debit/Credit Cards).
   - **Demo / Paper Trading Wallet**: Practice with $500,000.00 virtual capital to test algorithmic quantum strategies risk-free.
   - 1-click toggle between Real and Demo mode directly from the top navigation bar.

2. **Dedicated Separate Pages**:
   - 🧭 **Explore**: Market indices (S&P 500, NASDAQ, DJI, Quantum Index), top gainers & losers, asset allocation donut, and market news.
   - 📈 **Stocks (Market Universe)**: Dedicated stocks page displaying all S&P 500 companies with 52W High/Low, P/E ratios, volume, AVQRL Quantum Scores, and 1-click trade action.
   - ⚡ **Trade Terminal**: TradingView candlestick chart with Area Chart toggle, technical overlays (SMA 20, EMA 12), Level-2 market depth, time & sales tape, and delivery / intraday order ticket.
   - ⚛️ **Quantum AI Engine**: Variational quantum circuit canvas visualizer with adjustable Qubits & Depth, risk-aware reward sliders ($\alpha, \beta, \gamma$), Figure 3 convergence loop, and optimal asset weights $W^*$.
   - 💼 **Portfolio & Orders**:
     - **Active Holdings**: Current open stock investments, market value, and unrealized P&L.
     - **Booked Positions**: Closed positions with entry/exit prices and realized profit/loss.
     - **Completed Orders History**: Comprehensive chronological ledger of all executed buy/sell orders.
   - 👤 **Profile Page**: User identity (Nirnaya Mula, SR University), KYC Verified badge, PAN & Demat details, linked HDFC / SBI bank accounts, 2FA security, and statement downloads.
   - 🎧 **Customer Care**: 24x7 help desk, support ticket submission form, recent ticket tracker, and interactive Quantum AI chatbot.

3. **Groww-Style Light Theme**:
   - Clean white `#ffffff` cards and soft `#f8fafc` background.
   - Signature Groww Emerald Green (`#00d09c`), Coral Red (`#eb5b3c`), and Quantum Violet (`#5367ff`).

---

## 🔬 Mathematical Formulations (From Research Paper)

1. **Financial Feature Vector**:
   $$F_t = [R_t, M_t, V_t, TA_t]$$
2. **Portfolio State Representation**:
   $$S_t = \{F_t, W_t, R_t, V_t\}$$
3. **Quantum Feature Angle Encoding**:
   $$|S_t\rangle = \mathcal{E}(S_t)$$
4. **Variational Quantum Circuit (VQC) Policy Network**:
   $$|\psi(\theta)\rangle = U(\theta)|S_t\rangle$$
5. **Portfolio Allocation Action**:
   $$A_t = [w_1, w_2, \dots, w_n], \quad \sum_{i=1}^n w_i = 1, \quad 0 \le w_i \le 1$$
6. **Risk-Aware Reward Optimization**:
   $$R_t = \alpha P_t - \beta \text{Risk}_t - \gamma C_t$$
7. **Policy Parameter Objective**:
   $$\theta^* = \arg\max_\theta \mathbb{E}[R_t]$$

---

## 📊 Empirical Results (S&P 500 Dataset 2010–2025)

| Strategy | Annual Return (%) | Sharpe Ratio | Max Drawdown (%) | Volatility (%) | Sortino Ratio |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Markowitz MVO | 10.82% | 0.91 | -18.65% | 14.21% | 1.14 |
| Black-Litterman | 12.35% | 1.05 | -16.42% | 13.84% | 1.33 |
| DQN Portfolio Agent | 15.74% | 1.28 | -14.16% | 12.72% | 1.68 |
| PPO Portfolio Agent | 17.21% | 1.41 | -12.83% | 11.95% | 1.89 |
| Actor-Critic RL | 18.05% | 1.47 | -12.21% | 11.63% | 1.95 |
| **Quantum Trade (AVQRL-PO)** | **21.68%** | **1.82** | **-9.74%** | **9.85%** | **2.41** |

---

## 🚀 How to Run in VS Code

### Option 1: Python (Recommended - Zero External Installs)
1. Extract `AVQRL-Trading-Platform.zip` on your Desktop.
2. Open the folder in **VS Code** (`File > Open Folder...`).
3. Open a terminal in VS Code (`Ctrl + ~`) and execute:
   ```bash
   python server.py
   ```
4. It will launch `http://localhost:8080` automatically in your browser.

### Option 2: Live Server Extension
1. Right-click `index.html` in VS Code.
2. Select **"Open with Live Server"**.

### Option 3: Node.js
```bash
npm start
```
=======
# Capstone_project
A Variational Quantum Reinforcement Learning Framework for Adaptive Portfolio Optimization in Dynamic Financial Markets (AVQRL-PO)
>>>>>>> f5938a193219285e841b64c2fac50c7bf4b41f69
