import React from 'react';
import { C } from '../theme';

// Simple line icons (24 × 24 grid).
const Base: React.FC<{ size: number; children: React.ReactNode }> = ({ size, children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={C.espresso} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

export const DropIcon: React.FC<{ size: number }> = ({ size }) => (
  <Base size={size}>
    <path d="M12 3.2c3.2 4 5.6 7.2 5.6 10.4a5.6 5.6 0 0 1-11.2 0C6.4 10.4 8.8 7.2 12 3.2Z" />
    <path d="M9.4 14.2a2.8 2.8 0 0 0 2.4 2.6" />
  </Base>
);

export const WalletIcon: React.FC<{ size: number }> = ({ size }) => (
  <Base size={size}>
    <path d="M4 7.5h14.5a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18V7.5Z" />
    <path d="M4 7.5 15.5 4.6a1 1 0 0 1 1.2 1v1.9" />
    <path d="M20 11.5h-3.5a1.75 1.75 0 0 0 0 3.5H20" />
  </Base>
);

export const LeafIcon: React.FC<{ size: number }> = ({ size }) => (
  <Base size={size}>
    <path d="M5 19c0-8 5-13.5 14-14 .4 9-5 14-12 14H5Z" />
    <path d="M5 19c2.5-4 5.5-7 9-9" />
  </Base>
);

export const ShareIcon: React.FC<{ size: number }> = ({ size }) => (
  <Base size={size}>
    <path d="M12 15V4" />
    <path d="M8 8l4-4 4 4" />
    <path d="M6 11H5v9h14v-9h-1" />
  </Base>
);

export const DownloadIcon: React.FC<{ size: number }> = ({ size }) => (
  <Base size={size}>
    <path d="M12 4v11" />
    <path d="M7 10.5l5 5 5-5" />
    <path d="M5 20h14" />
  </Base>
);
