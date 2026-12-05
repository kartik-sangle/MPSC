import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  BookOpenCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Phone,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { I18N, TO_DEVANAGARI_DIGITS } from '../i18n/translations';

type AuthMode = 'signup' | 'login';

const RESEND_COOLDOWN_SECONDS = 30;

export function AuthPage() {
  const { setUser } = useAuth();
  const { language, toggleLanguage } = useTheme();
  const t = I18N[language].auth;
  const brandT = I18N[language].brand;
  const isMr = language === 'mr';

  const [mode, setMode] = useState<AuthMode>('signup');
  const [step, setStep] = useState<'credentials' | 'otp'>('credentials');

  const [fullName, setFullName] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [normalizedPhone, setNormalizedPhone] = useState('');
  const [otpPurpose, setOtpPurpose] = useState<'signup' | 'login'>('signup');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [otpSecondsLeft, setOtpSecondsLeft] = useState(0);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const otpCode = otpDigits.join('');

  useEffect(() => {
    if (step !== 'otp') return;
    const timer = setInterval(() => {
      setOtpSecondsLeft((s) => (s > 0 ? s - 1 : 0));
      setResendCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step]);

  useEffect(() => {
    if (step === 'otp') {
      setTimeout(() => otpInputRefs.current[0]?.focus(), 30);
    }
  }, [step]);

  const resetToCredentials = (nextMode: AuthMode) => {
    setMode(nextMode);
    setStep('credentials');
    setOtpDigits(['', '', '', '', '', '']);
    setDevOtp(null);
    setResendCooldown(0);
    setError(null);
    setInfo(null);
  };

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);

    try {
      const res = await api.requestOtp({
        phone: phoneInput,
        password,
        mode,
        fullName: mode === 'signup' ? fullName.trim() || 'MPSC Aspirant' : undefined,
      });
      setNormalizedPhone(res.phone);
      setOtpPurpose(res.purpose);
      setOtpDigits(['', '', '', '', '', '']);
      setDevOtp(res.devOtp ?? null);
      setOtpSecondsLeft(res.expiresInSeconds);
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setStep('otp');
      setInfo(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.verifyOtp({
        phone: normalizedPhone,
        otp: otpCode,
        purpose: otpPurpose,
      });
      setUser(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OTP verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.requestOtp({
        phone: normalizedPhone,
        purpose: otpPurpose,
      });
      setOtpDigits(['', '', '', '', '', '']);
      setDevOtp(res.devOtp ?? null);
      setOtpSecondsLeft(res.expiresInSeconds);
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setInfo(res.message);
      otpInputRefs.current[0]?.focus();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend OTP.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOtpBoxChange = (idx: number, raw: string) => {
    const digits = raw.replace(/\D/g, '');
    if (!digits) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[idx] = '';
        return next;
      });
      return;
    }

    if (digits.length > 1) {
      const next = [...otpDigits];
      for (let i = 0; i < digits.length && idx + i < 6; i++) {
        next[idx + i] = digits[i];
      }
      setOtpDigits(next);
      const focusIdx = Math.min(5, idx + digits.length);
      otpInputRefs.current[focusIdx]?.focus();
      return;
    }

    setOtpDigits((prev) => {
      const next = [...prev];
      next[idx] = digits;
      return next;
    });
    if (idx < 5) {
      otpInputRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (otpDigits[idx]) {
        setOtpDigits((prev) => {
          const next = [...prev];
          next[idx] = '';
          return next;
        });
      } else if (idx > 0) {
        otpInputRefs.current[idx - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      otpInputRefs.current[idx - 1]?.focus();
    } else if (e.key === 'ArrowRight' && idx < 5) {
      otpInputRefs.current[idx + 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setOtpDigits(next);
    const focusIdx = Math.min(5, pasted.length);
    otpInputRefs.current[focusIdx]?.focus();
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const highlightIcons = [Award, ShieldCheck, BookOpenCheck] as const;

  return (
    <div className="flex min-h-[calc(100vh-65px)] items-center justify-center px-4 py-8 sm:px-6">
      <div className="paper-card grid w-full max-w-5xl overflow-hidden rounded-xl lg:grid-cols-12">
        {/* Left Editorial Ink Overview Panel */}
        <div className="flex flex-col justify-between border-b border-[#E4DCCF] bg-[#002B5B] p-7 text-[#F9F5EB] dark:border-[#333333] dark:bg-[#1E1E1E] dark:text-[#ECDBBA] lg:col-span-6 lg:border-b-0 lg:border-r lg:p-10">
          <div>
            <div className="inline-flex items-center gap-2 rounded border border-[#F9F5EB]/25 bg-black/15 px-3 py-1">
              <span className="font-mono-tabular text-xs font-extrabold text-[#EA5455] dark:text-[#C84B31]">
                -0.25
              </span>
              <span className="font-marathi text-xs font-semibold">
                {brandT.name} • MPSC २०२६
              </span>
            </div>
            <h1
              className={`mt-5 text-2xl font-bold leading-snug sm:text-3xl ${
                isMr ? 'font-marathi' : 'font-display'
              }`}
            >
              {t.heading}
            </h1>
            <p
              className={`mt-3 text-sm leading-relaxed text-[#F9F5EB]/85 dark:text-[#ECDBBA]/85 ${
                isMr ? 'font-marathi' : ''
              }`}
            >
              {t.subheading}
            </p>

            <div className="mt-8 space-y-4">
              {t.highlights.map((item, idx) => {
                const Icon = highlightIcons[idx] ?? Award;
                return (
                  <div key={item.title} className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#F9F5EB]/20 bg-white/10">
                      <Icon className="h-4 w-4 text-[#EA5455] dark:text-[#C84B31]" />
                    </div>
                    <div>
                      <div className={`text-sm font-semibold ${isMr ? 'font-marathi' : ''}`}>
                        {item.title}
                      </div>
                      <div className={`text-xs opacity-80 ${isMr ? 'font-marathi' : ''}`}>
                        {item.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-white/15 pt-4 text-xs opacity-85">
            <span className="font-mono-tabular">+91 Mobile + Password + 6-Digit OTP</span>
            <button
              type="button"
              onClick={toggleLanguage}
              className="rounded border border-white/25 bg-white/10 px-2.5 py-1 font-marathi text-xs font-medium hover:bg-white/20"
            >
              {isMr ? 'View in English' : 'मराठीत पहा'}
            </button>
          </div>
        </div>

        {/* Right Auth Form */}
        <div className="bg-[#FFFFFF]/95 p-7 dark:bg-[#222222]/95 sm:p-10 lg:col-span-6">
          <div className="threeui-rocker flex rounded-lg p-1">
            <button
              type="button"
              data-testid="tab-signup"
              onClick={() => resetToCredentials('signup')}
              className={`flex-1 rounded-md py-2 text-sm font-semibold transition ${
                isMr ? 'font-marathi' : ''
              } ${
                mode === 'signup'
                  ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                  : 'text-[#57534E] hover:text-[#002B5B] dark:text-[#A89F91] dark:hover:text-[#ECDBBA]'
              }`}
            >
              {t.tabSignup}
            </button>
            <button
              type="button"
              data-testid="tab-login"
              onClick={() => resetToCredentials('login')}
              className={`flex-1 rounded-md py-2 text-sm font-semibold transition ${
                isMr ? 'font-marathi' : ''
              } ${
                mode === 'login'
                  ? 'bg-[#002B5B] text-[#F9F5EB] dark:bg-[#C84B31] dark:text-[#ECDBBA]'
                  : 'text-[#57534E] hover:text-[#002B5B] dark:text-[#A89F91] dark:hover:text-[#ECDBBA]'
              }`}
            >
              {t.tabLogin}
            </button>
          </div>

          <div className="mt-6">
            <h2
              className={`text-xl font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                isMr ? 'font-marathi' : 'font-display'
              }`}
            >
              {step === 'otp'
                ? t.otpTitle
                : mode === 'signup'
                ? t.createTitle
                : t.loginTitle}
            </h2>
            <p className={`mt-1 text-xs text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
              {step === 'otp' ? normalizedPhone : t.privateCohort}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              data-testid="auth-error-banner"
              className="font-marathi mt-4 rounded-lg border border-[#EA5455]/50 bg-[#EA5455]/10 px-3.5 py-2.5 text-xs font-medium text-[#EA5455] dark:border-[#C84B31]/50 dark:bg-[#C84B31]/15 dark:text-[#ECDBBA]"
            >
              {error}
            </div>
          )}

          {info && !error && (
            <div className="font-marathi mt-4 rounded-lg border border-[#1F6F50]/35 bg-[#1F6F50]/10 px-3.5 py-2.5 text-xs font-medium text-[#1F6F50] dark:border-[#346751]/50 dark:bg-[#346751]/25 dark:text-[#6EE7B7]">
              {info}
            </div>
          )}

          {step === 'credentials' ? (
            <form onSubmit={handleCredentialsSubmit} className="mt-5 space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className={`block text-xs font-semibold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
                    {t.fullName}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Aarav Deshmukh"
                    data-testid="input-fullname"
                    className="mt-1.5 w-full rounded-lg border border-[#E4DCCF] bg-[#F9F5EB]/50 px-3.5 py-2.5 text-sm text-[#002B5B] outline-none transition focus:border-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA] dark:focus:border-[#C84B31]"
                  />
                </div>
              )}

              <div>
                <label className={`block text-xs font-semibold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
                  {t.mobile}
                </label>
                <div className="mt-1.5 flex overflow-hidden rounded-lg border border-[#E4DCCF] bg-[#F9F5EB]/50 focus-within:border-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:focus-within:border-[#C84B31]">
                  <div className="flex items-center gap-1.5 border-r border-[#E4DCCF] bg-[#F9F5EB] px-3 text-sm font-semibold text-[#002B5B] dark:border-[#333333] dark:bg-[#1B1B1B] dark:text-[#ECDBBA]">
                    <Phone className="h-3.5 w-3.5 text-[#EA5455] dark:text-[#C84B31]" />
                    <span className="font-mono-tabular">+91</span>
                  </div>
                  <input
                    type="tel"
                    required
                    pattern="[6-9][0-9]{9}"
                    value={phoneInput}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '');
                      const normalized =
                        digits.length >= 12 && digits.startsWith('91')
                          ? digits.slice(2, 12)
                          : digits.length >= 11 && digits.startsWith('0')
                          ? digits.slice(1, 11)
                          : digits.slice(0, 10);
                      setPhoneInput(normalized);
                    }}
                    placeholder="7350170707"
                    data-testid="input-phone"
                    className="font-mono-tabular w-full bg-transparent px-3.5 py-2.5 text-sm text-[#002B5B] outline-none dark:text-[#ECDBBA]"
                  />
                </div>
              </div>

              <div>
                <label className={`block text-xs font-semibold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
                  {t.password}
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#57534E] dark:text-[#A89F91]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    data-testid="input-password"
                    className="w-full rounded-lg border border-[#E4DCCF] bg-[#F9F5EB]/50 py-2.5 pl-10 pr-10 text-sm text-[#002B5B] outline-none transition focus:border-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA] dark:focus:border-[#C84B31]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-2.5 text-[#57534E] hover:text-[#002B5B] dark:text-[#A89F91] dark:hover:text-[#ECDBBA]"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                data-testid="auth-submit-btn"
                className={`threeui-keycap-primary w-full rounded-lg py-2.5 text-sm font-bold disabled:opacity-60 ${
                  isMr ? 'font-marathi' : ''
                }`}
              >
                {submitting
                  ? t.sendingOtp
                  : mode === 'signup'
                  ? t.signupBtn
                  : t.loginBtn}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-5 space-y-5">
              {/* Dev-mode OTP Toast Banner */}
              {devOtp && (
                <div
                  data-testid="dev-otp-banner"
                  className="rounded-lg border border-[#002B5B]/30 bg-[#F9F5EB] p-3.5 dark:border-[#C84B31]/50 dark:bg-[#161616]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-mono-tabular text-[11px] font-bold uppercase tracking-wider text-[#EA5455] dark:text-[#C84B31]">
                        {t.devOtpHeading}
                      </div>
                      <div className={`mt-0.5 text-xs text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
                        {t.devOtpPrefix}{' '}
                        <span
                          data-testid="dev-otp-code"
                          className="font-mono-tabular rounded border border-[#E4DCCF] bg-white px-2 py-0.5 text-sm font-bold text-[#002B5B] dark:border-[#333333] dark:bg-[#222222] dark:text-[#ECDBBA]"
                        >
                          {devOtp}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpDigits(devOtp.split('').slice(0, 6));
                        otpInputRefs.current[5]?.focus();
                      }}
                      data-testid="autofill-otp-btn"
                      className={`threeui-keycap-crimson shrink-0 rounded-md px-2.5 py-1.5 text-xs font-bold ${
                        isMr ? 'font-marathi' : ''
                      }`}
                    >
                      {t.autofill}
                    </button>
                  </div>
                </div>
              )}

              {/* 6-Box OTP Input */}
              <div>
                <div className="flex items-center justify-between">
                  <label className={`block text-xs font-semibold text-[#002B5B] dark:text-[#ECDBBA] ${isMr ? 'font-marathi' : ''}`}>
                    {t.otpTitle}
                  </label>
                  <span className="font-mono-tabular text-xs font-medium text-[#57534E] dark:text-[#A89F91]">
                    {formatTimer(otpSecondsLeft)}
                  </span>
                </div>

                <div
                  data-testid="otp-box-group"
                  className="mt-2.5 grid grid-cols-6 gap-2 sm:gap-2.5"
                >
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpInputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      aria-label={`OTP digit ${idx + 1}`}
                      data-testid={`input-otp-${idx}`}
                      value={digit}
                      onChange={(e) => handleOtpBoxChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      onPaste={handleOtpPaste}
                      className="font-mono-tabular h-12 w-full rounded-lg border border-[#E4DCCF] bg-[#F9F5EB]/60 text-center text-lg font-bold text-[#002B5B] outline-none transition focus:border-[#002B5B] focus:ring-1 focus:ring-[#002B5B] dark:border-[#333333] dark:bg-[#161616] dark:text-[#ECDBBA] dark:focus:border-[#C84B31] dark:focus:ring-[#C84B31]"
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || otpCode.length !== 6}
                data-testid="verify-otp-btn"
                className={`threeui-keycap-primary inline-flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-bold disabled:opacity-60 ${
                  isMr ? 'font-marathi' : ''
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{submitting ? t.verifying : t.verifyOtpBtn}</span>
              </button>

              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  data-testid="change-number-btn"
                  onClick={() => {
                    setStep('credentials');
                    setOtpDigits(['', '', '', '', '', '']);
                    setResendCooldown(0);
                    setError(null);
                  }}
                  className={`font-medium text-[#57534E] hover:text-[#002B5B] dark:text-[#A89F91] dark:hover:text-[#ECDBBA] ${
                    isMr ? 'font-marathi' : ''
                  }`}
                >
                  &larr; {t.changeNumber}
                </button>
                <button
                  type="button"
                  data-testid="resend-otp-btn"
                  disabled={submitting || resendCooldown > 0}
                  onClick={handleResendOtp}
                  className={`inline-flex items-center gap-1 font-semibold transition ${
                    isMr ? 'font-marathi' : ''
                  } ${
                    resendCooldown > 0
                      ? 'cursor-not-allowed text-[#57534E]/60 dark:text-[#A89F91]/60'
                      : 'text-[#EA5455] hover:underline dark:text-[#C84B31]'
                  }`}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>
                    {resendCooldown > 0
                      ? isMr
                        ? `${t.resendOtp} (${TO_DEVANAGARI_DIGITS(resendCooldown)} से.)`
                        : `${t.resendOtp} (${resendCooldown}s)`
                      : t.resendOtp}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
