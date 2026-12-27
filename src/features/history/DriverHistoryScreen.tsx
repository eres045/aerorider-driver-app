import { ArrowLeft, Car } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDriverAuth } from '../../context/DriverAuthContext';
import { driverApi } from '../../services/driverApi';
import { RideRecord } from '../../types/driver';

interface DriverHistoryScreenProps {
  onBack: () => void;
}

export function DriverHistoryScreen({ onBack }: DriverHistoryScreenProps) {
  const { driver, logout } = useDriverAuth();
  const [rides, setRides] = useState<RideRecord[]>([]);

  useEffect(() => {
    if (!driver) return;
    driverApi
      .getRideHistory()
      .then((res) => setRides(res.rides))
      .catch(() => {});
  }, [driver]);

  return (
    <div className="flex h-full flex-col bg-canvas px-5 pb-6 pt-10 text-ink">
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h2 className="text-xl font-bold tracking-tight">Trip History</h2>
        </div>
        {driver && (
          <button
            type="button"
            onClick={() => {
              logout();
              onBack();
            }}
            className="rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600"
          >
            Sign Out
          </button>
        )}
      </div>

      {rides.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-[28px] bg-white p-6 text-center shadow-sm">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-mist text-ink">
            <Car className="h-6 w-6" />
          </div>
          <p className="text-sm font-bold">No trips yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Completed trips and earnings synced with Supabase will appear here.
          </p>
        </div>
      ) : (
        <div className="flex-1 space-y-3 overflow-y-auto">
          {rides.map((r) => (
            <div key={r.id} className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">
              <div>
                <div className="text-sm font-bold">{r.riderName}</div>
                <div className="text-xs text-slate-500">
                  {r.pickup} → {r.drop}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-extrabold text-emerald-600">
                  +₹{r.fare - r.commission}
                </div>
                <div className="text-[10px] font-semibold text-slate-500">
                  {r.status}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
