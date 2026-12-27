import { FileCheck, History, Power, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GoogleMapView } from '../../components/ui/GoogleMapView';
import { useDriverAuth } from '../../context/DriverAuthContext';
import { driverApi } from '../../services/driverApi';
import { RideRecord } from '../../types/driver';

interface DriverHomeScreenProps {
  onOpenTrip: (ride: RideRecord) => void;
  onOpenKyc: () => void;
  onOpenHistory: () => void;
}

export function DriverHomeScreen({
  onOpenTrip,
  onOpenKyc,
  onOpenHistory,
}: DriverHomeScreenProps) {
  const { driver, updateDriver } = useDriverAuth();
  const [online, setOnline] = useState(driver?.status === 'Online');
  const [activeRide, setActiveRide] = useState<RideRecord | null>(null);

  useEffect(() => {
    if (!driver) return;
    driverApi
      .getActiveRide()
      .then((res) => setActiveRide(res.ride))
      .catch(() => {});
  }, [driver]);

  const toggleOnline = async () => {
    const next = !online;
    setOnline(next);
    if (!driver) return;
    try {
      await driverApi.updateLocation(12.9719, 77.6101, next);
      updateDriver({ status: next ? 'Online' : 'Offline' });
    } catch {
      setOnline(!next);
    }
  };

  return (
    <div className="flex h-full flex-col bg-canvas text-ink">
      {/* Top Map Half */}
      <div className="relative h-[44%] w-full">
        <GoogleMapView center={{ lat: 12.9719, lng: 77.6101 }} zoom={15} />
        <div className="absolute inset-x-4 top-8 flex items-center justify-between">
          <button
            type="button"
            onClick={toggleOnline}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold shadow-lg transition-colors ${
              online ? 'bg-emerald-500 text-white' : 'bg-ink text-white'
            }`}
          >
            <Power className="h-3.5 w-3.5" />
            {online ? 'Online' : 'Offline'}
          </button>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onOpenKyc}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-md"
              title="KYC Status"
            >
              <FileCheck className="h-4 w-4 text-ink" />
            </button>
            <button
              type="button"
              onClick={onOpenHistory}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-md"
              title="Trip History"
            >
              <History className="h-4 w-4 text-ink" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Bento Console */}
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto rounded-t-[28px] bg-canvas p-4">
        {/* Earnings + Trips + Rating */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-blush p-3 text-center">
            <div className="text-[10px] font-semibold text-slate-500">Today</div>
            <div className="mt-0.5 text-lg font-extrabold text-ink">
              ₹{driver?.earningsToday ?? 0}
            </div>
          </div>
          <div className="rounded-2xl bg-mist p-3 text-center">
            <div className="text-[10px] font-semibold text-slate-500">Trips</div>
            <div className="mt-0.5 text-lg font-extrabold text-ink">
              {driver?.totalTrips ?? 0}
            </div>
          </div>
          <div className="rounded-2xl bg-white p-3 text-center shadow-sm">
            <div className="text-[10px] font-semibold text-slate-500">Rating</div>
            <div className="mt-0.5 inline-flex items-center gap-1 text-lg font-extrabold text-ink">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {driver?.rating ?? '5.0'}
            </div>
          </div>
        </div>

        {/* Active Ride or Idle Card */}
        <div className="flex flex-1 flex-col justify-between rounded-[26px] bg-ink p-5 text-white shadow-xl">
          {activeRide ? (
            <>
              <div>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400">
                  Active Trip • {activeRide.status}
                </span>
                <h3 className="mt-2 text-lg font-bold">{activeRide.riderName}</h3>
                <p className="mt-1 text-xs text-white/65">
                  {activeRide.pickup} → {activeRide.drop}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenTrip(activeRide)}
                className="mt-4 h-12 w-full rounded-full bg-white text-sm font-bold text-ink"
              >
                Open Trip Controls
              </button>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <span
                className={`mb-2 h-2.5 w-2.5 rounded-full ${
                  online ? 'bg-emerald-400' : 'bg-slate-500'
                }`}
              />
              <p className="text-base font-bold">
                {online ? 'Looking for nearby rides...' : 'You are currently offline'}
              </p>
              <p className="mt-1 text-xs text-white/60">
                {online
                  ? 'Live GPS is ready to sync with the AeroCab dispatch server.'
                  : 'Tap Offline above to start receiving ride requests.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
