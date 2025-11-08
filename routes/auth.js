const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/database');
const router = express.Router();

// Register user
router.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!(name && email && password && role)) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  // Check if user exists
  db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length > 0) return res.status(400).json({ error: 'Email already registered' });

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    db.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, role],
      (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'User registered' });
      }
    );
  });
});

// Login user
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!(email && password)) return res.status(400).json({ error: 'Email and password required' });

  db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(400).json({ error: 'Email or password incorrect' });

    const user = results[0];
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json({ error: 'Email or password incorrect' });

    // Generate JWT
    const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, 'your_jwt_secret_key');
    res.json({ token });
  });
});

module.exports = router;