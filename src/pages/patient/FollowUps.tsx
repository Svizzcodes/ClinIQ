import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import { useLanguage } from '@/contexts/LanguageContext';
import GlassCard from '@/components/GlassCard';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { RefreshCw, Pill, CalendarDays, Activity } from 'lucide-react';

const typeIcons = { medicine: Pill, appointment: CalendarDays, recovery: Activity };

const FollowUps = () => {
  const { user } = useAuth();
  const { getPatientFollowUps, toggleFollowUp } = useApp();
  const { t } = useLanguage();
  if (!user) return null;
  const followUps = getPatientFollowUps(user.id);
  const completed = followUps.filter(f => f.completed).length;
  const progress = followUps.length ? (completed / followUps.length) * 100 : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
        <RefreshCw className="h-8 w-8 text-primary" /> {t('patient.followups')}
      </h1>
      <GlassCard>
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium">Recovery Progress</p>
          <p className="text-sm text-muted-foreground">{completed}/{followUps.length} completed</p>
        </div>
        <Progress value={progress} className="h-3" />
      </GlassCard>
      <div className="space-y-3">
        {followUps.map(f => {
          const Icon = typeIcons[f.type];
          return (
            <GlassCard key={f.id} className={f.completed ? 'opacity-60' : ''}>
              <div className="flex items-center gap-4">
                <Checkbox checked={f.completed} onCheckedChange={() => toggleFollowUp(f.id)} />
                <Icon className="h-5 w-5 text-primary shrink-0" />
                <div className="flex-1">
                  <p className={`font-medium ${f.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{f.message}</p>
                  <p className="text-xs text-muted-foreground">{f.date} • {f.type}</p>
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
};

export default FollowUps;
