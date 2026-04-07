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
      'glass rounded-xl p-6 transition-all duration-300',
      hover && 'cursor-pointer hover:shadow-xl hover:scale-[1.02] hover:bg-white/80',
      onClick && 'cursor-pointer',
      className
    )}
  >
    {children}
  </div>
);

export default GlassCard;
