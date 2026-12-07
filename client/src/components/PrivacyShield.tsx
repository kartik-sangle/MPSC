import { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

/**
 * Privacy & Anti-Capture Blackout Guard:
 * - Never blacks out a visible desktop PC window just because focus sits on another window.
 * - Blacks out immediately when the tab/app is hidden/minimized (visibilitychange, pagehide, freeze),
 *   when a touch/mobile device opens an overlay like Google Lens / Assistant (blur on coarse pointer),
 *   or when PrintScreen / Ctrl+P / screenshot shortcuts are triggered.
 * - Note: Regular mobile browsers cannot block OS hardware screenshots; hardware-level screenshot
 *   blocking (FLAG_SECURE) is enforced natively inside the Android Capacitor APK (MainActivity.java).
 */
export function PrivacyShield() {
  const { language } = useTheme();
  const isMr = language === 'mr';
  const [blackoutReason, setBlackoutReason] = useState<'blur' | 'screenshot' | null>(() =>
    typeof document !== 'undefined' && document.hidden ? 'blur' : null
  );

  useEffect(() => {
    document.body.classList.add('privacy-protected');

    const isTouchDevice =
      Boolean(window.matchMedia?.('(pointer: coarse)').matches) ||
      (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0 && window.innerWidth < 1024);

    let timer: number | null = null;
    let screenshotLockedUntil = 0;

    const clearTimer = () => {
      if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
      }
    };

    const activateBlackout = (reason: 'blur' | 'screenshot', autoClearMs?: number) => {
      if (reason === 'screenshot' && autoClearMs) {
        screenshotLockedUntil = Date.now() + autoClearMs;
      }
      setBlackoutReason(reason);
      clearTimer();
      if (autoClearMs) {
        timer = window.setTimeout(() => {
          screenshotLockedUntil = 0;
          if (!document.hidden) {
            setBlackoutReason(null);
          } else {
            setBlackoutReason('blur');
          }
        }, autoClearMs);
      }
    };

    const handleVisibility = () => {
      if (document.hidden || document.visibilityState !== 'visible') {
        activateBlackout('blur');
      } else if (Date.now() >= screenshotLockedUntil) {
        setBlackoutReason(null);
      }
    };

    const handleBlur = () => {
      // Only trigger blur blackout on mobile/touch overlays (e.g. Google Lens / Assistant),
      // leaving visible desktop PC side-by-side windows unobstructed.
      if (!isTouchDevice) return;
      if (Date.now() < screenshotLockedUntil) return;
      activateBlackout('blur');
    };

    const handlePageHide = () => {
      activateBlackout('blur');
    };

    const handleFocus = () => {
      if (!document.hidden && Date.now() >= screenshotLockedUntil) {
        clearTimer();
        setBlackoutReason(null);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key?.toLowerCase() ?? '';
      const isPrintScreen = e.key === 'PrintScreen' || e.code === 'PrintScreen';
      const isScreenshotCombo =
        (e.metaKey && e.shiftKey && (key === 's' || key === '3' || key === '4' || key === '5')) ||
        ((e.ctrlKey || e.metaKey) && key === 'p') ||
        (e.ctrlKey && e.shiftKey && key === 's');

      if (isPrintScreen || isScreenshotCombo) {
        e.preventDefault();
        try {
          if (navigator.clipboard?.writeText) {
            void navigator.clipboard.writeText('');
          }
        } catch {
          // ignore clipboard permission errors
        }
        activateBlackout('screenshot', 2200);
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      e.preventDefault();
    };

    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('pagehide', handlePageHide);
    document.addEventListener('freeze', handlePageHide);
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    window.addEventListener('keyup', handleKeyDown, { capture: true });
    document.addEventListener('contextmenu', handleContextMenu);

    return () => {
      document.body.classList.remove('privacy-protected');
      clearTimer();
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('pagehide', handlePageHide);
      document.removeEventListener('freeze', handlePageHide);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      window.removeEventListener('keyup', handleKeyDown, { capture: true });
      document.removeEventListener('contextmenu', handleContextMenu);
    };
  }, []);

  if (!blackoutReason) return null;

  return (
    <div
      data-testid="privacy-blackout-shield"
      role="alert"
      aria-live="assertive"
      onClick={() => {
        if (!document.hidden && blackoutReason === 'blur') {
          setBlackoutReason(null);
        }
      }}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black px-6 text-center text-white select-none"
    >
      <ShieldAlert className="mb-3 h-10 w-10 text-[#EA5455]" />
      <h2 className={`text-base font-bold sm:text-lg ${isMr ? 'font-marathi' : ''}`}>
        {isMr
          ? 'स्क्रीन संरक्षण सक्रिय — सामग्री लपवली आहे'
          : 'Screen Protection Active — Content Blacked Out'}
      </h2>
      <p className={`mt-1.5 max-w-sm text-xs text-white/70 ${isMr ? 'font-marathi' : ''}`}>
        {blackoutReason === 'screenshot'
          ? isMr
            ? 'स्क्रीनशॉट / प्रिंट प्रतिबंधित आहे.'
            : 'Screenshots, screen capture, and printing are restricted.'
          : isMr
          ? 'बाह्य अ‍ॅप (Google Lens इ.) किंवा टॅब उघडल्यामुळे स्क्रीन तात्पुरती काळी केली आहे. परत येण्यासाठी अ‍ॅपवर टॅप करा.'
          : 'Display turned black while switching apps or opening an external overlay (e.g., Google Lens). Tap or return to resume.'}
      </p>
    </div>
  );
}
