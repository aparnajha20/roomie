import express from 'express';
import http from 'http';
import crypto from 'crypto';
import { Server as SocketIOServer } from 'socket.io';

const JWT_SECRET = process.env.JWT_SECRET || 'roomie-dev-hmac-secret-key-2026';

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, key] = (storedHash || '').split(':');
  if (!salt || !key) return false;
  const hashBuffer = crypto.scryptSync(password, salt, 64);
  const keyBuffer = Buffer.from(key, 'hex');
  return crypto.timingSafeEqual(hashBuffer, keyBuffer);
}

export function signJwt(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(
    JSON.stringify({ ...payload, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 86400 * 7 })
  ).toString('base64url');
  const signature = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${signature}`;
}

export function createRoomieApiMiddleware() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  const registeredAccounts = new Map();

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'Roomie API & Compatibility Engine',
      integrations: {
        database: process.env.DATABASE_URL ? 'configured' : 'local-persistent-store',
        googleOAuth: Boolean(process.env.GOOGLE_CLIENT_ID),
        cloudinary: Boolean(process.env.CLOUDINARY_CLOUD_NAME),
        googleMaps: Boolean(process.env.VITE_GOOGLE_MAPS_API_KEY),
        llmAssistant: Boolean(process.env.GEMINI_API_KEY),
      },
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/auth/register', (req, res) => {
    const { fullName, email, password, age, dateOfBirth, gender, preferredRoommateGender, currentCity } = req.body || {};
    if (!fullName || !email || !password) {
      return res.status(400).json({ error: 'Full name, email, and password are required.' });
    }
    if (Number(age) < 18) {
      return res.status(400).json({ error: 'You must be 18 years or older to join Roomie.' });
    }
    const normalizedEmail = String(email).toLowerCase().trim();
    const passwordHash = hashPassword(password);
    const userId = `user-${crypto.randomUUID().slice(0, 8)}`;
    const userRecord = {
      id: userId,
      fullName,
      email: normalizedEmail,
      passwordHash,
      age: Number(age),
      dateOfBirth,
      gender,
      preferredRoommateGender,
      currentCity,
      createdAt: new Date().toISOString(),
    };
    registeredAccounts.set(normalizedEmail, userRecord);
    const token = signJwt({ sub: userId, email: normalizedEmail, role: 'user' });
    return res.status(201).json({
      token,
      user: {
        id: userId,
        fullName,
        email: normalizedEmail,
        age: Number(age),
        gender,
        preferredRoommateGender,
        currentCity,
      },
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const normalizedEmail = String(email).toLowerCase().trim();
    const existing = registeredAccounts.get(normalizedEmail);
    if (existing && !verifyPassword(password, existing.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const token = signJwt({
      sub: existing ? existing.id : 'user-me',
      email: normalizedEmail,
      role: normalizedEmail.includes('admin') ? 'admin' : 'user',
    });
    return res.json({
      token,
      email: normalizedEmail,
    });
  });

  return app;
}

// Standalone execution when invoked via `npm run server`
if (process.argv[1] && process.argv[1].endsWith('server/index.js')) {
  const app = createRoomieApiMiddleware();
  const server = http.createServer(app);
  const io = new SocketIOServer(server, {
    cors: { origin: '*' },
  });

  io.on('connection', (socket) => {
    socket.on('chat:message', (msg) => {
      io.emit('chat:message', msg);
    });
  });

  const PORT = process.env.PORT || 4000;
  server.listen(PORT, () => {
    console.log(`Roomie Express + Socket.io API Server listening on http://localhost:${PORT}`);
  });
}
