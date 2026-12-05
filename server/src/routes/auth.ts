import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ACCESS_RESTRICTED_MESSAGE, isPhoneWhitelisted } from '../config/whitelist.js';
import { db } from '../db/database.js';
import { normalizeIndianPhone, otpService, type OtpPurpose } from '../services/otpService.js';
import {
  AUTH_COOKIE_NAME,
  clearAuthCookie,
  setAuthCookie,
  signSessionToken,
} from '../middleware/auth.js';

import { ALL_OBJECTIVE_TRACK_IDS } from '../data/syllabusKnowledgeBase.js';
import { ensureUserMainsHubRows } from '../services/unlockService.js';

export const authRouter = Router();

function ensureUserTrackProgress(userId: number): void {
  const now = new Date().toISOString();
  const stmt = db.prepare(
    `INSERT OR IGNORE INTO track_progress (user_id, track_id, unlocked_up_to, updated_at) VALUES (?, ?, 1, ?)`
  );
  for (const trackId of ALL_OBJECTIVE_TRACK_IDS) {
    stmt.run(userId, trackId, now);
  }
  ensureUserMainsHubRows(userId);
}

async function handleSignupCredentialStep(req: import('express').Request, res: import('express').Response) {
  const { phone: rawPhone, password, fullName } = req.body as {
    phone?: string;
    password?: string;
    fullName?: string;
  };

  const phone = normalizeIndianPhone(rawPhone || '');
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

  if (!password || password.length < 6) {
    res.status(400).json({
      error: 'पासवर्ड किमान ६ अक्षरांचा असावा. (Password must be at least 6 characters.)',
    });
    return;
  }

  const name = (fullName || '').trim() || 'MPSC Aspirant';
  const existing = db
    .prepare(`SELECT id, is_verified FROM users WHERE phone = ?`)
    .get(phone) as { id: number; is_verified: number } | undefined;

  if (existing && existing.is_verified === 1) {
    res.status(409).json({
      error: 'या मोबाईल क्रमांकाचे खाते आधीच अस्तित्वात आहे. कृपया लॉगिन करा. (Account already exists. Please login.)',
    });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const now = new Date().toISOString();

  if (existing) {
    db.prepare(`UPDATE users SET full_name = ?, password_hash = ? WHERE id = ?`).run(
      name,
      passwordHash,
      existing.id
    );
  } else {
    db.prepare(
      `INSERT INTO users (phone, full_name, password_hash, is_verified, created_at)
       VALUES (?, ?, ?, 0, ?)`
    ).run(phone, name, passwordHash, now);
  }

  const otp = await otpService.issueOtp(phone, 'signup');

  res.json({
    requiresOtp: true,
    message: 'खाते पडताळणीसाठी ६-अंकी OTP पाठवला आहे. (6-digit OTP sent for verification.)',
    phone,
    purpose: 'signup' as OtpPurpose,
    expiresInSeconds: otp.expiresInSeconds,
    devOtp: otp.devOtp,
  });
}

async function handleLoginCredentialStep(req: import('express').Request, res: import('express').Response) {
  const { phone: rawPhone, password } = req.body as {
    phone?: string;
    password?: string;
  };

  const phone = normalizeIndianPhone(rawPhone || '');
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

  if (!password) {
    res.status(400).json({
      error: 'पासवर्ड आवश्यक आहे. (Password is required.)',
    });
    return;
  }

  const user = db
    .prepare(`SELECT id, phone, full_name, password_hash, is_verified FROM users WHERE phone = ?`)
    .get(phone) as
    | {
        id: number;
        phone: string;
        full_name: string;
        password_hash: string;
        is_verified: number;
      }
    | undefined;

  if (!user) {
    res.status(401).json({
      error: 'चुकीचा मोबाईल क्रमांक किंवा पासवर्ड. (Invalid mobile number or password.)',
    });
    return;
  }

  const passwordMatches = await bcrypt.compare(password, user.password_hash);
  if (!passwordMatches) {
    res.status(401).json({
      error: 'चुकीचा मोबाईल क्रमांक किंवा पासवर्ड. (Invalid mobile number or password.)',
    });
    return;
  }

  const purpose: OtpPurpose = user.is_verified === 1 ? 'login' : 'signup';
  const otp = await otpService.issueOtp(phone, purpose);

  res.json({
    requiresOtp: true,
    message: 'पासवर्ड पडताळणी यशस्वी. लॉगिनसाठी ६-अंकी OTP प्रविष्ट करा. (Password verified. Enter 6-digit OTP.)',
    phone,
    purpose,
    expiresInSeconds: otp.expiresInSeconds,
    devOtp: otp.devOtp,
  });
}

authRouter.post('/signup', async (req, res) => {
  try {
    await handleSignupCredentialStep(req, res);
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Failed to start signup.' });
  }
});

authRouter.post('/login', async (req, res) => {
  try {
    await handleLoginCredentialStep(req, res);
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed.' });
  }
});

/**
 * Unified Step 1 & Resend endpoint (`/api/auth/request-otp`):
 * - If password/mode is provided: validates credentials & generates OTP.
 * - If called without password (resend): verifies whitelisted user exists and re-issues OTP.
 */
authRouter.post('/request-otp', async (req, res) => {
  try {
    const { phone: rawPhone, password, purpose, mode } = req.body as {
      phone?: string;
      password?: string;
      purpose?: OtpPurpose;
      mode?: OtpPurpose;
    };

    const resolvedMode = mode || (password !== undefined ? purpose || 'login' : undefined);
    if (resolvedMode === 'signup' && password !== undefined) {
      await handleSignupCredentialStep(req, res);
      return;
    }
    if (resolvedMode === 'login' && password !== undefined) {
      await handleLoginCredentialStep(req, res);
      return;
    }

    const phone = normalizeIndianPhone(rawPhone || '');
    if (!phone) {
      res.status(400).json({ error: 'Invalid mobile number.' });
      return;
    }

    if (!isPhoneWhitelisted(phone)) {
      res.status(403).json({ error: ACCESS_RESTRICTED_MESSAGE });
      return;
    }

    const user = db.prepare(`SELECT id, is_verified FROM users WHERE phone = ?`).get(phone) as
      | { id: number; is_verified: number }
      | undefined;
    if (!user) {
      res.status(404).json({ error: 'No account found for this mobile number.' });
      return;
    }

    const otpPurpose: OtpPurpose =
      purpose === 'signup' || user.is_verified !== 1 ? 'signup' : 'login';
    const otp = await otpService.issueOtp(phone, otpPurpose);

    res.json({
      requiresOtp: true,
      message: 'नवीन ६-अंकी OTP पाठवला आहे. (A new 6-digit OTP has been sent.)',
      phone,
      purpose: otpPurpose,
      expiresInSeconds: otp.expiresInSeconds,
      devOtp: otp.devOtp,
    });
  } catch (err) {
    console.error('Request OTP error:', err);
    res.status(500).json({ error: 'Failed to issue OTP.' });
  }
});

authRouter.post('/resend-otp', async (req, res) => {
  try {
    const { phone: rawPhone, purpose } = req.body as {
      phone?: string;
      purpose?: OtpPurpose;
    };

    const phone = normalizeIndianPhone(rawPhone || '');
    if (!phone) {
      res.status(400).json({ error: 'Invalid mobile number.' });
      return;
    }

    if (!isPhoneWhitelisted(phone)) {
      res.status(403).json({ error: ACCESS_RESTRICTED_MESSAGE });
      return;
    }

    const user = db.prepare(`SELECT id FROM users WHERE phone = ?`).get(phone);
    if (!user) {
      res.status(404).json({ error: 'No account found for this mobile number.' });
      return;
    }

    const otpPurpose: OtpPurpose = purpose === 'login' ? 'login' : 'signup';
    const otp = await otpService.issueOtp(phone, otpPurpose);

    res.json({
      message: 'नवीन ६-अंकी OTP पाठवला आहे. (A new 6-digit OTP has been generated.)',
      phone,
      purpose: otpPurpose,
      expiresInSeconds: otp.expiresInSeconds,
      devOtp: otp.devOtp,
    });
  } catch (err) {
    console.error('Resend OTP error:', err);
    res.status(500).json({ error: 'Failed to resend OTP.' });
  }
});

authRouter.post('/verify-otp', (req, res) => {
  try {
    const { phone: rawPhone, otp, purpose } = req.body as {
      phone?: string;
      otp?: string;
      purpose?: OtpPurpose;
    };

    const phone = normalizeIndianPhone(rawPhone || '');
    if (!phone) {
      res.status(400).json({ error: 'Invalid mobile number.' });
      return;
    }

    if (!isPhoneWhitelisted(phone)) {
      res.status(403).json({ error: ACCESS_RESTRICTED_MESSAGE });
      return;
    }

    const otpPurpose: OtpPurpose = purpose === 'login' ? 'login' : 'signup';
    const verification = otpService.verifyOtp(phone, otpPurpose, otp || '');
    if (!verification.valid) {
      res.status(400).json({ error: verification.error });
      return;
    }

    const user = db
      .prepare(`SELECT id, phone, full_name, is_verified FROM users WHERE phone = ?`)
      .get(phone) as
      | { id: number; phone: string; full_name: string; is_verified: number }
      | undefined;

    if (!user) {
      res.status(404).json({ error: 'User account not found.' });
      return;
    }

    if (user.is_verified !== 1) {
      db.prepare(`UPDATE users SET is_verified = 1 WHERE id = ?`).run(user.id);
    }

    ensureUserTrackProgress(user.id);

    const token = signSessionToken({ userId: user.id, phone: user.phone });
    setAuthCookie(res, token);

    res.json({
      message: otpPurpose === 'signup' ? 'Account verified and logged in.' : 'Login successful.',
      token,
      user: {
        id: user.id,
        phone: user.phone,
        fullName: user.full_name,
      },
    });
  } catch (err) {
    console.error('Verify OTP error:', err);
    res.status(500).json({ error: 'Failed to verify OTP.' });
  }
});

authRouter.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Logged out successfully.' });
});

authRouter.get('/me', (req, res) => {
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
    const userRow = db
      .prepare(`SELECT id, phone, full_name, is_verified FROM users WHERE id = ?`)
      .get(decoded.userId) as
      | { id: number; phone: string; full_name: string; is_verified: number }
      | undefined;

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
