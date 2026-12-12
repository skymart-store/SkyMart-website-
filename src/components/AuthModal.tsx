import React, { useEffect, useRef, useState } from 'react';
import {
  ConfirmationResult,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithPopup,
} from 'firebase/auth';
import { ArrowLeft, CheckCircle2, Phone, ShieldCheck, X } from 'lucide-react';
import { auth, googleProvider } from '../firebase';
import { Translations } from '../i18n';
import { upsertUserProfile } from '../services/firestoreService';
import { Language } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  t: Translations;
  defaultTab?: 'otp' | 'google';
}

const COUNTRY_CODES = [
  { code: '+91', label: '+91 (IN)' },
  { code: '+880', label: '+880 (BD)' },
  { code: '+1', label: '+1 (US)' },
  { code: '+44', label: '+44 (UK)' },
  { code: '+65', label: '+65 (SG)' },
];

export function AuthModal({
  isOpen,
  onClose,
  lang,
  t,
  defaultTab = 'otp',
}: AuthModalProps) {
  const [tab, setTab] = useState<'otp' | 'google'>(defaultTab);
  const [countryCode, setCountryCode] = useState('+91');
  const [phoneInput, setPhoneInput] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    setTab(defaultTab);
  }, [defaultTab]);

  useEffect(() => {
    if (!isOpen) {
      setErrorMsg(null);
      setSuccessMsg(null);
      setOtpCode('');
      setConfirmation(null);
      if (recaptchaRef.current) {
        try {
          recaptchaRef.current.clear();
        } catch {
          // ignore cleanup errors on unmount
        }
        recaptchaRef.current = null;
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const fullPhone = `${countryCode}${phoneInput.replace(/\D/g, '')}`;

  const getFriendlyAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    const message = err instanceof Error ? err.message : String(err);

    if (code === 'auth/operation-not-allowed') {
      return lang === 'bn'
        ? 'Firebase Console-এ Authentication > Sign-in method থেকে Phone OTP সক্রিয় করুন।'
        : 'Enable Phone Sign-In under Firebase Console → Authentication → Sign-in method for project skymart-3f1f5.';
    }
    if (code === 'auth/unauthorized-domain') {
      return lang === 'bn'
        ? `এই ডোমেইনটি (${window.location.hostname}) Firebase Console > Authentication > Settings > Authorized domains-এ যোগ করুন।`
        : `Add ${window.location.hostname} to Firebase Console → Authentication → Settings → Authorized domains.`;
    }
    if (code === 'auth/invalid-phone-number') {
      return lang === 'bn'
        ? 'অনুগ্রহ করে সঠিক মোবাইল নম্বর লিখুন।'
        : 'Please enter a valid mobile phone number.';
    }
    if (code === 'auth/invalid-verification-code') {
      return lang === 'bn'
        ? 'ওটিপি কোডটি সঠিক নয়। আবার চেষ্টা করুন।'
        : 'Invalid OTP code. Please check the 6-digit code and try again.';
    }
    if (code === 'auth/too-many-requests') {
      return lang === 'bn'
        ? 'অতিরিক্ত চেষ্টার কারণে সাময়িকভাবে বন্ধ আছে। কিছুক্ষণ পর চেষ্টা করুন।'
        : 'Too many OTP requests. Please wait a moment before trying again.';
    }
    if (code === 'auth/popup-closed-by-user') {
      return lang === 'bn' ? 'সাইন-ইন পপআপ বন্ধ করা হয়েছে।' : 'Sign-in popup was closed.';
    }
    return message;
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const digits = phoneInput.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 14) {
      setErrorMsg(
        lang === 'bn'
          ? '৭ থেকে ১৪ সংখ্যার সঠিক মোবাইল নম্বর দিন।'
          : 'Enter a valid mobile number (7 to 14 digits).',
      );
      return;
    }

    setLoading(true);
    try {
      if (recaptchaRef.current) {
        try {
          recaptchaRef.current.clear();
        } catch {
          // ignore
        }
        recaptchaRef.current = null;
      }

      const verifier = new RecaptchaVerifier(auth, 'skymart-recaptcha-container', {
        size: 'invisible',
      });
      recaptchaRef.current = verifier;

      const result = await signInWithPhoneNumber(auth, fullPhone, verifier);
      setConfirmation(result);
    } catch (err) {
      setErrorMsg(getFriendlyAuthError(err));
      if (recaptchaRef.current) {
        try {
          recaptchaRef.current.clear();
        } catch {
          // ignore
        }
        recaptchaRef.current = null;
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmation) return;
    setErrorMsg(null);

    if (otpCode.trim().length < 6) {
      setErrorMsg(lang === 'bn' ? '৬-অঙ্কের ওটিপি কোড লিখুন।' : 'Enter the 6-digit OTP code.');
      return;
    }

    setLoading(true);
    try {
      const cred = await confirmation.confirm(otpCode.trim());
      await upsertUserProfile({
        uid: cred.user.uid,
        displayName: cred.user.displayName || '',
        phoneNumber: cred.user.phoneNumber || fullPhone,
        email: cred.user.email,
      });
      setSuccessMsg(lang === 'bn' ? 'সফলভাবে লগইন হয়েছে।' : 'Signed in successfully.');
      onClose();
    } catch (err) {
      setErrorMsg(getFriendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await upsertUserProfile({
        uid: cred.user.uid,
        displayName: cred.user.displayName || '',
        phoneNumber: cred.user.phoneNumber || '',
        email: cred.user.email,
      });
      onClose();
    } catch (err) {
      setErrorMsg(getFriendlyAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-zinc-200 rounded-xl shadow-xl overflow-hidden">
        <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-zinc-100">
          <div>
            <h2 id="auth-modal-title" className="text-xl font-semibold text-zinc-900">
              {t.authTitle}
            </h2>
            <p className="text-sm text-zinc-600 mt-1">{t.authSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#F3F1EC] rounded-lg">
            <button
              type="button"
              onClick={() => {
                setTab('otp');
                setErrorMsg(null);
              }}
              className={`min-h-[40px] px-3 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                tab === 'otp'
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              {t.tabMobileOtp}
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('google');
                setErrorMsg(null);
              }}
              className={`min-h-[40px] px-3 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                tab === 'google'
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              {t.tabGoogleSignIn}
            </button>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {tab === 'otp' ? (
            !confirmation ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-800 mb-1.5">
                    {t.enterMobile}
                  </label>
                  <div className="flex gap-2">
                    <select
                      aria-label={t.countryCode}
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="min-h-[44px] px-3 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm font-medium text-zinc-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <div className="relative flex-1">
                      <Phone className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        inputMode="numeric"
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                        placeholder="98765 43210"
                        required
                        className="w-full min-h-[44px] pl-9 pr-3 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-sm text-zinc-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[44px] px-4 py-2.5 bg-[#14532D] hover:bg-[#166534] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  {loading ? t.sendingOtp : t.sendOtp}
                </button>
                <p className="text-xs text-zinc-500 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-zinc-400 shrink-0" />
                  <span>{t.otpHint}</span>
                </p>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div className="text-sm text-zinc-600">
                  {t.otpSentTo}{' '}
                  <span className="font-semibold text-zinc-900 tabular-nums">{fullPhone}</span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-800 mb-1.5">
                    {t.enterOtp}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    required
                    className="w-full min-h-[44px] px-4 bg-[#FAF9F6] border border-zinc-300 rounded-lg text-base font-mono tracking-[0.25em] text-center text-zinc-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#14532D]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[44px] px-4 py-2.5 bg-[#14532D] hover:bg-[#166534] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors"
                >
                  {loading ? t.verifyingOtp : t.verifyOtp}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setConfirmation(null);
                    setOtpCode('');
                    setErrorMsg(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 min-h-[40px]"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{t.changeNumber}</span>
                </button>
              </form>
            )
          ) : (
            <div className="space-y-4">
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleSignIn}
                className="w-full min-h-[44px] px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2.5"
              >
                <span>{t.googleBtn}</span>
              </button>
              <p className="text-xs text-zinc-500 leading-relaxed">{t.googleAdminHint}</p>
            </div>
          )}

          <div id="skymart-recaptcha-container" />
        </div>
      </div>
    </div>
  );
}
