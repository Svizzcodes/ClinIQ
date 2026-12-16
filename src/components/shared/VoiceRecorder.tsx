import React, { useState, useRef } from 'react';
import { Mic, Square, Loader2, Sparkles, FileAudio } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { VoiceRecordSummary } from '@/types';

export const VoiceRecorder: React.FC<{
  onSummaryGenerated: (summary: Omit<VoiceRecordSummary, 'id' | 'date'>) => void
}> = ({ onSummaryGenerated }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const timerRef = useRef<number | null>(null);

  const handleToggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const startRecording = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      setIsRecording(true);
      setRecordingSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecordingSeconds(s => s + 1);
      }, 1000);
    } catch (err) {
      alert("Microphone access is required to use the AI Scribe feature. Please allow permissions in your browser.");
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
    
    // Simulate AI Processing Delay
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      // MOCK GENERATED AI RESULTS
      onSummaryGenerated({
        appointmentId: '',
        patientId: '',
        doctorId: '',
        medicalTermsSummary: 'Patient presented with 3-day history of persistent cephalgia and mild photophobia. Denies nausea, vomiting, or focal neurological deficits. Vital signs stable. Assessment: Probable tension-type headache. Plan: Prescribed oral NSAIDs 400mg PRN. Advised hydration and screen breaks.',
        laymanTermsSummary: "You have been having a steady headache and some sensitivity to light for the past 3 days. No other serious symptoms are present. It's likely a tension headache. You've been prescribed a common pain reliever to take as needed. Drink plenty of water and take regular screen breaks to rest your eyes.",
        audioUrl: 'mock_audio.mp3'
      });
      setRecordingSeconds(0);
    }, 3000);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="glass border border-border rounded-2xl p-6 text-foreground relative overflow-hidden">
      {/* Background visualizer aesthetic */}
      {isRecording && (
        <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none gap-1">
           {Array.from({length: 20}).map((_, i) => (
             <div 
               key={i} 
               className="w-2 bg-primary rounded-full animate-pulse" 
               style={{ 
                 height: `${Math.max(10, Math.random() * 100)}%`, 
                 animationDuration: `${0.2 + Math.random()}s` 
               }}
             />
           ))}
        </div>
      )}

      <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
            isRecording ? 'bg-destructive/20 text-destructive animate-pulse' : 'bg-primary/15 text-primary'
          }`}>
            <FileAudio className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold text-lg flex items-center gap-2 text-foreground">
              ClinIQ AI Scribe
              {isProcessing && <Loader2 className="w-4 h-4 text-primary animate-spin" />}
            </h3>
            <p className="text-muted-foreground text-sm">
              {isProcessing ? 'Generating Clinical & Patient Summaries...' : 
               isRecording ? `Recording... ${formatTime(recordingSeconds)}` : 
               'Record patient interaction for auto-summaries'}
            </p>
          </div>
        </div>

        <Button 
          onClick={handleToggleRecording} 
          disabled={isProcessing}
          size="lg"
          variant={isRecording ? 'destructive' : 'default'}
          className="font-semibold min-w-[150px] shadow-md"
        >
          {isRecording ? (
             <><Square className="w-4 h-4 mr-2 fill-current" /> Stop Recording</>
          ) : (
             <><Mic className="w-4 h-4 mr-2" /> Start Recording</>
          )}
        </Button>
      </div>
      
      {isProcessing && (
        <div className="mt-4 bg-muted/70 border border-border rounded-lg p-3 flex flex-wrap gap-4 text-xs font-mono text-primary animate-pulse">
           <span className="flex items-center"><Sparkles className="w-3 h-3 mr-1" /> Analyzing Speech...</span>
           <span className="flex items-center"><Sparkles className="w-3 h-3 mr-1" /> Generating Clinical Notes...</span>
           <span className="flex items-center"><Sparkles className="w-3 h-3 mr-1" /> Generating Layman Summary...</span>
        </div>
      )}
    </div>
  );
};
