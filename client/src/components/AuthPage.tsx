import React, { useState } from 'react';
import {
  Award,
  BookOpenCheck,
  Eye,
  EyeOff,
  Lock,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { I18N } from '../i18n/translations';

type AuthMode = 'login' | 'signup';

export function AuthPage() {
  const { setUser } = useAuth();
  const { language, toggleLanguage } = useTheme();
  const t = I18N[language].auth;
  const brandT = I18N[language].brand;
  const isMr = language === 'mr';

  const [mode, setMode] = useState<AuthMode>('login');
  const [fullName, setFullName] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetFormMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
  };

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res =
        mode === 'signup'
          ? await api.signup({
              phone: phoneInput,
              password,
              fullName: fullName.trim(),
            })
          : await api.login({
              phone: phoneInput,
              password,
            });

      if (res.user) {
        setUser(res.user);
      } else {
        throw new Error('Authentication failed.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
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
                      <div className={`text-xs text-[#F9F5EB]/75 dark:text-[#ECDBBA]/75 ${isMr ? 'font-marathi' : ''}`}>
                        {item.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-white/15 pt-4 text-xs opacity-85">
            <span className={isMr ? 'font-marathi' : 'font-mono-tabular'}>
              {isMr ? '+९१ खाजगी प्रवेश • मोबाईल + पासवर्ड' : '+91 Private Access • Mobile + Password'}
            </span>
            <button
              type="button"
              onClick={toggleLanguage}
              className="rounded border border-white/25 bg-white/10 px-2.5 py-1 font-marathi text-xs font-medium hover:bg-white/20"
            >
              {isMr ? 'View in English' : 'मराठीत पहा'}
            </button>
          </div>
        </div>

        {/* Right Direct Mobile + Password Auth Form */}
        <div className="bg-[#FFFFFF]/95 p-7 dark:bg-[#222222]/95 sm:p-10 lg:col-span-6">
          <div className="threeui-rocker flex rounded-lg p-1">
            <button
              type="button"
              data-testid="tab-login"
              onClick={() => resetFormMode('login')}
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
            <button
              type="button"
              data-testid="tab-signup"
              onClick={() => resetFormMode('signup')}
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
          </div>

          <div className="mt-6">
            <h2
              className={`text-xl font-bold text-[#002B5B] dark:text-[#ECDBBA] ${
                isMr ? 'font-marathi' : 'font-display'
              }`}
            >
              {mode === 'signup' ? t.createTitle : t.loginTitle}
            </h2>
            <p className={`mt-1 text-xs text-[#57534E] dark:text-[#A89F91] ${isMr ? 'font-marathi' : ''}`}>
              {t.privateCohort}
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
                  placeholder={isMr ? 'उदा. अमित देशमुख' : 'e.g. Amit Deshmukh'}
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
                  placeholder="9876543210"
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
                  placeholder={isMr ? 'तुमचा पासवर्ड प्रविष्ट करा' : 'Enter your password'}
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
              className={`threeui-keycap-primary min-h-[44px] w-full rounded-lg py-2.5 text-sm font-bold disabled:opacity-60 ${
                isMr ? 'font-marathi' : ''
              }`}
            >
              {submitting
                ? t.verifying
                : mode === 'signup'
                ? t.signupBtn
                : t.loginBtn}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
