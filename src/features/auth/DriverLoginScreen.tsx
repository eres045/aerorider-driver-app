import { ArrowLeft, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useDriverAuth } from '../../context/DriverAuthContext';
import { driverApi } from '../../services/driverApi';

interface DriverLoginScreenProps {
  onBack: () => void;
  onSuccess: () => void;
}

export function DriverLoginScreen({ onBack, onSuccess }: DriverLoginScreenProps) {
  const { setSession } = useDriverAuth();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+91');
  const [otp, setOtp] = useState('');
  const [devHint, setDevHint] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await driverApi.sendOtp(phone.trim());
      if (res.devOtp) setDevHint(res.devOtp);
      setStep('otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await driverApi.verifyOtp(phone.trim(), otp.trim(), name.trim() || undefined);
      setSession(res.token, res.driver);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full flex-col bg-canvas p-6 text-ink">
      <button
        type="button"
        onClick={step === 'otp' ? () => setStep('phone') : onBack}
        className="mt-6 flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-sm"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>

      <div className="mt-8">
        <img
          src="/images/aerocab-logo.png"
          alt="AeroRider"
          className="mb-4 h-10 w-auto object-contain"
        />
        <h2 className="text-[26px] font-bold leading-tight tracking-tight">
          {step === 'phone' ? 'Partner Sign In' : 'Enter 6-digit OTP'}
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          {step === 'phone'
            ? 'Verify your registered mobile number to go online.'
            : `Code sent to ${phone}.`}
        </p>
      </div>

      {step === 'phone' ? (
        <form onSubmit={handleSend} className="mt-8 space-y-4">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name (e.g. Rohit Kumar)"
            className="h-14 w-full rounded-2xl bg-white px-4 text-sm font-medium outline-none ring-1 ring-slate-200 focus:ring-2 focus:ring-ink"
          />
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+919845011223"
            className="h-14 w-full rounded-2xl bg-white px-4 text-sm font-medium outline-none ring-1 ring-slate-200 focus:ring-2 focus:ring-ink"
          />
          {devHint && (
            <p className="rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-700">
              Dev OTP: <strong>{devHint}</strong>
            </p>
          )}
          {error && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-600">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-ink text-sm font-bold text-white shadow-lg disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Send OTP
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerify} className="mt-8 space-y-4">
          <input
            required
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            placeholder="123456"
            className="h-14 w-full rounded-2xl bg-white px-4 text-center text-xl font-bold tracking-[0.4em] outline-none ring-1 ring-slate-200 focus:ring-2 focus:ring-ink"
          />
          {devHint && (
            <p className="rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-700">
              Dev OTP: <strong>{devHint}</strong>
            </p>
          )}
          {error && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-600">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading || otp.length !== 6}
            className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-ink text-sm font-bold text-white shadow-lg disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Verify &amp; Go to Console
          </button>
        </form>
      )}

      <div className="mt-auto pt-6 text-center">
        <button
          type="button"
          onClick={onSuccess}
          className="text-xs font-semibold text-slate-500 hover:text-ink hover:underline"
        >
          Preview driver home screen
        </button>
      </div>
    </div>
  );
}
