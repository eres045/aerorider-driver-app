import { ArrowLeft, FileText } from 'lucide-react';
import { useDriverAuth } from '../../context/DriverAuthContext';

interface DriverKycScreenProps {
  onBack: () => void;
}

const DOCS = [
  'Driving License',
  'RC Book (Registration)',
  'Aadhaar / ID Proof',
  'Commercial Insurance',
];

export function DriverKycScreen({ onBack }: DriverKycScreenProps) {
  const { driver } = useDriverAuth();

  return (
    <div className="flex h-full flex-col bg-canvas px-5 pb-6 pt-10 text-ink">
      <div className="mb-5 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h2 className="text-xl font-bold tracking-tight">KYC Documents</h2>
          <p className="text-xs text-slate-500">
            Status: <span className="font-semibold uppercase">{driver?.kycStatus ?? 'pending'}</span>
          </p>
        </div>
      </div>

      {driver?.kycStatus === 'rejected' && driver.kycReason && (
        <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700">
          <strong>Rejection note:</strong> {driver.kycReason}
        </div>
      )}

      <div className="space-y-3">
        {DOCS.map((doc) => (
          <div
            key={doc}
            className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm"
          >
            <span className="flex items-center gap-3 text-sm font-semibold">
              <FileText className="h-4 w-4 text-slate-600" />
              {doc}
            </span>
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10.5px] font-semibold text-amber-700">
              {driver?.kycStatus === 'approved' ? 'Verified' : 'Required'}
            </span>
          </div>
        ))}
      </div>

      <p className="mt-auto rounded-2xl bg-mist p-4 text-xs text-slate-600">
        Admins review and approve your KYC directly from the <strong>AeroCab Admin Dashboard → Drivers</strong> drawer.
      </p>
    </div>
  );
}
