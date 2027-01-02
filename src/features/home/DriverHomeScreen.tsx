import { ChevronRight, FileCheck, History, Power, Star, User } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { GoogleMapView } from '../../components/ui/GoogleMapView';
import { useDriverAuth } from '../../context/DriverAuthContext';
import { driverApi } from '../../services/driverApi';
import { getDriverSocket } from '../../services/socketClient';
import { RideRecord } from '../../types/driver';
import { IncomingRideSheet } from './IncomingRideSheet';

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

  const handleRejectIncoming = useCallback(() => {
    setIncomingRide(null);
  }, []);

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
      {/* Top Map Area — expands to fill all available space */}
      <div className="relative min-h-[48%] flex-1 w-full">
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

      {/* Bottom Driver Console — snug to content (no dead white space) */}
      <div className="relative z-10 -mt-5 shrink-0 flex flex-col gap-3 rounded-t-[28px] bg-white px-4 pb-6 pt-3 shadow-[0_-8px_32px_rgba(15,23,42,0.08)]">
        <div className="mx-auto h-1 w-10 rounded-full bg-slate-200" />

        {/* Unified KPI strip with hairline dividers */}
        <div className="grid grid-cols-3 divide-x divide-slate-100 rounded-2xl border border-slate-100 bg-[#F7F8FA] py-3">
          <div className="px-2 text-center">
            <div className="text-[10.5px] font-medium text-slate-500">Today</div>
            <div className="mt-0.5 text-[18px] font-bold tracking-tight text-[#141920]">
              ₹{driver?.earningsToday ?? 0}
            </div>
          </div>
          <div className="px-2 text-center">
            <div className="text-[10.5px] font-medium text-slate-500">Trips</div>
            <div className="mt-0.5 text-[18px] font-bold tracking-tight text-[#141920]">
              {driver?.totalTrips ?? 0}
            </div>
          </div>
          <div className="px-2 text-center">
            <div className="text-[10.5px] font-medium text-slate-500">Rating</div>
            <div className="mt-0.5 inline-flex items-center gap-1 text-[18px] font-bold tracking-tight text-[#141920]">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {typeof driver?.rating === 'number' ? driver.rating.toFixed(1) : '5.0'}
            </div>
          </div>
        </div>

        {/* Status Card (compact, balanced) */}
        {activeRide ? (
          <div className="rounded-2xl bg-[#141920] p-4 text-white">
            <div className="flex items-center justify-between">
              <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-400">
                {activeRide.status}
              </span>
              <span className="text-sm font-bold">₹{activeRide.fare}</span>
            </div>
            <h3 className="mt-2 text-base font-bold">{activeRide.riderName}</h3>
            <p className="mt-0.5 truncate text-xs text-white/65">
              {activeRide.pickup} → {activeRide.drop}
            </p>
            <button
              type="button"
              onClick={() => onOpenTrip(activeRide)}
              className="mt-3.5 h-11 w-full rounded-xl bg-white text-sm font-semibold text-[#141920]"
            >
              Open Trip Controls
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-[#F7F8FA] px-4 py-3.5">
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                online ? 'bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.18)]' : 'bg-slate-400'
              }`}
            />
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] font-semibold text-[#141920]">
                {online ? "You're online" : "You're offline"}
              </p>
              <p className="text-[11.5px] text-slate-500">
                {online
                  ? 'Waiting for nearby ride requests'
                  : 'Toggle Online above to start receiving trips'}
              </p>
            </div>
          </div>
        )}

        {/* Quick Actions List */}
        <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-white">
          <button
            type="button"
            onClick={onOpenHistory}
            className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-[#F7F8FA]"
          >
            <div className="flex items-center gap-3">
              <History className="h-4 w-4 text-slate-500" />
              <span className="text-[13px] font-semibold text-[#141920]">Trip History</span>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </button>
          <button
            type="button"
            onClick={onOpenKyc}
            className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-[#F7F8FA]"
          >
            <div className="flex items-center gap-3">
              <FileCheck className="h-4 w-4 text-slate-500" />
              <span className="text-[13px] font-semibold text-[#141920]">
                KYC Documents
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold capitalize text-slate-600">
                {driver?.kycStatus ?? 'pending'}
              </span>
              <ChevronRight className="h-4 w-4 text-slate-400" />
            </div>
          </button>
        </div>
      </div>

      {/* Professional Incoming Ride Bottom Sheet */}
      {incomingRide && (
        <IncomingRideSheet
          ride={incomingRide}
          onAccept={handleAcceptIncoming}
          onReject={handleRejectIncoming}
        />
      )}
    </div>
  );
}
