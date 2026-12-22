import React from 'react';
import { X, Download, CheckCircle2, Clock } from 'lucide-react';

export default function QrPassModal({ registration, onClose }) {
  if (!registration) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = registration.qrCodeDataUrl;
    link.download = `UDAAN-Pass-${registration.event?.title || 'Event'}.png`;
    link.click();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-sm overflow-hidden shadow-2xl">
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-6 py-4 text-white flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
              UDAAN 2026 Entry Pass
            </span>
            <h3 className="text-base font-bold truncate">{registration.event?.title}</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 flex flex-col items-center text-center space-y-4">
          {registration.qrCodeDataUrl ? (
            <div className="p-3 rounded-2xl border-2 border-dashed border-slate-200 bg-white">
              <img
                src={registration.qrCodeDataUrl}
                alt="UDAAN QR Pass"
                className="w-52 h-52 object-contain"
              />
            </div>
          ) : (
            <div className="p-8 text-sm text-slate-400">QR Pass unavailable</div>
          )}

          <div className="w-full space-y-1.5 text-left bg-slate-50 p-3.5 rounded-xl border border-slate-200/70 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Type</span>
              <span className="font-semibold capitalize">
                {registration.registrationType}
                {registration.teamName ? ` (${registration.teamName})` : ''}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Status</span>
              <span className="font-semibold capitalize">{registration.status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Attendance</span>
              <span className="inline-flex items-center gap-1 font-semibold">
                {registration.checkedIn ? (
                  <span className="text-emerald-600 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Checked In
                  </span>
                ) : (
                  <span className="text-amber-600 inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Not Scanned
                  </span>
                )}
              </span>
            </div>
          </div>

          <div className="w-full text-[11px] font-mono bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg break-all select-all">
            {registration.qrToken}
          </div>

          <button
            onClick={handleDownload}
            className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition"
          >
            <Download className="w-4 h-4" /> Download QR Pass
          </button>
        </div>
      </div>
    </div>
  );
}
