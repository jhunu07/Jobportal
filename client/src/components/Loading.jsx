import React from 'react';

const Loading = () => {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-slate-200 border-t-[#007AFF]" />
      <p className="text-xs font-medium text-slate-400">Loading…</p>
    </div>
  );
};

export default Loading;
