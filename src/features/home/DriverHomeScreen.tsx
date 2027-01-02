import { Check, FileCheck, History, Power, Star, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GoogleMapView } from '../../components/ui/GoogleMapView';
import { useDriverAuth } from '../../context/DriverAuthContext';
import { driverApi } from '../../services/driverApi';
import { getDriverSocket } from '../../services/socketClient';
import { RideRecord } from '../../types/driver';

interface DriverHomeScreenProps {
  onOpenTrip: (ride: RideRecord) => void;
  onOpenKyc: () => void;
  onOpenHistory: () => void;
  onOpenProfile: () => void;
}

export function DriverHomeScreen({
  onOpenTrip,
  onOpenKyc,
  onOpenHistory,
  onOpenProfile,
}: DriverHomeScreenProps) {
  const { driver, online, setOnline, updateDriver } = useDriverAuth();
  const [activeRide, setActiveRide] = useState<RideRecord | null>(null);
  const [incomingRide, setIncomingRide] = useState<RideRecord | null>(null);

  // Stream live GPS coordinates whenever driver is Online
  useEffect(() => {
    if (!online || !driver || !navigator.geolocation) return;
    const socket = getDriverSocket();
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        driverApi.updateLocation(lat, lng, true).catch(() => {});
        socket.emit('driver:location', {
          driverId: driver.id,
          lat,
          lng,
          rideId: activeRide?.id,
        });
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [online, driver, activeRide?.id]);

  useEffect(() => {
    if (!driver?.id) return;
    driverApi
      .getActiveRide()
      .then((res) => setActiveRide(res.ride))
      .catch(() => {});

    driverApi
      .getRideHistory()
      .then((res) => {
        const completed = res.rides.filter((r) => r.status === 'Completed');
        const earningsToday = completed.reduce(
          (sum, r) => sum + Math.max(0, r.fare - (r.commission ?? 0)),
          0
        );
        updateDriver({ earningsToday, totalTrips: completed.length });
      })
      .catch(() => {});
  }, [driver?.id]);

  useEffect(() => {
    const socket = getDriverSocket();
    socket.emit('admin:join');
    const onRideCreated = (ride: RideRecord) => {
      if (online && !activeRide) {
        setIncomingRide(ride);
      }
    };
    socket.on('ride:created', onRideCreated);
    return () => {
      socket.off('ride:created', onRideCreated);
    };
  }, [online, activeRide]);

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

  const handleAcceptIncoming = async () => {
    if (!incomingRide) return;
    if (driver) {
      try {
        const res = await driverApi.updateRideStatus(incomingRide.id, 'En Route');
        setIncomingRide(null);
        onOpenTrip(res.ride);
        return;
      } catch {
        // fallback below if preview
      }
    }
    const accepted = { ...incomingRide, status: 'En Route' as const };
    setIncomingRide(null);
    onOpenTrip(accepted);
  };

  return (
    <div className="relative flex h-full flex-col bg-canvas text-ink">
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
            <button
              type="button"
              onClick={onOpenProfile}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-md"
              title="Partner Profile"
            >
              <User className="h-4 w-4 text-ink" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Bento Console */}
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto rounded-t-[28px] bg-canvas p-4">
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
                  ? 'Listening live via Socket.IO for incoming ride requests.'
                  : 'Tap Offline above to start receiving ride requests.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Realtime Incoming Ride Request Popup */}
      {incomingRide && (
        <div className="absolute inset-x-3 bottom-3 z-30 rounded-[26px] border border-emerald-500/40 bg-ink p-5 text-white shadow-2xl">
          <div className="flex items-start justify-between">
            <div>
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400">
                New {incomingRide.vehicleType} Request
              </span>
              <h3 className="mt-1.5 text-lg font-bold">{incomingRide.riderName}</h3>
              <p className="mt-0.5 text-xs text-white/70">
                {incomingRide.pickup} → {incomingRide.drop}
              </p>
            </div>
            <div className="text-right">
              <div className="text-xl font-extrabold text-emerald-400">
                ₹{incomingRide.fare}
              </div>
              <div className="text-[10px] text-white/60">
                {incomingRide.distanceKm} km
              </div>
            </div>
          </div>

          <div className="mt-4 flex gap-2.5">
            <button
              type="button"
              onClick={() => setIncomingRide(null)}
              className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-white/10 text-xs font-bold text-white"
            >
              <X className="h-4 w-4" />
              Reject
            </button>
            <button
              type="button"
              onClick={handleAcceptIncoming}
              className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-emerald-500 text-xs font-bold text-white shadow-lg"
            >
              <Check className="h-4 w-4" />
              Accept
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
