import { ArrowLeft, CheckCircle2, FileText, Loader2, Upload } from 'lucide-react';
import { useState } from 'react';
import { useDriverAuth } from '../../context/DriverAuthContext';
import { driverApi } from '../../services/driverApi';

interface DriverKycScreenProps {
  onBack: () => void;
}

const DOCS = [
  'Driving License',
  'RC Book (Registration)',
  'Aadhaar / ID Proof',
  'Commercial Insurance',
];

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

export function DriverKycScreen({ onBack }: DriverKycScreenProps) {
  const { driver } = useDriverAuth();
  const [uploaded, setUploaded] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState<Record<string, boolean>>({});
  const [error, setError] = useState('');

  const handleFile = async (doc: string, file?: File) => {
    if (!file) return;
    setError('');
    if (file.size > 5 * 1024 * 1024) {
      setError(`${doc}: file must be 5 MB or smaller.`);
      return;
    }

    if (!driver) {
      setUploaded((prev) => ({ ...prev, [doc]: `${file.name} (preview — sign in to upload)` }));
      return;
    }

    setUploading((prev) => ({ ...prev, [doc]: true }));
    try {
      const base64Data = await fileToBase64(file);
      await driverApi.uploadKycDocument({
        docType: doc,
        fileName: file.name,
        contentType: file.type || 'image/jpeg',
        base64Data,
      });
      setUploaded((prev) => ({ ...prev, [doc]: file.name }));
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to upload ${doc}`);
    } finally {
      setUploading((prev) => ({ ...prev, [doc]: false }));
    }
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

      {error && (
        <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      <div className="space-y-3 overflow-y-auto">
        {DOCS.map((doc) => {
          const fileName = uploaded[doc];
          const isBusy = Boolean(uploading[doc]);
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
                accept="image/jpeg,image/png,image/webp,application/pdf"
                className="hidden"
                disabled={isBusy}
                onChange={(e) => handleFile(doc, e.target.files?.[0])}
              />
              {isBusy ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-mist px-2.5 py-1 text-[10.5px] font-semibold text-ink">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Uploading
                </span>
              ) : isApproved || fileName ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10.5px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  {isApproved ? 'Verified' : 'Uploaded'}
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
        Uploaded files go securely to <strong>Supabase Storage</strong> (private bucket, signed admin links).
      </p>
    </div>
  );
}
