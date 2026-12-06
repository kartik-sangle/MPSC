import crypto from 'node:crypto';
import { dbGet, dbRun } from '../db/database.js';
import { env } from '../config/env.js';

export type OtpPurpose = 'signup' | 'login';

export interface OtpDispatchResult {
  delivered: boolean;
  provider: string;
  devOtp?: string;
}

export interface IOtpProvider {
  readonly name: string;
  sendOtp(phone: string, code: string, purpose: OtpPurpose): Promise<OtpDispatchResult>;
}

/**
 * Local development OTP provider.
 * Logs the 6-digit OTP to stdout and returns it for dev-mode UI banner display.
 */
export class DevOtpProvider implements IOtpProvider {
  readonly name = 'dev-console';

  async sendOtp(phone: string, code: string, purpose: OtpPurpose): Promise<OtpDispatchResult> {
    console.log(`\n========================================`);
    console.log(`[मायनस ०.२५ OTP SERVICE - DEV MODE]`);
    console.log(`Phone   : ${phone}`);
    console.log(`Purpose : ${purpose.toUpperCase()}`);
    console.log(`OTP Code: ${code} (expires in 5 minutes)`);
    console.log(`========================================\n`);

    return {
      delivered: true,
      provider: this.name,
      devOtp: env.isDev || env.allowDevOtp ? code : undefined,
    };
  }
}

/**
 * Fast2SMS OTP adapter — activated when FAST2SMS_API_KEY env var is set.
 */
export class Fast2SmsOtpProvider implements IOtpProvider {
  readonly name = 'fast2sms';
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async sendOtp(phone: string, code: string, _purpose: OtpPurpose): Promise<OtpDispatchResult> {
    const tenDigits = phone.replace(/^\+91/, '');
    const res = await fetch('https://www.fast2sms.com/dev/bulkV2', {
      method: 'POST',
      headers: {
        authorization: this.apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        route: 'otp',
        variables_values: code,
        numbers: tenDigits,
      }),
    });

    if (!res.ok) {
      throw new Error(`Fast2SMS delivery failed (${res.status})`);
    }
    return { delivered: true, provider: this.name };
  }
}

/**
 * Twilio SMS OTP adapter — activated when TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN,
 * and TWILIO_FROM_NUMBER env vars are configured.
 */
export class TwilioOtpProvider implements IOtpProvider {
  readonly name = 'twilio';
  private sid: string;
  private token: string;
  private fromNumber: string;

  constructor(sid: string, token: string, fromNumber: string) {
    this.sid = sid;
    this.token = token;
    this.fromNumber = fromNumber;
  }

  async sendOtp(phone: string, code: string, _purpose: OtpPurpose): Promise<OtpDispatchResult> {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${this.sid}/Messages.json`;
    const body = new URLSearchParams({
      To: phone,
      From: this.fromNumber,
      Body: `Your मायनस ०.२५ MPSC verification OTP is ${code}. Valid for 5 minutes.`,
    });
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${this.sid}:${this.token}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    });
    if (!res.ok) {
      throw new Error(`Twilio delivery failed (${res.status})`);
    }
    return { delivered: true, provider: this.name };
  }
}

function createDefaultOtpProvider(): IOtpProvider {
  const twilioSid = (process.env.TWILIO_ACCOUNT_SID || '').trim();
  const twilioToken = (process.env.TWILIO_AUTH_TOKEN || '').trim();
  const twilioFrom = (process.env.TWILIO_FROM_NUMBER || '').trim();
  if (twilioSid && twilioToken && twilioFrom) {
    return new TwilioOtpProvider(twilioSid, twilioToken, twilioFrom);
  }

  const fast2SmsKey = (process.env.FAST2SMS_API_KEY || '').trim();
  if (fast2SmsKey) {
    return new Fast2SmsOtpProvider(fast2SmsKey);
  }

  return new DevOtpProvider();
}

const OTP_EXPIRY_MS = 5 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 3;

/**
 * Strictly normalizes any Indian phone input:
 * strips spaces, hyphens, parentheses, leading 0 / +91,
 * validates [6-9]\d{9} on the 10-digit subscriber number,
 * and returns canonical '+91XXXXXXXXXX' (or null when invalid).
 */
export function normalizePhone(input: string): string | null {
  if (typeof input !== 'string') return null;
  let digits = input.replace(/\D/g, '');
  digits = digits.replace(/^0+/, '');
  if (digits.length > 10 && digits.startsWith('91')) {
    digits = digits.slice(digits.length - 10);
  }
  if (digits.length !== 10 || !/^[6-9]\d{9}$/.test(digits)) {
    return null;
  }
  return `+91${digits}`;
}

export const normalizeIndianPhone = normalizePhone;

function hashOtp(phone: string, code: string): string {
  return crypto
    .createHmac('sha256', env.jwtSecret)
    .update(`${phone}:${code}`)
    .digest('hex');
}

export class OtpService {
  private provider: IOtpProvider;

  constructor(provider: IOtpProvider = createDefaultOtpProvider()) {
    this.provider = provider;
  }

  async issueOtp(phone: string, purpose: OtpPurpose): Promise<{
    expiresAt: number;
    expiresInSeconds: number;
    devOtp?: string;
    provider: string;
  }> {
    const code = String(crypto.randomInt(100000, 1000000));
    const now = Date.now();
    const expiresAt = now + OTP_EXPIRY_MS;
    const codeHash = hashOtp(phone, code);

    // Invalidate any previous unused OTPs for this phone number
    await dbRun(`UPDATE otps SET used = 1 WHERE phone = ? AND used = 0`, [phone]);

    await dbRun(
      `INSERT INTO otps (phone, purpose, code_hash, expires_at, used, attempts, created_at)
       VALUES (?, ?, ?, ?, 0, 0, ?)`,
      [phone, purpose, codeHash, expiresAt, now]
    );

    const dispatch = await this.provider.sendOtp(phone, code, purpose);
    return {
      expiresAt,
      expiresInSeconds: Math.floor(OTP_EXPIRY_MS / 1000),
      devOtp: dispatch.devOtp,
      provider: dispatch.provider,
    };
  }

  async verifyOtp(phone: string, purpose: OtpPurpose, code: string): Promise<{ valid: boolean; error?: string }> {
    const trimmed = code.trim();
    if (!/^\d{6}$/.test(trimmed)) {
      return {
        valid: false,
        error: 'कृपया ६-अंकी वैध OTP प्रविष्ट करा. (Please enter a valid 6-digit OTP.)',
      };
    }

    const row = await dbGet<{ id: number; code_hash: string; expires_at: number | string; attempts: number }>(
      `SELECT id, code_hash, expires_at, attempts
       FROM otps
       WHERE phone = ? AND purpose = ? AND used = 0
       ORDER BY id DESC
       LIMIT 1`,
      [phone, purpose]
    );

    if (!row) {
      return {
        valid: false,
        error: 'सक्रिय OTP आढळला नाही. कृपया नवीन OTP मागवा. (No active OTP found. Please request a new OTP.)',
      };
    }

    if (Date.now() > Number(row.expires_at)) {
      await dbRun(`UPDATE otps SET used = 1 WHERE id = ?`, [row.id]);
      return {
        valid: false,
        error: 'OTP कालबाह्य झाला आहे. कृपया नवीन OTP मागवा. (OTP has expired. Please request a new OTP.)',
      };
    }

    if (row.attempts >= MAX_OTP_ATTEMPTS) {
      await dbRun(`UPDATE otps SET used = 1 WHERE id = ?`, [row.id]);
      return {
        valid: false,
        error: 'चुकीच्या प्रयत्नांची मर्यादा (३) संपली. कृपया नवीन OTP मागवा. (Max 3 OTP attempts exceeded. Request a new OTP.)',
      };
    }

    const expectedHash = hashOtp(phone, trimmed);
    const match = crypto.timingSafeEqual(
      Buffer.from(row.code_hash, 'hex'),
      Buffer.from(expectedHash, 'hex')
    );

    if (!match) {
      const nextAttempts = row.attempts + 1;
      if (nextAttempts >= MAX_OTP_ATTEMPTS) {
        await dbRun(`UPDATE otps SET attempts = ?, used = 1 WHERE id = ?`, [nextAttempts, row.id]);
        return {
          valid: false,
          error: 'चुकीच्या प्रयत्नांची मर्यादा (३) संपली. कृपया नवीन OTP मागवा. (Max 3 OTP attempts exceeded. Request a new OTP.)',
        };
      }
      await dbRun(`UPDATE otps SET attempts = ? WHERE id = ?`, [nextAttempts, row.id]);
      const remaining = MAX_OTP_ATTEMPTS - nextAttempts;
      return {
        valid: false,
        error: `चुकीचा OTP! (${remaining} प्रयत्न शिल्लक) • Invalid OTP (${remaining} attempts left).`,
      };
    }

    await dbRun(`UPDATE otps SET used = 1 WHERE id = ?`, [row.id]);
    return { valid: true };
  }
}

export const otpService = new OtpService();
