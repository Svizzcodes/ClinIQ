import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface MapMarker {
  id: string;
  x: number;
  y: number;
  label: string;
  type: 'hospital' | 'clinic' | 'doctor' | 'ambulance' | 'user';
}

interface SimulatedMapProps {
  markers: MapMarker[];
  showAmbulances?: boolean;
  onMarkerClick?: (id: string) => void;
  className?: string;
}

const markerColors = {
  hospital: 'bg-destructive',
  clinic: 'bg-primary',
  doctor: 'bg-cliniq-teal',
  ambulance: 'bg-cliniq-warning',
  user: 'bg-cliniq-success',
};

const markerIcons = {
  hospital: '🏥',
  clinic: '🏪',
  doctor: '👨‍⚕️',
  ambulance: '🚑',
  user: '📍',
};

const SimulatedMap = ({ markers, showAmbulances = false, onMarkerClick, className }: SimulatedMapProps) => {
  const [ambulancePositions, setAmbulancePositions] = useState<{ x: number; y: number }[]>([
    { x: 20, y: 50 }, { x: 60, y: 70 }, { x: 80, y: 20 },
  ]);

  useEffect(() => {
    if (!showAmbulances) return;
    const interval = setInterval(() => {
      setAmbulancePositions(prev =>
        prev.map(p => ({
          x: Math.max(5, Math.min(95, p.x + (Math.random() - 0.5) * 6)),
          y: Math.max(5, Math.min(95, p.y + (Math.random() - 0.5) * 6)),
        }))
      );
    }, 2000);
    return () => clearInterval(interval);
  }, [showAmbulances]);

  return (
    <div className={cn('relative w-full h-80 rounded-xl overflow-hidden glass', className)}>
      {/* Grid lines */}
      <div className="absolute inset-0 opacity-10">
        {Array.from({ length: 10 }).map((_, i) => (
          <React.Fragment key={i}>
            <div className="absolute border-t border-foreground/20" style={{ top: `${(i + 1) * 10}%`, left: 0, right: 0 }} />
            <div className="absolute border-l border-foreground/20" style={{ left: `${(i + 1) * 10}%`, top: 0, bottom: 0 }} />
          </React.Fragment>
        ))}
      </div>

      {/* Road-like paths */}
      <svg className="absolute inset-0 w-full h-full opacity-20">
        <path d="M 0 40% L 100% 40%" stroke="hsl(var(--foreground))" strokeWidth="2" fill="none" />
        <path d="M 0 70% L 100% 70%" stroke="hsl(var(--foreground))" strokeWidth="2" fill="none" />
        <path d="M 30% 0 L 30% 100%" stroke="hsl(var(--foreground))" strokeWidth="2" fill="none" />
        <path d="M 60% 0 L 60% 100%" stroke="hsl(var(--foreground))" strokeWidth="2" fill="none" />
      </svg>

      {/* Markers */}
      {markers.map(m => (
        <button
          key={m.id}
          onClick={() => onMarkerClick?.(m.id)}
          className="absolute transform -translate-x-1/2 -translate-y-1/2 z-10 group"
          style={{ left: `${m.x}%`, top: `${m.y}%` }}
        >
          <div className={cn(
            'w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-lg transition-transform hover:scale-125',
            markerColors[m.type]
          )}>
            {markerIcons[m.type]}
          </div>
          <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-medium bg-card/90 px-2 py-0.5 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity">
            {m.label}
          </div>
        </button>
      ))}

      {/* Ambulances */}
      {showAmbulances && ambulancePositions.map((pos, i) => (
        <div
          key={`amb-${i}`}
          className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20 transition-all duration-2000 ease-linear"
          style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
        >
          <div className="w-8 h-8 rounded-full bg-cliniq-warning flex items-center justify-center text-sm shadow-lg animate-pulse">
            🚑
          </div>
        </div>
      ))}

      {/* Map label */}
      <div className="absolute bottom-2 right-2 text-xs text-muted-foreground bg-card/80 px-2 py-1 rounded">
        Simulated Map View
      </div>
    </div>
  );
};

export default SimulatedMap;
