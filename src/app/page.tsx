import React, { Suspense } from 'react';
import { StudioApp } from '@/components/StudioApp';

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#090b10] font-mono text-xs text-slate-400">
          Loading Monsoon Wave Architectural Studio...
        </div>
      }
    >
      <StudioApp />
    </Suspense>
  );
}
