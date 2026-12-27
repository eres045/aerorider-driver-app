import { DriverProfile, RideRecord } from '../types/driver';

export const API_BASE_URL = (
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ||
  'https://aerocab-backend.onrender.com'
).replace(/\/$/, '');

const TOKEN_KEY = 'aerorider-driver-token';

export function getDriverToken(): string | null {
  return typeof window === 'undefined' ? null : window.localStorage.getItem(TOKEN_KEY);
}

export function setDriverToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
}

async function req<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getDriverToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init.headers as Record<string, string>) || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      (data && typeof data === 'object' && 'error' in data && String(data.error)) ||
        `Request failed (${res.status})`
    );
  }
  return data as T;
}

export const driverApi = {
  sendOtp: (phone: string) =>
    req<{ ok: boolean; expiresInSec: number; devOtp?: string }>('/api/auth/send-otp', {
      method: 'POST',
      body: JSON.stringify({ phone, role: 'driver' }),
    }),

  verifyOtp: (phone: string, code: string, name?: string) =>
    req<{ ok: boolean; token: string; driver: DriverProfile }>('/api/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phone, code, role: 'driver', name }),
    }),

  updateLocation: (lat: number, lng: number, online: boolean) =>
    req<{ ok: boolean }>('/api/driver/location', {
      method: 'POST',
      body: JSON.stringify({ lat, lng, online }),
    }),

  getActiveRide: () =>
    req<{ ok: boolean; ride: RideRecord | null }>('/api/driver/ride/active'),

  getRideHistory: () =>
    req<{ ok: boolean; rides: RideRecord[] }>('/api/ride/history'),

  updateRideStatus: (rideId: string, status: RideRecord['status']) =>
    req<{ ok: boolean; ride: RideRecord }>('/api/ride/status', {
      method: 'POST',
      body: JSON.stringify({ rideId, status }),
    }),

  uploadKycDocument: (payload: {
    docType: string;
    fileName: string;
    contentType: string;
    base64Data: string;
  }) =>
    req<{ ok: boolean; document: { docType: string; fileName: string; uploadedAt: string } }>(
      '/api/driver/kyc/upload',
      { method: 'POST', body: JSON.stringify(payload) }
    ),
};
