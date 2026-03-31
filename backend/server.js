const express = require('express');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

/* =========================
   TEST ROUTE
========================= */
app.get('/', (req, res) => {
  res.send('Backend working');
});

/* =========================
   AUTH ROUTES
========================= */

// LOGIN
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Missing fields' });
  }

  return res.json({
    success: true,
    token: "dummy-token-123",
    user: {
      email,
      name: "Test User"
    }
  });
});

// SIGNUP
app.post('/api/auth/signup', (req, res) => {
  const { name, email, password, phone } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Missing fields' });
  }

  return res.json({
    success: true,
    token: "dummy-token-123",
    user: {
      name,
      email,
      phone
    }
  });
});

// VERIFY OTP
app.post('/api/auth/verify-otp', (req, res) => {
  res.json({ success: true });
});

// FORGOT PASSWORD
app.post('/api/auth/forgot-password', (req, res) => {
  res.json({ success: true });
});

// RESET PASSWORD
app.post('/api/auth/reset-password', (req, res) => {
  res.json({ success: true });
});

/* =========================
   GOLD ROUTES
========================= */

// CURRENT PRICE
app.get('/api/gold/current-price', (req, res) => {
  res.json({
    price: 6200,
    change: 50,
    changePercent: 0.8
  });
});

// PRICE HISTORY
app.get('/api/gold/price-history', (req, res) => {
  res.json({
    data: [
      { time: '10:00', price: 6000 },
      { time: '11:00', price: 6100 },
      { time: '12:00', price: 6200 },
      { time: '13:00', price: 6300 },
      { time: '14:00', price: 6400 },
      { time: '15:00', price: 6500 },
    ]
  });
});

/* =========================
   PORTFOLIO ROUTES
========================= */

// USER PORTFOLIO
app.get('/api/portfolio', (req, res) => {
  res.json({
    totalValue: 50000,
    totalGold: 10,
    totalInvested: 48000,
    profitLoss: 2000,
    profitLossPercentage: 4,
  });
});

/* =========================
   TRANSACTIONS
========================= */

app.get('/api/transactions', (req, res) => {
  res.json({
    transactions: []
  });
});

/* =========================
   USER ROUTES
========================= */

// PROFILE
app.get('/api/user/profile', (req, res) => {
  res.json({
    name: "Test User",
    email: "test@gmail.com"
  });
});

app.put('/api/user/profile', (req, res) => {
  res.json({ success: true });
});

app.post('/api/user/bank-account', (req, res) => {
  res.json({ success: true });
});

app.get('/api/user/bank-accounts', (req, res) => {
  res.json({ accounts: [] });
});

app.post('/api/user/kyc', (req, res) => {
  res.json({ success: true });
});

/* =========================
   BUY / SELL (OPTIONAL)
========================= */

app.post('/api/gold/buy', (req, res) => {
  res.json({ success: true });
});

app.post('/api/gold/sell', (req, res) => {
  res.json({ success: true });
});

/* =========================
   START SERVER
========================= */

app.listen(5000, '0.0.0.0', () => {
  console.log('Server running on http://192.168.1.46:5000');
});