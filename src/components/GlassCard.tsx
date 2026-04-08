import React, { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

const GlassCard = ({ children, className, hover = false, onClick }: GlassCardProps) => (
  <div
    onClick={onClick}
    className={cn(
      'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm transition-all duration-300',
      hover && 'hover:shadow-lg hover:-translate-y-1 hover:border-primary/30',
      onClick && 'cursor-pointer',
      className
    )}
  >
    {children}
  </div>
);

export default GlassCard;
