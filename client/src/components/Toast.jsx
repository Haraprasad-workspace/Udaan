import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function Toast({ message, type = 'info' }) {
  if (!message) return null;
  const isError = type === 'error';
  return (
    <div
      className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl text-sm font-medium shadow-xl flex items-center gap-2.5 ${
        isError ? 'bg-rose-600 text-white' : 'bg-slate-900 text-white'
      }`}
    >
      {isError ? (
        <AlertCircle className="w-4 h-4 shrink-0" />
      ) : (
        <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
      )}
      <span>{message}</span>
    </div>
  );
}
