import { ArrowLeft, CheckCircle2, ExternalLink, Navigation } from 'lucide-react';
import { useState } from 'react';
import { GoogleMapView } from '../../components/ui/GoogleMapView';
import { driverApi } from '../../services/driverApi';
import { RideRecord } from '../../types/driver';

interface ActiveTripScreenProps {
  ride: RideRecord;
  onBack: () => void;
  onUpdated: (ride: RideRecord) => void;
}

export function ActiveTripScreen({ ride, onBack, onUpdated }: ActiveTripScreenProps) {
  const [busy, setBusy] = useState(false);

  const transition = async (next: RideRecord['status']) => {
    setBusy(true);
    try {
      const res = await driverApi.updateRideStatus(ride.id, next);
      onUpdated(res.ride);
    } finally {
      setBusy(false);
    }
  };

  const nextStatus: RideRecord['status'] | null =
    ride.status === 'Pending'
      ? 'En Route'
      : ride.status === 'En Route'
        ? 'On Trip'
        : ride.status === 'On Trip'
          ? 'Completed'
          : null;

  return (
    <div className="flex h-full flex-col bg-ink text-white">
      <div className="relative flex-1">
        <GoogleMapView center={{ lat: ride.pickupLat, lng: ride.pickupLng }} zoom={15} />
        <button
          type="button"
          onClick={onBack}
          className="absolute left-4 top-8 flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink shadow-md"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${ride.pickupLat},${ride.pickupLng}`}
          target="_blank"
          rel="noreferrer"
          className="absolute right-4 top-8 inline-flex h-10 items-center gap-1.5 rounded-full bg-ink px-3.5 text-xs font-bold text-white shadow-md"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Navigate
        </a>
      </div>

      <div className="rounded-t-[28px] bg-ink p-5">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase text-emerald-400">
              {ride.status}
            </span>
            <h2 className="mt-0.5 text-xl font-bold">{ride.riderName}</h2>
            <p className="mt-1 text-xs text-white/65">
              {ride.pickup} → {ride.drop}
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-extrabold">₹{ride.fare}</div>
            <div className="text-[10.5px] text-white/60">{ride.paymentMethod}</div>
          </div>
        </div>

        <div className="mt-5 flex gap-2.5">
          {nextStatus ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => transition(nextStatus)}
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-white text-sm font-bold text-ink disabled:opacity-60"
            >
              {nextStatus === 'Completed' ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              ) : (
                <Navigation className="h-4 w-4" />
              )}
              Mark as {nextStatus}
            </button>
          ) : (
            <button
              type="button"
              onClick={onBack}
              className="h-12 flex-1 rounded-full bg-white text-sm font-bold text-ink"
            >
              Done — Back Home
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
