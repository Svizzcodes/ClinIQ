import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import GlassCard from '@/components/GlassCard';
import { mockGuidance } from '@/data/mockData';
import { Badge } from '@/components/ui/badge';
import { Brain, Salad, Pill, Activity, Shield } from 'lucide-react';

const categoryIcons = {
  lifestyle: Activity,
  diet: Salad,
  vitamin: Pill,
  preventive: Shield,
};

const priorityColors = {
  high: 'bg-destructive/10 text-destructive border-destructive/30',
  medium: 'bg-cliniq-warning/10 text-cliniq-warning border-cliniq-warning/30',
  low: 'bg-cliniq-success/10 text-cliniq-success border-cliniq-success/30',
};

const AIGuidance = () => {
  const { t } = useLanguage();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
        <Brain className="h-8 w-8 text-primary" />
        {t('patient.guidance')}
      </h1>

      <GlassCard className="border-l-4 border-l-primary">
        <p className="text-sm text-muted-foreground">
          These AI-generated recommendations are based on your medical history, reports, and health patterns.
          Always consult your doctor before making changes.
        </p>
      </GlassCard>

      <div className="grid sm:grid-cols-2 gap-4">
        {mockGuidance.map(g => {
          const Icon = categoryIcons[g.category];
          return (
            <GlassCard key={g.id} hover>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-foreground">{g.title}</h3>
                    <Badge variant="outline" className={priorityColors[g.priority]}>{g.priority}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{g.description}</p>
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
};

export default AIGuidance;
