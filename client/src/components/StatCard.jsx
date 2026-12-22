import React from 'react';

export default function StatCard({ label, value, icon: Icon, colorClass = 'text-amber-600 bg-amber-50', subtitle }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3.5 shadow-2xs hover:shadow-sm transition-shadow">
      {Icon && (
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${colorClass}`}>
          <Icon className="w-5 h-5" />
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500 truncate">{label}</p>
        <p className="text-xl font-extrabold text-slate-900">{value}</p>
        {subtitle && <p className="text-[11px] text-slate-400 truncate">{subtitle}</p>}
      </div>
    </div>
  );
}
