import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import {
  ACCESS_RESTRICTED_MESSAGE,
  getDefaultDisplayName,
  isPhoneWhitelisted,
  verifyFixedCredential,
} from '../config/whitelist.js';
import { dbGet, dbInsertReturningId, dbRun } from '../db/database.js';
import { normalizePhone } from '../services/otpService.js';
import {
  AUTH_COOKIE_NAME,
  clearAuthCookie,
  setAuthCookie,
  signSessionToken,
} from '../middleware/auth.js';

import { ALL_OBJECTIVE_TRACK_IDS } from '../data/syllabusKnowledgeBase.js';
import { ensureUserMainsHubRows } from '../services/unlockService.js';

export const authRouter = Router();

async function ensureUserTrackProgress(userId: number): Promise<void> {
  const now = new Date().toISOString();
  for (const trackId of ALL_OBJECTIVE_TRACK_IDS) {
    await dbRun(
      `INSERT INTO track_progress (user_id, track_id, unlocked_up_to, updated_at)
       VALUES (?, ?, 1, ?)
       ON CONFLICT(user_id, track_id) DO NOTHING`,
      [userId, trackId, now]
    );
  }
  await ensureUserMainsHubRows(userId);
}

async function handleDirectPasswordAuth(
  req: import('express').Request,
  res: import('express').Response,
  isSignup: boolean
) {
  const { phone: rawPhone, password, fullName } = req.body as {
    phone?: string;
    password?: string;
    fullName?: string;
  };

  const phone = normalizePhone(rawPhone || '');
  if (!phone) {
    res.status(400).json({
      error: 'कृपया वैध १०-अंकी भारतीय मोबाईल क्रमांक (+91) प्रविष्ट करा. (Enter a valid 10-digit Indian mobile number.)',
    });
    return;
  }

  if (!isPhoneWhitelisted(phone)) {
    res.status(403).json({ error: ACCESS_RESTRICTED_MESSAGE });
    return;
  }

  if (!password || !verifyFixedCredential(phone, password)) {
    res.status(401).json({
      error: 'चुकीचा मोबाईल क्रमांक किंवा पासवर्ड. (Invalid mobile number or password.)',
    });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const existing = await dbGet<{ id: number; phone: string; full_name: string }>(
    `SELECT id, phone, full_name FROM users WHERE phone = ?`,
    [phone]
  );

  const cleanInputName = (fullName || '').trim();
  let userId: number;
  let resolvedName: string;

  if (existing) {
    userId = existing.id;
    resolvedName =
      isSignup && cleanInputName
        ? cleanInputName
        : existing.full_name || getDefaultDisplayName(phone);
    await dbRun(
      `UPDATE users SET full_name = ?, password_hash = ?, is_verified = 1 WHERE id = ?`,
      [resolvedName, passwordHash, userId]
    );
  } else {
    resolvedName = cleanInputName || getDefaultDisplayName(phone);
    userId = await dbInsertReturningId(
      `INSERT INTO users (phone, full_name, password_hash, is_verified, created_at)
       VALUES (?, ?, ?, 1, ?)
       RETURNING id`,
      [phone, resolvedName, passwordHash, new Date().toISOString()]
    );
  }

  await ensureUserTrackProgress(userId);
  const token = signSessionToken({ userId, phone });
  setAuthCookie(res, token);

  res.json({
    requiresOtp: false,
    message: 'लॉगिन यशस्वी! (Signed in successfully.)',
    token,
    user: {
      id: userId,
      phone,
      fullName: resolvedName,
    },
  });
}

authRouter.post('/signup', async (req, res) => {
  try {
    await handleDirectPasswordAuth(req, res, true);
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Failed to sign up.' });
  }
});

authRouter.post('/login', async (req, res) => {
  try {
    await handleDirectPasswordAuth(req, res, false);
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed.' });
  }
});

authRouter.post('/request-otp', async (req, res) => {
  try {
    const mode = (req.body as { mode?: string })?.mode;
    await handleDirectPasswordAuth(req, res, mode === 'signup');
  } catch (err) {
    console.error('Auth error:', err);
    res.status(500).json({ error: 'Authentication failed.' });
  }
});

authRouter.post('/resend-otp', (_req, res) => {
  res.status(410).json({ error: 'OTP is disabled; sign in directly with mobile and password.' });
});

authRouter.post('/verify-otp', (_req, res) => {
  res.status(410).json({ error: 'OTP is disabled; sign in directly with mobile and password.' });
});

authRouter.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Logged out successfully.' });
});

authRouter.get('/me', async (req, res) => {
  try {
    const cookieToken = req.cookies?.[AUTH_COOKIE_NAME] as string | undefined;
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
    const token = cookieToken || bearerToken;

    if (!token) {
      res.json({ user: null });
      return;
    }

    const decoded = jwt.verify(token, env.jwtSecret) as { userId: number };
    const userRow = await dbGet<{ id: number; phone: string; full_name: string; is_verified: number }>(
      `SELECT id, phone, full_name, is_verified FROM users WHERE id = ?`,
      [decoded.userId]
    );

    if (!userRow || userRow.is_verified !== 1 || !isPhoneWhitelisted(userRow.phone)) {
      res.json({ user: null });
      return;
    }

    res.json({
      user: {
        id: userRow.id,
        phone: userRow.phone,
        fullName: userRow.full_name,
      },
    });
  } catch {
    res.json({ user: null });
  }
});
