require('dotenv').config();

const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// ---------- API ----------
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

// ---------- Static site ----------
app.use(express.static(path.join(__dirname, 'public')));

// ---------- Start ----------
db.init()
  .then(() => console.log('Database ready'))
  .catch((err) => console.error('Database setup failed:', err.message));

app.listen(PORT, '0.0.0.0', () => {
  console.log('Dev Ixample Mebsite Art running on port ' + PORT);
});