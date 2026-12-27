import { ArrowLeft, CheckCircle2, FileText, Upload } from 'lucide-react';
import { useState } from 'react';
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
  const [uploaded, setUploaded] = useState<Record<string, string>>({});

  const handleFile = (doc: string, file?: File) => {
    if (!file) return;
    setUploaded((prev) => ({ ...prev, [doc]: file.name }));
  };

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
            Status:{' '}
            <span className="font-semibold uppercase">
              {driver?.kycStatus ?? 'pending'}
            </span>
          </p>
        </div>
      </div>

      {driver?.kycStatus === 'rejected' && driver.kycReason && (
        <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700">
          <strong>Rejection note:</strong> {driver.kycReason}
        </div>
      )}

      <div className="space-y-3 overflow-y-auto">
        {DOCS.map((doc) => {
          const fileName = uploaded[doc];
          const isApproved = driver?.kycStatus === 'approved';
          return (
            <label
              key={doc}
              className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-sm transition-colors hover:bg-slate-50"
            >
              <div className="flex min-w-0 items-center gap-3">
                <FileText className="h-4 w-4 shrink-0 text-slate-600" />
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">{doc}</div>
                  {fileName && (
                    <div className="truncate text-[10.5px] text-emerald-600">
                      {fileName}
                    </div>
                  )}
                </div>
              </div>
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => handleFile(doc, e.target.files?.[0])}
              />
              {isApproved || fileName ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10.5px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  {isApproved ? 'Verified' : 'Selected'}
                </span>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-mist px-2.5 py-1 text-[10.5px] font-semibold text-ink">
                  <Upload className="h-3 w-3" />
                  Upload
                </span>
              )}
            </label>
          );
        })}
      </div>

      <p className="mt-auto rounded-2xl bg-mist p-4 text-xs text-slate-600">
        Admins review and approve your KYC directly from the{' '}
        <strong>AeroCab Admin Dashboard → Drivers</strong> drawer.
      </p>
    </div>
  );
}
