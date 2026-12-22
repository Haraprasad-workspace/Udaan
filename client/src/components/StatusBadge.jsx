import React from 'react';

const STYLES = {
  upcoming: 'bg-sky-50 text-sky-700 border-sky-200',
  ongoing: 'bg-amber-50 text-amber-800 border-amber-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  present: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function StatusBadge({ status, label }) {
  const key = String(status || '').toLowerCase();
  const cls = STYLES[key] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border text-[11px] font-bold capitalize ${cls}`}>
      {label || status}
    </span>
  );
}
