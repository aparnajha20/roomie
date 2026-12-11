import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';
import { Server as SocketIOServer } from 'socket.io';

const JWT_SECRET = process.env.JWT_SECRET || 'roomie-dev-hmac-secret-key-2026';

// Server-side only OTP store (stores HMAC-SHA256 hash + expiry, NEVER sent to frontend)
const serverOtpStore = new Map();

function hashOtpCode(target, code) {
  return crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${target.toLowerCase().trim()}:${code.trim()}`)
    .digest('hex');
}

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

  if (keyBuffer.length !== hashBuffer.length) return false;

  return crypto.timingSafeEqual(hashBuffer, keyBuffer);
}

export function signJwt(payload) {
  const header = Buffer.from(
    JSON.stringify({ alg: 'HS256', typ: 'JWT' })
  ).toString('base64url');

  const body = Buffer.from(
    JSON.stringify({
      ...payload,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 86400 * 7,
    })
  ).toString('base64url');

  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');

  return `${header}.${body}.${signature}`;
}

export function createRoomieApiMiddleware() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  const registeredAccounts = new Map();

  // Expose public client config at runtime for cloud deployments (GCP Cloud Run, AWS, Azure, DigitalOcean)
  app.get('/env-config.js', (_req, res) => {
    const publicEnv = {
      VITE_SUPABASE_URL: process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '',
      VITE_SUPABASE_PUBLISHABLE_KEY:
        process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || '',
    };
    res.type('application/javascript');
    res.send(`window.__ROOMIE_ENV__ = ${JSON.stringify(publicEnv)};`);
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'Roomie API & Compatibility Engine',
      integrations: {
        database: process.env.DATABASE_URL ? 'configured' : 'not connected',
        smtpEmail: Boolean(process.env.SMTP_EMAIL && process.env.SMTP_APP_PASSWORD),
        smsGateway: Boolean(
          process.env.FAST2SMS_API_KEY ||
            (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN)
        ),
      },
      timestamp: new Date().toISOString(),
    });
  });

  // ===========================================================================
  // REAL SERVER-SIDE OTP DISPATCH (Email via Gmail SMTP & SMS via Fast2SMS/Twilio)
  // ===========================================================================
  app.post('/api/otp/send', async (req, res) => {
    const { channel, email, phone } = req.body || {};
    const otpCode = crypto.randomInt(100000, 1000000).toString();
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes

    if (channel === 'email') {
      const cleanEmail = String(email || '').trim().toLowerCase();
      if (!cleanEmail || !cleanEmail.includes('@')) {
        return res.status(400).json({ ok: false, error: 'Valid Email ID is required.' });
      }

      const smtpUser = (process.env.SMTP_EMAIL || '').trim();
      const smtpPass = (process.env.SMTP_APP_PASSWORD || '').trim();

      if (!smtpUser || !smtpPass) {
        return res.status(400).json({
          ok: false,
          code: 'MISSING_SMTP_CONFIG',
          error:
            'To send real 6-digit OTP emails without Supabase rate limits, add SMTP_EMAIL and SMTP_APP_PASSWORD in your .env file.',
        });
      }

      try {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST || 'smtp.gmail.com',
          port: Number(process.env.SMTP_PORT || 465),
          secure: true,
          auth: {
            user: smtpUser,
            pass: smtpPass,
          },
        });

        await transporter.sendMail({
          from: `"Roomie Verification" <${smtpUser}>`,
          to: cleanEmail,
          subject: `${otpCode} is your Roomie Verification OTP`,
          html: `
            <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 16px;">
              <h2 style="color: #1f2937; margin-top: 0;">Roomie Account Verification</h2>
              <p style="color: #4b5563; font-size: 14px;">Use the 6-digit OTP below to verify your Roomie account. This code expires in 5 minutes:</p>
              <div style="background: #f5f3ff; border: 1px solid #ddd6fe; border-radius: 12px; padding: 16px; text-align: center; font-size: 28px; font-weight: 800; letter-spacing: 6px; color: #5b21b6;">
                ${otpCode}
              </div>
              <p style="color: #9ca3af; font-size: 12px; margin-top: 16px;">Never share this OTP with anyone.</p>
            </div>
          `,
        });

        serverOtpStore.set(cleanEmail, {
          hash: hashOtpCode(cleanEmail, otpCode),
          expiresAt,
        });

        return res.json({ ok: true, target: cleanEmail });
      } catch (err) {
        return res.status(500).json({
          ok: false,
          error: `SMTP Email Error: ${err.message || 'Check SMTP_EMAIL and SMTP_APP_PASSWORD in .env'}`,
        });
      }
    }

    if (channel === 'phone') {
      const digits = String(phone || '').replace(/\D/g, '').slice(-10);
      if (digits.length !== 10) {
        return res.status(400).json({ ok: false, error: 'Valid 10-digit mobile number is required.' });
      }

      const fast2smsKey = (process.env.FAST2SMS_API_KEY || '').trim();
      const twilioSid = (process.env.TWILIO_ACCOUNT_SID || '').trim();
      const twilioToken = (process.env.TWILIO_AUTH_TOKEN || '').trim();
      const twilioFrom = (process.env.TWILIO_PHONE_NUMBER || '').trim();

      // 1. Try Fast2SMS (Indian Mobile Numbers)
      if (fast2smsKey) {
        try {
          const resp = await fetch('https://www.fast2sms.com/dev/bulkV2', {
            method: 'POST',
            headers: {
              authorization: fast2smsKey,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              route: 'q',
              message: `Your Roomie verification OTP is ${otpCode}. Do not share this code with anyone.`,
              language: 'english',
              numbers: digits,
            }),
          });
          const data = await resp.json();
          if (!resp.ok || data.return === false) {
            return res.status(400).json({
              ok: false,
              error: data.message ? String(data.message) : 'Fast2SMS rejected the request.',
            });
          }

          serverOtpStore.set(digits, {
            hash: hashOtpCode(digits, otpCode),
            expiresAt,
          });
          return res.json({ ok: true, target: `+91 ${digits}` });
        } catch (err) {
          return res.status(500).json({ ok: false, error: `Fast2SMS error: ${err.message}` });
        }
      }

      // 2. Try Twilio SMS
      if (twilioSid && twilioToken && twilioFrom) {
        try {
          const authHeader = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
          const formData = new URLSearchParams();
          formData.append('To', `+91${digits}`);
          formData.append('From', twilioFrom);
          formData.append('Body', `Your Roomie verification OTP is ${otpCode}. Valid for 5 minutes.`);

          const resp = await fetch(
            `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`,
            {
              method: 'POST',
              headers: {
                Authorization: `Basic ${authHeader}`,
                'Content-Type': 'application/x-www-form-urlencoded',
              },
              body: formData.toString(),
            }
          );
          const data = await resp.json();
          if (!resp.ok) {
            return res.status(400).json({
              ok: false,
              error: data.message || 'Twilio SMS failed.',
            });
          }

          serverOtpStore.set(digits, {
            hash: hashOtpCode(digits, otpCode),
            expiresAt,
          });
          return res.json({ ok: true, target: `+91 ${digits}` });
        } catch (err) {
          return res.status(500).json({ ok: false, error: `Twilio error: ${err.message}` });
        }
      }

      return res.status(400).json({
        ok: false,
        code: 'MISSING_SMS_CONFIG',
        error:
          'To send real SMS to your mobile phone, add FAST2SMS_API_KEY or TWILIO credentials in .env (or enable Phone Provider in Supabase).',
      });
    }

    return res.status(400).json({ ok: false, error: 'Invalid OTP channel.' });
  });

  // ===========================================================================
  // REAL SERVER-SIDE OTP VERIFICATION
  // ===========================================================================
  app.post('/api/otp/verify', (req, res) => {
    const { channel, email, phone, token } = req.body || {};
    const cleanToken = String(token || '').trim();
    const key =
      channel === 'email'
        ? String(email || '').trim().toLowerCase()
        : String(phone || '').replace(/\D/g, '').slice(-10);

    const record = serverOtpStore.get(key);
    if (!record) {
      return res.status(400).json({
        ok: false,
        error: 'No active OTP found or expired. Please request a new OTP.',
      });
    }

    if (Date.now() > record.expiresAt) {
      serverOtpStore.delete(key);
      return res.status(400).json({
        ok: false,
        error: 'OTP has expired. Please click Resend OTP.',
      });
    }

    const expectedBuf = Buffer.from(record.hash, 'hex');
    const actualBuf = Buffer.from(hashOtpCode(key, cleanToken), 'hex');

    if (
      expectedBuf.length !== actualBuf.length ||
      !crypto.timingSafeEqual(expectedBuf, actualBuf)
    ) {
      return res.status(400).json({
        ok: false,
        error: 'Invalid 6-digit OTP code.',
      });
    }

    serverOtpStore.delete(key);
    return res.json({ ok: true });
  });

  app.post('/api/auth/register', (req, res) => {
    const {
      fullName,
      email,
      password,
      age,
      dateOfBirth,
      gender,
      preferredRoommateGender,
      currentCity,
    } = req.body || {};

    if (!fullName || !email || !password || age === undefined) {
      return res.status(400).json({
        error: 'Full name, email, password and age are required.',
      });
    }

    if (!Number.isFinite(Number(age)) || Number(age) < 18) {
      return res.status(400).json({
        error: 'You must be 18 years or older to join Roomie.',
      });
    }

    const normalizedEmail = String(email).toLowerCase().trim();

    if (registeredAccounts.has(normalizedEmail)) {
      return res.status(409).json({
        error: 'An account with this email already exists.',
      });
    }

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

    const token = signJwt({
      sub: userId,
      email: normalizedEmail,
      role: 'user',
    });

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
      return res.status(400).json({
        error: 'Email and password are required.',
      });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const existing = registeredAccounts.get(normalizedEmail);

    if (!existing || !verifyPassword(password, existing.passwordHash)) {
      return res.status(401).json({
        error: 'Invalid email or password.',
      });
    }

    const token = signJwt({
      sub: existing.id,
      email: normalizedEmail,
      role: 'user',
    });

    return res.json({
      token,
      user: {
        id: existing.id,
        fullName: existing.fullName,
        email: existing.email,
      },
    });
  });

  return app;
}

if (
  process.argv[1] &&
  process.argv[1].replace(/\\/g, '/').endsWith('/server/index.js')
) {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const distDir = path.resolve(__dirname, '..', 'dist');
  const app = createRoomieApiMiddleware();

  // Serve built Vite frontend in production cloud deployments (AWS, GCP, Azure, DigitalOcean)
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) {
        return next();
      }
      return res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = http.createServer(app);

  const io = new SocketIOServer(server, {
    cors: { origin: '*' },
  });

  io.on('connection', (socket) => {
    socket.on('chat:message', (msg) => {
      io.emit('chat:message', msg);
    });
  });

  const PORT = Number(process.env.PORT || 8080);

  server.listen(PORT, '0.0.0.0', () => {
    console.log(
      `Roomie Express + Socket.io Production Server listening on http://0.0.0.0:${PORT}`
    );
  });
}
