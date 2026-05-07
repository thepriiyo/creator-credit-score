"use client";

import React from "react";

export const Logo: React.FC<{ className?: string; size?: number }> = ({ className, size = 32 }) => {
  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="40" height="40" rx="8" fill="var(--brand-navy)" />
        <path d="M12 28V12H20C24.4183 12 28 15.5817 28 20C28 24.4183 24.4183 28 20 28H12Z" stroke="var(--brand-gold)" strokeWidth="3" />
        <path d="M12 20H24" stroke="var(--brand-gold)" strokeWidth="3" strokeLinecap="round" />
        <circle cx="20" cy="20" r="4" fill="var(--brand-gold)" opacity="0.2" />
      </svg>
      <span className="font-bold tracking-tighter text-charcoal" style={{ fontSize: size * 0.7 }}>
        CREATOR <span className="text-brand-gold">CREDIT</span> SCORE
      </span>
    </div>
  );
};
