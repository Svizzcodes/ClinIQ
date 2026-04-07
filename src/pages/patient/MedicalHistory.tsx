import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import { useLanguage } from '@/contexts/LanguageContext';
import GlassCard from '@/components/GlassCard';
import HealthTimeline from '@/components/HealthTimeline';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Clock } from 'lucide-react';

const MedicalHistory = () => {
  const { user } = useAuth();
  const { getPatientTimeline } = useApp();
  const { t } = useLanguage();
  const [filter, setFilter] = useState('all');

  if (!user) return null;
  const timeline = getPatientTimeline(user.id);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
          <Clock className="h-8 w-8 text-primary" />
          {t('patient.history')}
        </h1>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-40"><SelectValue placeholder="Filter" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="report">Reports</SelectItem>
            <SelectItem value="prescription">Prescriptions</SelectItem>
            <SelectItem value="diagnosis">Diagnoses</SelectItem>
            <SelectItem value="appointment">Appointments</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <GlassCard>
        <HealthTimeline events={timeline} filterType={filter} />
      </GlassCard>
    </div>
  );
};

export default MedicalHistory;
