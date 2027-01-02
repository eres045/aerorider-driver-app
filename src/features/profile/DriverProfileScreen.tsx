import { ArrowLeft, Car, LogOut, ShieldCheck, Star, User } from 'lucide-react';
import { useDriverAuth } from '../../context/DriverAuthContext';

interface DriverProfileScreenProps {
  onBack: () => void;
  onOpenKyc: () => void;
  onLogout: () => void;
}

export function DriverProfileScreen({
  onBack,
  onOpenKyc,
  onLogout,
}: DriverProfileScreenProps) {
  const { driver, logout } = useDriverAuth();

  return (
    <div className="flex h-full flex-col bg-canvas px-5 pb-6 pt-10 text-ink">
      <div className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-xl font-bold tracking-tight">Partner Profile</h1>
      </div>

      {/* Partner Summary */}
      <div className="flex items-center gap-3.5 rounded-[24px] bg-white p-4 shadow-sm ring-1 ring-black/5">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ink text-white">
          <User className="h-6 w-6" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-base font-bold">{driver?.name ?? 'Partner Driver'}</div>
          <div className="truncate text-xs text-slate-500">
            {driver?.phone ?? 'Not signed in'}
          </div>
          <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700">
            <Star className="h-3 w-3 fill-emerald-500 text-emerald-500" />
            {(driver?.rating ?? 5.0).toFixed(1)} · {driver?.totalTrips ?? 0} trips
          </div>
        </div>
      </div>

      {/* Vehicle & Earnings Info */}
      <div className="mt-4 divide-y divide-slate-100 rounded-[24px] bg-white px-4 shadow-sm ring-1 ring-black/5">
        <div className="flex items-center gap-3 py-3.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-canvas text-ink">
            <Car className="h-4 w-4" />
          </div>
          <div className="flex-1">
            <div className="text-xs font-bold">Vehicle</div>
            <div className="text-[11px] text-slate-500">
              {driver?.vehicleType ?? 'Cab'} · {driver?.plateNumber || 'Plate pending KYC'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenKyc}
          className="flex w-full items-center gap-3 py-3.5 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div className="flex-1">
            <div className="text-xs font-bold">KYC Verification</div>
            <div className="text-[11px] capitalize text-slate-500">
              Status: {driver?.kycStatus ?? 'pending'} — tap to manage documents
            </div>
          </div>
        </button>

        <div className="flex items-center justify-between py-3.5">
          <span className="text-xs font-bold text-slate-600">Today&apos;s Earnings</span>
          <span className="text-sm font-extrabold text-emerald-600">
            ₹{(driver?.earningsToday ?? 0).toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          logout();
          onLogout();
        }}
        className="mt-auto inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-rose-50 text-sm font-bold text-rose-600 transition-colors hover:bg-rose-100"
      >
        <LogOut className="h-4 w-4" />
        Sign Out
      </button>
    </div>
  );
}
