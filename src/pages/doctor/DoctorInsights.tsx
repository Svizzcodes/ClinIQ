import React from 'react';
import GlassCard from '@/components/GlassCard';
import { Brain, TrendingUp, AlertTriangle, Users } from 'lucide-react';

const insights = [
  { icon: AlertTriangle, title: 'High-Risk Patients', desc: '2 patients have critical lab values requiring immediate attention.', color: 'text-destructive' },
  { icon: TrendingUp, title: 'Improvement Trend', desc: 'Rahul Sharma shows improving Vitamin D and hemoglobin levels across recent reports.', color: 'text-cliniq-success' },
  { icon: Users, title: 'Common Pattern', desc: 'Multiple patients presenting with vitamin deficiencies. Consider recommending preventive screening.', color: 'text-primary' },
];

const DoctorInsights = () => (
  <div className="max-w-4xl mx-auto space-y-6">
    <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
      <Brain className="h-8 w-8 text-primary" /> AI Insights
    </h1>
    <GlassCard className="border-l-4 border-l-primary">
      <p className="text-sm text-muted-foreground">AI-generated insights across your assigned patients. Updated based on latest reports and trends.</p>
    </GlassCard>
    <div className="space-y-4">
      {insights.map((item, i) => (
        <GlassCard key={i} hover>
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
              <item.icon className={`h-5 w-5 ${item.color}`} />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{item.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{item.desc}</p>
            </div>
          </div>
        </GlassCard>
      ))}
    </div>
  </div>
);

export default DoctorInsights;
