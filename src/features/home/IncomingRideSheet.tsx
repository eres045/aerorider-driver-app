import { Clock, Star, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { RideRecord } from '../../types/driver';

interface IncomingRideSheetProps {
  ride: RideRecord;
  onAccept: () => void;
  onReject: () => void;
}

const REQUEST_TTL_SEC = 30;

export function IncomingRideSheet({
  ride,
  onAccept,
  onReject,
}: IncomingRideSheetProps) {
  const [secondsLeft, setSecondsLeft] = useState(REQUEST_TTL_SEC);

  useEffect(() => {
    setSecondsLeft(REQUEST_TTL_SEC);
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          onReject();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [ride.id, onReject]);

  const netEarnings = Math.max(0, ride.fare - (ride.commission ?? 0));
  const progressPct = Math.max(0, Math.min(100, (secondsLeft / REQUEST_TTL_SEC) * 100));

  return (
    <div className="absolute inset-x-0 bottom-0 z-40 rounded-t-[28px] bg-white px-5 pb-6 pt-3 text-[#141920] shadow-[0_-16px_48px_rgba(15,23,42,0.22)] ring-1 ring-black/5">
      {/* Drag handle */}
      <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200" />

      {/* Header: Service + payment + live timer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-[#141920] px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-white">
            Aero {ride.vehicleType}
          </span>
          <span className="rounded-md bg-[#F2F3F5] px-2 py-0.5 text-[10.5px] font-semibold text-slate-600">
            {ride.paymentMethod}
          </span>
        </div>

        <div className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold tabular-nums text-[#141920]">
          <Clock className="h-3 w-3 text-slate-500" />
          <span>{secondsLeft}s</span>
        </div>
      </div>

      {/* Subtle timer bar */}
      <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-[#141920] transition-all duration-1000 ease-linear"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Fare + trip metrics */}
      <div className="mt-4 flex items-end justify-between">
        <div>
          <div className="text-[32px] font-extrabold leading-none tracking-[-0.03em] text-[#141920]">
            ₹{ride.fare}
          </div>
          <div className="mt-1 text-xs font-medium text-slate-500">
            Est. earnings <span className="font-semibold text-emerald-600">₹{netEarnings}</span>
          </div>
        </div>
        <div className="text-right text-xs font-semibold text-slate-600">
          <div>{ride.distanceKm} km</div>
          <div className="text-slate-400">{ride.etaMin} min trip</div>
        </div>
      </div>

      {/* Hairline divider */}
      <div className="my-4 h-px w-full bg-slate-100" />

      {/* Clean Route Timeline */}
      <div className="flex gap-3">
        <div className="flex flex-col items-center pt-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#141920]" />
          <span className="my-1 w-px flex-1 bg-slate-300" />
          <span className="h-2.5 w-2.5 rounded-[3px] bg-emerald-500" />
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Pickup
            </div>
            <div className="truncate text-[13.5px] font-semibold text-[#141920]">
              {ride.pickup}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Drop-off
            </div>
            <div className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-[#141920]">
              {ride.drop}
            </div>
          </div>
        </div>
      </div>

      {/* Rider row */}
      <div className="mt-4 flex items-center justify-between rounded-xl bg-[#F4F5F7] px-3 py-2.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#141920] shadow-sm">
            <User className="h-4 w-4" />
          </div>
          <span className="text-[13px] font-semibold text-[#141920]">{ride.riderName}</span>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          {(ride.riderRating ?? 5.0).toFixed(1)}
        </span>
      </div>

      {/* Action buttons */}
      <div className="mt-4 flex items-center gap-2.5">
        <button
          type="button"
          onClick={onReject}
          aria-label="Decline ride"
          className="inline-flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#F2F3F5] px-4 text-[13px] font-semibold text-slate-700 transition-colors hover:bg-slate-200 active:scale-[0.98]"
        >
          <X className="h-4 w-4" />
          <span>Decline</span>
        </button>
        <button
          type="button"
          onClick={onAccept}
          className="inline-flex h-12 flex-1 items-center justify-center rounded-xl bg-[#141920] text-[14.5px] font-semibold text-white transition-transform active:scale-[0.98]"
        >
          Accept Ride
        </button>
      </div>
    </div>
  );
}
