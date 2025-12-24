'use client';

import BottomNav from './BottomNav';

interface LayoutWrapperProps {
  children: React.ReactNode;
}

export default function LayoutWrapper({ children }: LayoutWrapperProps) {
  return (
    <div className="mobile-app">
      <div className="pb-16 h-full overflow-y-auto">
        {children}
      </div>
      <BottomNav />
    </div>
  );
}