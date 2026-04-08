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
    <form onSubmit={handleSubmit} className="glass p-4 rounded-xl border border-white/20 space-y-4">
      <div className="flex items-center gap-2 border-b border-white/20 pb-2">
        <Activity className="w-5 h-5 text-blue-600" />
        <h3 className="font-semibold text-slate-800">Add Patient Progress Log</h3>
      </div>
      
      <div className="flex gap-3">
        <Select value={progress} onValueChange={(val: any) => setProgress(val)}>
          <SelectTrigger className="w-[140px]">
             <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="improving" className="text-emerald-600 font-medium">Improving</SelectItem>
            <SelectItem value="stable" className="text-blue-600 font-medium">Stable</SelectItem>
            <SelectItem value="deteriorating" className="text-red-600 font-medium">Deteriorating</SelectItem>
          </SelectContent>
        </Select>

        <Input 
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Enter clinical notes and observations here..."
          className="flex-1"
        />
        
        <Button type="submit" disabled={!notes.trim()} className="bg-blue-600 hover:bg-blue-700">
          <MessageSquarePlus className="w-4 h-4 mr-2" /> Log
        </Button>
      </div>
    </form>
  );
};
