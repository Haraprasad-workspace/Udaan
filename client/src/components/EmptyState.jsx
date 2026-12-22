import React from 'react';

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="p-12 bg-white rounded-2xl border border-dashed border-slate-300/80 text-center space-y-3">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-base font-bold text-slate-900">{title}</h3>
      {description && <p className="text-xs text-slate-500 max-w-sm mx-auto">{description}</p>}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
