import React from 'react';
import { Bill, PatientLog, VoiceRecordSummary, Doctor, Hospital } from '@/types';
import { FileText, Printer, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { mockDoctors, mockHospitals } from '@/data/mockData';

interface VisitSummaryReportProps {
  bill?: Bill;
  log?: PatientLog;
  voiceSummary?: VoiceRecordSummary;
  patientName: string;
  doctorId: string;
  date: string;
  onClose?: () => void;
  viewerRole: 'doctor' | 'patient';
}

export const VisitSummaryReport: React.FC<VisitSummaryReportProps> = ({ 
  bill, log, voiceSummary, patientName, doctorId, date, onClose, viewerRole 
}) => {
  const doc = mockDoctors.find(d => d.id === doctorId);
  const hospital = mockHospitals.find(h => h.name === doc?.hospital);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-white rounded-xl shadow-2xl border max-w-3xl mx-auto overflow-hidden relative print:shadow-none print:border-none print:w-full">
      {/* Watermark */}
      <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none z-0">
        <div className="transform -rotate-45 text-9xl font-black text-slate-800 flex flex-col items-center leading-none">
          <span>ClinIQ</span>
          <span className="text-4xl mt-4">Verified Document</span>
        </div>
      </div>

      {/* Header */}
      <div className="bg-slate-900 text-white p-6 relative z-10 flex justify-between items-center print:bg-slate-100 print:text-black">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Visit Summary & Invoice</h1>
          <p className="text-slate-300 print:text-slate-600 text-sm mt-1">{hospital?.name || 'Medical Center'}</p>
          <p className="text-slate-400 print:text-slate-500 text-xs">{hospital?.address}, {hospital?.city} {hospital?.pincode}</p>
        </div>
        <div className="text-right">
          <p className="font-semibold text-lg">{doc?.name}</p>
          <p className="text-emerald-400 print:text-emerald-700 text-sm">{doc?.specialization}</p>
          <p className="text-slate-400 print:text-slate-500 text-xs">Date: {new Date(date).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="p-8 relative z-10 space-y-8">
        
        {/* Patient Info Bar */}
        <div className="flex border-b pb-4 gap-8">
          <div>
            <span className="text-xs text-slate-500 uppercase font-semibold">Patient Name</span>
            <p className="font-medium text-lg">{patientName}</p>
          </div>
          <div>
            <span className="text-xs text-slate-500 uppercase font-semibold">Status</span>
            <div className="flex items-center text-emerald-600 text-sm font-medium mt-1">
              <CheckCircle2 className="w-4 h-4 mr-1" /> Completed
            </div>
          </div>
          <div className="ml-auto text-right">
             <span className="text-xs text-slate-500 uppercase font-semibold">Reference ID</span>
             <p className="font-mono text-sm text-slate-700 mt-1">REF-{Math.random().toString(36).substring(2, 8).toUpperCase()}</p>
          </div>
        </div>

        {/* Doctor's Notes (If varying by role or showing logs) */}
        {(log || voiceSummary) && (
          <div className="space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2 border-b pb-2"><FileText className="w-5 h-5 text-primary" /> Session Report</h3>
            
            {log && (
              <div className="bg-slate-50 p-4 rounded-lg border">
                <p className="text-xs text-slate-500 uppercase font-semibold mb-2">Physician Notes</p>
                <p className="text-sm text-slate-800 leading-relaxed font-serif">{log.notes}</p>
                <p className="text-xs mt-3 flex items-center gap-2">
                  <span className="text-slate-500 font-semibold uppercase">Progress:</span>
                  <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                    log.progress === 'improving' ? 'bg-emerald-100 text-emerald-700' :
                    log.progress === 'stable' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'
                  }`}>{log.progress.toUpperCase()}</span>
                </p>
              </div>
            )}

            {voiceSummary && (
              <div className="bg-primary/5 p-4 rounded-lg border border-primary/20">
                <p className="text-xs text-primary uppercase font-semibold mb-2">AI Voice Generated Summary</p>
                <p className="text-sm text-slate-800 leading-relaxed">
                  {viewerRole === 'doctor' ? voiceSummary.medicalTermsSummary : voiceSummary.laymanTermsSummary}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Invoice / Bill Section */}
        {bill && (
          <div className="space-y-4 pt-4">
            <h3 className="text-lg font-bold flex items-center gap-2 border-b pb-2">Invoice Breakdown</h3>
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-100 text-slate-600 font-semibold">
                <tr>
                  <th className="px-4 py-2 rounded-l-lg">Description</th>
                  <th className="px-4 py-2 w-32">Type</th>
                  <th className="px-4 py-2 w-32 text-right rounded-r-lg">Amount</th>
                </tr>
              </thead>
              <tbody>
                {bill.items.map((item, i) => (
                  <tr key={i} className="border-b last:border-0 hover:bg-slate-50/50">
                    <td className="px-4 py-3 font-medium text-slate-800">{item.name}</td>
                    <td className="px-4 py-3 text-slate-500 capitalize">{item.type}</td>
                    <td className="px-4 py-3 text-right font-mono text-slate-700">₹{item.cost.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            <div className="flex justify-end pt-4">
              <div className="w-64 bg-slate-50 p-4 rounded-lg border space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-mono">₹{bill.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Taxes (0%)</span>
                  <span className="font-mono">₹0.00</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-2 mt-2">
                  <span>Total</span>
                  <span className="font-mono text-emerald-600">₹{bill.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
      
      <div className="bg-slate-50 p-4 border-t flex justify-end gap-3 print:hidden relative z-10">
        {onClose && <Button variant="outline" onClick={onClose}>Close</Button>}
        <Button onClick={handlePrint} className="bg-primary">
          <Printer className="w-4 h-4 mr-2" /> Print / Save PDF
        </Button>
      </div>

    </div>
  );
};
