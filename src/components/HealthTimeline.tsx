import React from 'react';
import { TimelineEvent } from '@/types';
import { FileText, Pill, Stethoscope, CalendarDays, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const eventIcons = {
  report: FileText,
  prescription: Pill,
  diagnosis: Stethoscope,
  appointment: CalendarDays,
};

const eventColors = {
  report: 'text-primary border-primary/30 bg-primary/10',
  prescription: 'text-cliniq-teal border-cliniq-teal/30 bg-accent/10',
  diagnosis: 'text-destructive border-destructive/30 bg-destructive/10',
  appointment: 'text-cliniq-warning border-cliniq-warning/30 bg-cliniq-warning/10',
};

interface HealthTimelineProps {
  events: TimelineEvent[];
  filterType?: string;
}

const HealthTimeline = ({ events, filterType }: HealthTimelineProps) => {
  const filtered = filterType && filterType !== 'all' ? events.filter(e => e.type === filterType) : events;

  if (filtered.length === 0) {
    return <p className="text-muted-foreground text-center py-8">No records found</p>;
  }

  return (
    <div className="relative">
      <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />
      <div className="space-y-6">
        {filtered.map((event) => {
          const Icon = eventIcons[event.type];
          return (
            <div key={event.id} className="relative flex gap-4 ml-2">
              <div className={cn(
                'w-10 h-10 rounded-full border-2 flex items-center justify-center z-10 shrink-0',
                eventColors[event.type]
              )}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="glass rounded-lg p-4 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-semibold text-foreground">{event.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{event.description}</p>
                    {event.hospital && (
                      <p className="text-xs text-muted-foreground mt-1">📍 {event.hospital}</p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <Badge variant="outline" className="text-xs capitalize">{event.type}</Badge>
                  </div>
                </div>
                {event.isDuplicate && (
                  <div className="mt-2 flex items-center gap-2 text-cliniq-warning text-sm bg-cliniq-warning/10 rounded px-3 py-1.5">
                    <AlertTriangle className="h-4 w-4" />
                    <span>Test already done on {event.duplicateDate} — Avoid repetition</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HealthTimeline;
