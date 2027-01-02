import { createContext, ReactNode, useContext, useState } from 'react';
import { getDriverToken, setDriverToken } from '../services/driverApi';
import { DriverProfile } from '../types/driver';

interface DriverAuthValue {
  driver: DriverProfile | null;
  online: boolean;
  setOnline: (value: boolean) => void;
  setSession: (token: string, driver: DriverProfile) => void;
  updateDriver: (patch: Partial<DriverProfile>) => void;
  logout: () => void;
}

const PROFILE_KEY = 'aerorider-driver-profile';
const ONLINE_KEY = 'aerorider-driver-online';

function loadSavedDriver(): DriverProfile | null {
  if (typeof window === 'undefined' || !getDriverToken()) return null;
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    return raw ? (JSON.parse(raw) as DriverProfile) : null;
  } catch {
    return null;
  }
}

function loadSavedOnline(): boolean {
  if (typeof window === 'undefined' || !getDriverToken()) return false;
  try {
    return window.localStorage.getItem(ONLINE_KEY) === 'true';
  } catch {
    return false;
  }
}

const DriverAuthContext = createContext<DriverAuthValue | null>(null);

export function DriverAuthProvider({ children }: { children: ReactNode }) {
  const [driver, setDriver] = useState<DriverProfile | null>(loadSavedDriver);
  const [online, setOnlineState] = useState<boolean>(loadSavedOnline);

  const setOnline = (value: boolean) => {
    setOnlineState(value);
    try {
      window.localStorage.setItem(ONLINE_KEY, String(value));
    } catch {
      // ignore storage errors
    }
  };

  const setSession = (token: string, next: DriverProfile) => {
    setDriverToken(token);
    setDriver(next);
    const isOnline = next.status === 'Online';
    setOnline(isOnline);
    try {
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const updateDriver = (patch: Partial<DriverProfile>) => {
    setDriver((prev) => {
      if (!prev) return prev;
      const merged = { ...prev, ...patch };
      try {
        window.localStorage.setItem(PROFILE_KEY, JSON.stringify(merged));
      } catch {
        // ignore storage errors
      }
      return merged;
    });
  };

  const logout = () => {
    setDriverToken(null);
    setDriver(null);
    setOnlineState(false);
    try {
      window.localStorage.removeItem(PROFILE_KEY);
      window.localStorage.removeItem(ONLINE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  return (
    <DriverAuthContext.Provider
      value={{ driver, online, setOnline, setSession, updateDriver, logout }}
    >
      {children}
    </DriverAuthContext.Provider>
  );
}

export function useDriverAuth() {
  const ctx = useContext(DriverAuthContext);
  if (!ctx) throw new Error('useDriverAuth must be used inside DriverAuthProvider');
  return ctx;
}
