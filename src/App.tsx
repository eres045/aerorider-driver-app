import { useState } from 'react';
import { useDriverAuth } from './context/DriverAuthContext';
import { DriverLoginScreen } from './features/auth/DriverLoginScreen';
import { DriverHistoryScreen } from './features/history/DriverHistoryScreen';
import { DriverHomeScreen } from './features/home/DriverHomeScreen';
import { DriverKycScreen } from './features/kyc/DriverKycScreen';
import { OnboardingScreen } from './features/onboarding/OnboardingScreen';
import { DriverProfileScreen } from './features/profile/DriverProfileScreen';
import { ActiveTripScreen } from './features/trip/ActiveTripScreen';
import { DriverScreen, RideRecord } from './types/driver';

export default function App() {
  const { driver } = useDriverAuth();
  const [screen, setScreen] = useState<DriverScreen>(driver ? 'home' : 'onboarding');
  const [kycReturnTo, setKycReturnTo] = useState<'home' | 'profile'>('home');
  const [activeRide, setActiveRide] = useState<RideRecord | null>(null);

  return (
    <div className="flex h-screen w-full items-center justify-center overflow-hidden bg-[#0d1016] sm:p-4">
      <div className="phone-shell relative overflow-hidden bg-canvas">
        {screen === 'onboarding' && (
          <OnboardingScreen onStart={() => setScreen(driver ? 'home' : 'login')} />
        )}
        {screen === 'login' && (
          <DriverLoginScreen
            onBack={() => setScreen('onboarding')}
            onSuccess={() => setScreen('home')}
          />
        )}
        {screen === 'home' && (
          <DriverHomeScreen
            onOpenTrip={(ride) => {
              setActiveRide(ride);
              setScreen('active-trip');
            }}
            onOpenKyc={() => {
              setKycReturnTo('home');
              setScreen('kyc');
            }}
            onOpenHistory={() => setScreen('history')}
            onOpenProfile={() => setScreen('profile')}
          />
        )}
        {screen === 'profile' && (
          <DriverProfileScreen
            onBack={() => setScreen('home')}
            onOpenKyc={() => {
              setKycReturnTo('profile');
              setScreen('kyc');
            }}
            onLogout={() => setScreen('login')}
          />
        )}
        {screen === 'active-trip' && activeRide && (
          <ActiveTripScreen
            ride={activeRide}
            onBack={() => setScreen('home')}
            onUpdated={setActiveRide}
          />
        )}
        {screen === 'kyc' && <DriverKycScreen onBack={() => setScreen(kycReturnTo)} />}
        {screen === 'history' && (
          <DriverHistoryScreen onBack={() => setScreen('home')} />
        )}
      </div>
    </div>
  );
}
