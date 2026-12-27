import { createContext, ReactNode, useContext, useState } from 'react';
import { setDriverToken } from '../services/driverApi';
import { DriverProfile } from '../types/driver';

interface DriverAuthValue {
  driver: DriverProfile | null;
  online: boolean;
  setOnline: (value: boolean) => void;
  setSession: (token: string, driver: DriverProfile) => void;
  updateDriver: (patch: Partial<DriverProfile>) => void;
  logout: () => void;
}

const DriverAuthContext = createContext<DriverAuthValue | null>(null);

export function DriverAuthProvider({ children }: { children: ReactNode }) {
  const [driver, setDriver] = useState<DriverProfile | null>(null);
  const [online, setOnline] = useState(false);

  const setSession = (token: string, next: DriverProfile) => {
    setDriverToken(token);
    setDriver(next);
    setOnline(next.status === 'Online');
  };

  const updateDriver = (patch: Partial<DriverProfile>) => {
    setDriver((prev) => (prev ? { ...prev, ...patch } : prev));
  };

  const logout = () => {
    setDriverToken(null);
    setDriver(null);
    setOnline(false);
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
