'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

interface OwnerAnimationContextType {
  netAmountIncrease: number | null;
  triggerNetAmountAnimation: (increase: number) => void;
  clearAnimation: () => void;
}

const OwnerAnimationContext = createContext<OwnerAnimationContextType | undefined>(undefined);

export function OwnerAnimationProvider({ children }: { children: ReactNode }) {
  const [netAmountIncrease, setNetAmountIncrease] = useState<number | null>(null);

  const triggerNetAmountAnimation = (increase: number) => {
    setNetAmountIncrease(increase);
  };

  const clearAnimation = () => {
    setNetAmountIncrease(null);
  };

  return (
    <OwnerAnimationContext.Provider
      value={{
        netAmountIncrease,
        triggerNetAmountAnimation,
        clearAnimation,
      }}
    >
      {children}
    </OwnerAnimationContext.Provider>
  );
}

export function useOwnerAnimation() {
  const context = useContext(OwnerAnimationContext);
  if (context === undefined) {
    throw new Error('useOwnerAnimation must be used within OwnerAnimationProvider');
  }
  return context;
}



















