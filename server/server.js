const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('node:path');

const { JWT_SECRET, DB_PASSWORD } = process.env;
if (!JWT_SECRET || Buffer.byteLength(JWT_SECRET, 'utf8') < 32 || DB_PASSWORD === undefined) {
  throw new Error('Set JWT_SECRET (at least 32 bytes) and DB_PASSWORD before starting the API.');
}

const app = express();
app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.disable('x-powered-by');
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

const sessionCookie = 'showroom_session';
const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.COOKIE_SECURE === '1',
  path: '/'
};

function establishSession(res, user) {
  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '1h', audience: 'showroom' });
  res.cookie(sessionCookie, token, { ...cookieOptions, maxAge: 3600000 });
  return res.json({ user: { name: user.name, email: user.email } });
}

app.get('/api/health', async (_, res) => {
  try {
    await db.query('SELECT 1');
    return res.json({ status: 'ready' });
  } catch {
    return res.status(503).json({ status: 'database unavailable' });
  }
});

app.get('/api/session', async (req, res) => {
  const cookie = req.headers.cookie?.split(';').map(value => value.trim())
    .find(value => value.startsWith(sessionCookie + '='));
  let id;
  try {
    id = jwt.verify(cookie?.slice(sessionCookie.length + 1), JWT_SECRET, {
      audience: 'showroom', algorithms: ['HS256']
    }).id;
  } catch {
    return res.status(401).json({ error: 'Sign in to continue.' });
  }
  try {
    const [[user]] = await db.execute('SELECT name, email FROM users WHERE id = ?', [id]);
    if (!user) return res.status(401).json({ error: 'Sign in to continue.' });
    return res.json({ user });
  } catch {
    return res.status(503).json({ error: 'Account service is unavailable.' });
  }
});

app.post('/api/logout', (_, res) => {
  res.clearCookie(sessionCookie, cookieOptions).json({ ok: true });
});

app.post(['/api/signup', '/signup'], async (req, res) => {
  const { name, email, password } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || name.length > 255 || (!validCredentials(email, password) || password.length < 12)) {
    return res.status(400).json({ error: 'Enter a name, email and password of at least 12 characters.' });
  }

  try {
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await db.execute('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name.trim(), email, hashed]);
    if (req.path === '/signup') return res.json({ message: 'User created successfully' });
    return establishSession(res, { id: result.insertId, name: name.trim(), email });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'User already exists' });
    }
    console.error('Signup database operation failed:', error.code);
    return res.status(500).json({ error: 'Unable to create account' });
  }
});

app.post(['/api/login', '/login'], async (req, res) => {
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
    if (req.path === '/api/login') return establishSession(res, { ...user, email });
    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '1h' });
    return res.json({ token, name: user.name });
  } catch (error) {
    console.error('Login database operation failed:', error.code);
    return res.status(500).json({ error: 'Unable to sign in' });
  }
});

app.use('/api', (_, res) => res.status(404).json({ error: 'API route unavailable.' }));
const buildDirectory = path.resolve(__dirname, '../build');
app.use(express.static(buildDirectory));
app.get('/{*path}', (_, res) => res.sendFile(path.join(buildDirectory, 'index.html')));

const port = Number(process.env.PORT || 3001);
app.listen(port, () => console.log(`Server running on port ${port}`));
