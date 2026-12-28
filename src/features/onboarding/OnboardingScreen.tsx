interface OnboardingScreenProps {
  onStart: () => void;
}

export function OnboardingScreen({ onStart }: OnboardingScreenProps) {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#11151b] text-white">
      <div className="absolute inset-0">
        <img
          src="/images/hero-sedan.png"
          alt="AeroRider"
          className="h-full w-full object-cover object-[50%_58%] opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b0e13]/75 via-[#0b0e13]/25 to-[#0e1218]" />
      </div>

      <div className="relative z-10 flex items-center justify-between px-6 pt-12">
        <div className="rounded-2xl bg-white/95 px-3 py-1.5 shadow-lg backdrop-blur-md">
          <img
            src="/images/aerocab-logo.png"
            alt="AeroRider"
            className="h-7 w-auto object-contain"
          />
        </div>
        <span className="rounded-full bg-emerald-500/25 px-3 py-1 text-[11px] font-semibold text-emerald-300 backdrop-blur-md">
          Partner App
        </span>
      </div>

      <div className="relative z-10 px-7 pb-10">
        <h1 className="text-[34px] font-bold leading-[1.08] tracking-tight">
          Drive &amp; earn.
          <br />
          On your terms
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-white/70">
          Go online anytime, accept nearby ride requests, track live trips, and monitor daily earnings.
        </p>

        <button
          type="button"
          onClick={onStart}
          className="mt-7 h-14 w-full rounded-full bg-white text-[15px] font-bold text-[#141920] shadow-xl transition-transform active:scale-[0.98]"
        >
          Start Driving
        </button>
      </div>
    </div>
  );
}
