const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const { JWT_SECRET, DB_PASSWORD } = process.env;
if (!JWT_SECRET || Buffer.byteLength(JWT_SECRET, 'utf8') < 32 || DB_PASSWORD === undefined) {
  throw new Error('Set JWT_SECRET (at least 32 bytes) and DB_PASSWORD before starting the API.');
}

const app = express();
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:3000' }));
app.use(express.json());

const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: DB_PASSWORD,
  database: process.env.DB_NAME || 'smart_furniture_store'
});

function validCredentials(email, password) {
  return typeof email === 'string' && email.includes('@') && email.length <= 254
    && typeof password === 'string' && password.length > 0
    && Buffer.byteLength(password, 'utf8') <= 72;
}

app.post('/signup', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || name.length > 255 || !validCredentials(email, password)) {
    return res.status(400).json({ error: 'Enter a name, email and password.' });
  }

  try {
    const hashed = await bcrypt.hash(password, 10);
    await db.execute('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name.trim(), email, hashed]);
    return res.json({ message: 'User created successfully' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'User already exists' });
    }
    console.error('Signup database operation failed:', error.code);
    return res.status(500).json({ error: 'Unable to create account' });
  }
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!validCredentials(email, password)) {
    return res.status(400).json({ error: 'Enter an email and password.' });
  }

  try {
    const [rows] = await db.execute('SELECT id, name, password FROM users WHERE email = ? LIMIT 1', [email]);
    const [user] = rows;
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '1h' });
    return res.json({ token, name: user.name });
  } catch (error) {
    console.error('Login database operation failed:', error.code);
    return res.status(500).json({ error: 'Unable to sign in' });
  }
});

const port = Number(process.env.PORT || 3001);
app.listen(port, () => console.log(`Server running on port ${port}`));
