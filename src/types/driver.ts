export type DriverScreen =
  | 'onboarding'
  | 'login'
  | 'home'
  | 'active-trip'
  | 'kyc'
  | 'history'
  | 'profile';

export interface DriverProfile {
  id: string;
  name: string;
  phone: string;
  status: 'Online' | 'On Trip' | 'Offline' | 'Pending KYC';
  kycStatus: 'pending' | 'approved' | 'rejected';
  kycReason?: string;
  vehicleType: 'Bike' | 'Auto' | 'Cab';
  plateNumber: string;
  rating: number;
  totalTrips: number;
  earningsToday: number;
}

export interface RideRecord {
  id: string;
  riderName: string;
  vehicleType: 'Bike' | 'Auto' | 'Cab';
  pickup: string;
  pickupLat: number;
  pickupLng: number;
  drop: string;
  distanceKm: number;
  etaMin: number;
  fare: number;
  commission: number;
  paymentMethod: string;
  status: 'Pending' | 'En Route' | 'On Trip' | 'Completed' | 'Cancelled';
  riderRating?: number;
  driverRating?: number;
}
