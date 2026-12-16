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
      'bg-card/85 dark:bg-card/75 backdrop-blur-xl border border-border/80 rounded-2xl p-6 shadow-sm text-card-foreground transition-all duration-300',
      hover && 'hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1 hover:border-primary/40',
      onClick && 'cursor-pointer',
      className
    )}
  >
    {children}
  </div>
);

export default GlassCard;
