require('dotenv').config();

const express = require('express');
const path = require('path');
const db = require('./db');

// Stripe is optional: without a key the site still runs and /pay.html explains why checkout is off.
const stripe = process.env.STRIPE_SECRET_KEY
  ? require('stripe')(process.env.STRIPE_SECRET_KEY)
  : null;

// Prices live on the server only, so a browser can never change what it pays. Amounts are in cents.
const PRODUCTS = {
  dropin: { name: 'Drop-in Class', amount: 2000 },
  pass10: { name: '10-Class Pass', amount: 15000 },
  gear: { name: 'Starter Gear Pack', amount: 8500 }
};

const app = express();
const PORT = process.env.PORT || 3000;

app.set('trust proxy', 1); // Render sits behind a proxy; this makes req.protocol report https
app.use(express.json());

// ---------- Student / check-in API ----------
app.get('/api/students', async (req, res) => {
  try {
    res.json(await db.listStudents());
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Database unavailable' });
  }
});

app.get('/api/students/:id/checkins', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Bad student id' });

  try {
    res.json(await db.listCheckins(id, 10));
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Database unavailable' });
  }
});

app.post('/api/checkins', async (req, res) => {
  const body = req.body || {};
  const studentId = parseInt(body.studentId, 10);
  const className = String(body.className || '');
  const classTime = String(body.classTime || '');

  if (!Number.isInteger(studentId)) return res.status(400).json({ error: 'Bad student id' });
  if (!db.CLASSES.includes(className)) return res.status(400).json({ error: 'Unknown class' });
  if (!/^\d{1,2}:\d{2}(am|pm)$/.test(classTime)) return res.status(400).json({ error: 'Bad time' });

  try {
    res.status(201).json(await db.addCheckin(studentId, className, classTime));
  } catch (err) {
    if (err.code === '23503') return res.status(400).json({ error: 'Student not found' });
    console.error(err.message);
    res.status(500).json({ error: 'Database unavailable' });
  }
});

// ---------- Payments API (Stripe Checkout, demo) ----------
app.get('/api/products', (req, res) => {
  res.json({
    configured: Boolean(stripe),
    products: Object.keys(PRODUCTS).map((id) => ({
      id: id,
      name: PRODUCTS[id].name,
      amount: PRODUCTS[id].amount
    }))
  });
});

app.post('/api/create-checkout-session', async (req, res) => {
  if (!stripe) {
    return res.status(503).json({ error: 'Stripe is not configured (missing STRIPE_SECRET_KEY).' });
  }

  const productId = String((req.body && req.body.productId) || '');
  if (!Object.prototype.hasOwnProperty.call(PRODUCTS, productId)) {
    return res.status(400).json({ error: 'Unknown product' });
  }
  const product = PRODUCTS[productId];

  try {
    const base = req.protocol + '://' + req.get('host');
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [{
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: product.amount,
          product_data: { name: product.name }
        }
      }],
      success_url: base + '/pay.html?status=success',
      cancel_url: base + '/pay.html?status=cancel'
    });
    res.json({ url: session.url });
  } catch (err) {
    console.error('Stripe error:', err.message);
    res.status(500).json({ error: 'Could not start checkout.' });
  }
});

// ---------- Static site ----------
app.use(express.static(path.join(__dirname, 'public')));

// ---------- Start ----------
db.init()
  .then(() => console.log('Database ready'))
  .catch((err) => console.error('Database setup failed:', err.message));

app.listen(PORT, '0.0.0.0', () => {
  console.log('Dev Ixample Mebsite Art running on port ' + PORT);
  console.log(stripe ? 'Stripe: enabled' : 'Stripe: disabled (no STRIPE_SECRET_KEY)');
});