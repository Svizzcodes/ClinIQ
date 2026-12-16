import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PatientLog } from '@/types';
import { Activity, MessageSquarePlus } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export const PatientProgressLog: React.FC<{ onAddLog: (log: Omit<PatientLog, 'id' | 'date'>) => void }> = ({ onAddLog }) => {
  const [notes, setNotes] = useState('');
  const [progress, setProgress] = useState<'improving' | 'stable' | 'deteriorating'>('stable');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) return;
    onAddLog({ patientId: '', doctorId: '', notes, progress });
    setNotes('');
    setProgress('stable');
  };

  return (
    <form onSubmit={handleSubmit} className="glass p-4 rounded-xl border border-border space-y-4">
      <div className="flex items-center gap-2 border-b border-border pb-2">
        <Activity className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-foreground">Add Patient Progress Log</h3>
      </div>
      
      <div className="flex gap-3">
        <Select value={progress} onValueChange={(val: any) => setProgress(val)}>
          <SelectTrigger className="w-[140px]">
             <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="improving" className="text-cliniq-success font-medium">Improving</SelectItem>
            <SelectItem value="stable" className="text-cliniq-info font-medium">Stable</SelectItem>
            <SelectItem value="deteriorating" className="text-destructive font-medium">Deteriorating</SelectItem>
          </SelectContent>
        </Select>

        <Input 
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Enter clinical notes and observations here..."
          className="flex-1 bg-background/80"
        />
        
        <Button type="submit" disabled={!notes.trim()}>
          <MessageSquarePlus className="w-4 h-4 mr-2" /> Log
        </Button>
      </div>
    </form>
  );
};
