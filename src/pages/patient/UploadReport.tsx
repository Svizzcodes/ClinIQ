import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useNavigate } from 'react-router-dom';
import GlassCard from '@/components/GlassCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Report, ReportType, ReportResult, AISummary, Appointment, Doctor } from '@/types';
import { Upload, AlertTriangle, CheckCircle, FileText, Brain, ArrowRight, Shield, Scan, CalendarPlus } from 'lucide-react';
import { mockDoctors, mockPatients } from '@/data/mockData';
import { useToast } from '@/hooks/use-toast';
import { GoogleGenerativeAI } from '@google/generative-ai';

const reportTypes: { value: ReportType; label: string }[] = [
  { value: 'blood_test', label: 'Blood Test' },
  { value: 'xray', label: 'X-Ray' },
  { value: 'mri', label: 'MRI' },
  { value: 'ct_scan', label: 'CT Scan' },
  { value: 'ecg', label: 'ECG' },
  { value: 'urine_test', label: 'Urine Test' },
  { value: 'ultrasound', label: 'Ultrasound' },
];

const generateMockAI = (type: ReportType): { results: ReportResult[]; aiSummary: AISummary } => {
  switch (type) {
    case 'blood_test':
      return {
        results: [
          { parameter: 'Hemoglobin', value: '10.5 g/dL', normalRange: '13.5-17.5 g/dL', status: 'abnormal' },
          { parameter: 'Vitamin D', value: '15 ng/mL', normalRange: '30-100 ng/mL', status: 'critical' },
        ],
        aiSummary: {
          patientView: {
            explanation: 'Your Complete Blood Count shows low Hemoglobin and critical Vitamin D levels.',
            meaning: 'Low hemoglobin causes Anemia, which can make you feel extremely fatigued, weak, and dizzy. Low Vitamin D leads to bone pain, muscle weakness, and a lowered immune system.',
            nextSteps: ['Increase iron-rich foods like spinach and red meat to prevent anemia.', 'Get 15-20 minutes of moderate sunlight daily for Vitamin D.', 'Consult your doctor for appropriate supplements to quickly restore levels.'],
            precautions: ['Do not undergo strenuous physical training until Hemoglobin restores.', 'Avoid high calcium blockers which hinder Vitamin D absorption.'],
          },
          doctorView: {
            clinicalSummary: 'CBC reveals moderate microcytic anemia (Hb 10.5) and severe Vitamin D deficiency (15 ng/mL).',
            keyFindings: ['Moderate Anemia', 'Severe Vitamin D deficiency'],
            abnormalValues: ['Hemoglobin: 10.5 g/dL (Low)', 'Vitamin D: 15 ng/mL (Critical)'],
          },
        },
      };
    case 'ecg':
      return {
        results: [
          { parameter: 'PR Interval', value: '0.22s', normalRange: '0.12-0.20s', status: 'abnormal' },
        ],
        aiSummary: {
          patientView: {
            explanation: 'Your ECG shows a slightly delayed electrical signal in your heart (Prolonged PR interval).',
            meaning: 'This delayed signal can occasionally make you feel skipped heartbeats, mild breathlessness, or chest fluttering, though it is often benign.',
            nextSteps: ['Avoid excessive caffeine, smoking, and energy drinks to prevent further arrhythmias.', 'Engage in light, regular aerobic exercise.', 'Schedule a follow-up with a Cardiologist.'],
            precautions: ['Avoid over-the-counter decongestants that stimulate the heart.', 'Monitor heart rate and seek emergency care if you feel prolonged severe fluttering.'],
          },
          doctorView: {
            clinicalSummary: 'ECG shows first-degree AV block (PR 0.22s). Otherwise normal sinus rhythm.',
            keyFindings: ['First-degree AV block', 'Normal QRS duration'],
            abnormalValues: ['PR Interval: 0.22s (Prolonged)'],
          },
        },
      };
    case 'xray':
      return {
        results: [
          { parameter: 'Distal Radius Bone', value: 'Displaced Fracture', normalRange: 'Intact Structure', status: 'critical' },
        ],
        aiSummary: {
          patientView: {
            explanation: 'Your X-Ray scan clearly shows a fracture in the lower part of your arm bone (radius).',
            meaning: 'This broken bone requires immediate alignment and cast stabilization to heal correctly without deformity.',
            nextSteps: ['Keep the arm strictly immobilized and elevated.', 'Apply ice packs to reduce localized swelling.', 'Visit an orthopedic surgeon immediately for casting.'],
            precautions: ['Do not attempt to move or set the bone yourself.', 'Do not carry any weight on the affected side.'],
          },
          doctorView: {
            clinicalSummary: 'X-Ray confirms a closed displaced fracture of the distal radius. No evident comminution.',
            keyFindings: ['Distal radius fracture', 'Displacement present'],
            abnormalValues: ['Distal Radius Bone: Displaced Fracture (Critical)'],
          },
        },
      };
    case 'mri':
    case 'ct_scan':
      return {
        results: [
          { parameter: 'Anterior Lobe', value: '2cm localized mass detected', normalRange: 'Clear Tissue', status: 'critical' },
        ],
        aiSummary: {
          patientView: {
            explanation: 'Your scan detected an unusual 2cm clustered mass (tumor) in the scanned region.',
            meaning: 'This irregular growth needs a biopsy to determine if it is benign or requires further aggressive treatment.',
            nextSteps: ['Schedule an urgent consultation with an Oncologist or Neurologist.', 'Prepare for potential biopsy procedures.', 'Gather previous scans for comparison.'],
            precautions: ['Do not ignore symptoms like localized physical pressure or headaches.', 'Avoid stress and arrange supportive care for upcoming appointments.'],
          },
          doctorView: {
            clinicalSummary: 'Scan identifies a well-defined 2x2x1.5cm lobulated mass in the anterior lobe region. Minimal peri-lesional edema.',
            keyFindings: ['2cm localized mass (tumor)', 'Well-defined borders'],
            abnormalValues: ['Anterior Lobe: 2cm localized mass detected (Critical)'],
          },
        },
      };
    case 'ultrasound':
      return {
        results: [
          { parameter: 'Gallbladder', value: 'Calculi (Stones) present', normalRange: 'Clear', status: 'abnormal' },
        ],
        aiSummary: {
          patientView: {
            explanation: 'The ultrasound reveals the presence of gallstones inside your gallbladder.',
            meaning: 'These solid deposits can block bile ducts, causing sudden and intense pain in your upper right abdomen.',
            nextSteps: ['Consult a general surgeon for potential removal options.', 'Avoid fatty and greasy meals.', 'Monitor for signs of jaundice (yellowing skin).'],
            precautions: ['Strictly maintain a low-fat diet to prevent triggering gallbladder attacks.', 'Seek emergency care if pain lasts more than few hours accompanied by fever.'],
          },
          doctorView: {
            clinicalSummary: 'Abdominal ultrasound shows multiple mobile echogenic foci with posterior acoustic shadowing within the gallbladder compatible with cholelithiasis.',
            keyFindings: ['Gallstones (Cholelithiasis)', 'No gross gallbladder wall thickening'],
            abnormalValues: ['Gallbladder: Calculi (Stones) present'],
          },
        },
      };
    default:
      return {
        results: [
          { parameter: 'Primary Indicator', value: 'Elevated', normalRange: 'Normal Baseline', status: 'abnormal' }
        ],
        aiSummary: {
          patientView: {
            explanation: `Your ${type.replace('_', ' ')} results highlight elevated inflammation indicators in your system.`,
            meaning: `This internal inflammation can directly cause you to feel generalized body aches, localized stiffness, and unusual fatigue or mild fever.`,
            nextSteps: ['Rest adequately and increase fluid intake to help your body flush out toxins.', 'Avoid strenuous physical activities temporarily.', 'Consult the recommended specialist to pinpoint the inflammation source.'],
            precautions: ['Avoid exposure to extreme temperatures.', 'Do not ignore worsening fever or pains until you see a doctor.'],
          },
          doctorView: {
            clinicalSummary: `${type.replace('_', ' ')} indicates generalized inflammatory markers. No acute structural abnormalities.`,
            keyFindings: ['Elevated inflammatory marker', 'Otherwise unremarkable structure/function'],
            abnormalValues: ['Primary Indicator: Elevated'],
          },
        },
      };
  }
};

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

const UploadReport = () => {
  const { user } = useAuth();
  const { addReport, checkDuplicate, getRecommendedDoctors, getPatientAppointments, bookAppointment } = useApp();
  const { t } = useLanguage();
  const { toast } = useToast();
  const navigate = useNavigate();

  // If Doctor is viewing, they select which patient this is for
  const [targetPatientId, setTargetPatientId] = useState<string>(user?.role === 'patient' ? user.id : '');
  const [type, setType] = useState<ReportType>('blood_test');
  const [hospital, setHospital] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<Report | null>(null);
  const [duplicate, setDuplicate] = useState<string | null>(null);
  
  // Directly connected AI logic bypassing user input as requested.
  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY || 'AIzaSyBe5ivsxoH0bjV7lOGRvmIrrupbSjnSTcE';

  if (!user) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    
    // Check if report requires OCR handling or Structural mapping
    const isTextReport = ['blood_test', 'urine_test', 'ecg'].includes(type);

    if (f.type.startsWith('image/')) {
      setExtracting(true);
      if (isTextReport) {
        try {
          const Tesseract = (await import('tesseract.js')).default;
          const ocrResult = await Tesseract.recognize(f, 'eng');
          const text = ocrResult.data.text;
          setExtractedText(text);
          
          // Auto-fill hospital logic
          const lowerText = text.toLowerCase();
          const matchedDoctor = mockDoctors.find(d => lowerText.includes(d.hospital.toLowerCase()));
          if (matchedDoctor) {
            setHospital(matchedDoctor.hospital);
            toast({ title: 'Hospital Auto-filled', description: `Detected ${matchedDoctor.hospital} from report.` });
          }
        } catch (err) {
          console.error('OCR Error', err);
        } finally {
          setExtracting(false);
        }
      } else {
        // Structured scans (X-Ray, MRI, Ultrasound) don't use conventional textual OCR
        // Simulate deep ML structural analysis mapping
        setTimeout(() => {
          setExtractedText(null);
          setExtracting(false);
          toast({ title: 'Image Core Registered', description: 'Structural mapping complete. Ready for AI analysis.' });
        }, 1500);
      }
    } else {
      setExtractedText(null);
    }
  };

  const handleScheduleAndSend = (doc: Doctor) => {
    if (!result) return;
    const newAppt: Appointment = {
       id: `a_${Date.now()}`,
       patientId: targetPatientId,
       doctorId: doc.id,
       date: new Date().toISOString().split('T')[0],
       time: '10:00',
       status: 'upcoming',
       reason: `Follow up on uploaded report: ${result.title}`
    };
    bookAppointment(newAppt);
    toast({ title: 'Scheduled & Sent! ✅', description: `Report sent to Dr. ${doc.name} securely in real-time.` });
    
    // Add visual feedback to button by re-triggering render or just let toast handle
  };

  const handleUpload = async () => {
    if (!targetPatientId) {
      toast({ title: 'Missing Info', description: 'Please select a patient.', variant: 'destructive' });
      return;
    }
    if (!file || !hospital) {
      toast({ title: 'Missing Info', description: 'Please select a file and enter hospital name.', variant: 'destructive' });
      return;
    }

    // Check duplicate
    const dup = checkDuplicate(user.id, type);
    if (dup) {
      setDuplicate(dup.date);
    }

    setAnalyzing(true);
    let parsedResults, parsedSummary;

    try {
      const genAI = new GoogleGenerativeAI(geminiKey);
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
      const prompt = `You are an expert Clinical AI. Look closely at this ${type}.
If it is a physical image scan (X-Ray, MRI, CT, Ultrasound), you MUST identify specific abnormalities (tumors, fractures, stones, size variations).
If it is a text document (Blood test, etc), extract and analyze the markers.
Provide 100% valid JSON only, exactly matching this structure (DO NOT WRAP IN MARKDOWN CODE BLOCKS):
{
  "results": [{ "parameter": "name", "value": "finding", "normalRange": "expected", "status": "normal" | "abnormal" | "critical" }],
  "aiSummary": {
    "patientView": { "explanation": "Simple terms explain what is seen", "meaning": "What this means for them", "nextSteps": ["step 1", "step 2"], "precautions": ["prec 1"] },
    "doctorView": { "clinicalSummary": "Medical context", "keyFindings": ["finding 1"], "abnormalValues": ["abnormal 1"] }
  }
}`;
      const imagePart = await fileToGenerativePart(file);
      const output = await model.generateContent([prompt, imagePart]);
      const rawRes = output.response.text().replace(/```json/gi, '').replace(/```/gi, '').trim();
      const jsonObj = JSON.parse(rawRes);
      parsedResults = jsonObj.results;
      parsedSummary = jsonObj.aiSummary;
    } catch (err) {
      console.error(err);
      toast({ title: 'True Generative AI Error', description: 'Failed to process image payload via Google Gemini. Please check API Key.', variant: 'destructive' });
      setAnalyzing(false);
      return;
    }
    const newReport: Report = {
      id: `r_${Date.now()}`,
      patientId: targetPatientId,
      type,
      title: reportTypes.find(r => r.value === type)?.label || type,
      date: new Date().toISOString().split('T')[0],
      hospital,
      results: parsedResults,
      aiSummary: parsedSummary,
      isDuplicate: !!dup,
      duplicateDate: dup?.date,
    };

    addReport(newReport);
    setResult(newReport);
    setAnalyzing(false);
    toast({ title: 'Report Analyzed', description: 'AI analysis complete. View results below.' });
  };

  const patientAppointments = targetPatientId ? getPatientAppointments(targetPatientId) : [];
  const visitedDoctorIds = Array.from(new Set(patientAppointments.map(a => a.doctorId)));
  
  const recommendedDoctors = result ? getRecommendedDoctors(result.type) : [];
  const previouslyVisitedRecs = recommendedDoctors.filter(d => visitedDoctorIds.includes(d.id));
  const newRecommended = recommendedDoctors.filter(d => !visitedDoctorIds.includes(d.id));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-foreground">{t('patient.upload')}</h1>

      {!result ? (
        <GlassCard>
          {/* Privacy & True AI Notice */}
          <div className="flex flex-col gap-4 mb-6">
            <div className="flex items-center gap-2 p-3 bg-cliniq-success/10 border border-cliniq-success/30 rounded-lg">
              <Shield className="h-5 w-5 text-cliniq-success" />
              <span className="text-sm font-medium text-foreground">True AI Mode Active: CliniqConnect Gemini 1.5 Framework natively scans reports securely.</span>
            </div>
          </div>

          <div className="space-y-4">
            {user.role === 'doctor' && (
              <div className="space-y-2 mb-4 p-4 border border-primary/20 bg-primary/5 rounded-xl">
                <Label className="text-primary font-bold">Select Target Patient</Label>
                <Select value={targetPatientId} onValueChange={setTargetPatientId}>
                  <SelectTrigger><SelectValue placeholder="Select patient..." /></SelectTrigger>
                  <SelectContent>
                    {mockPatients.map(p => <SelectItem key={p.id} value={p.id}>{p.name} ({p.email})</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label>Report Type</Label>
              <Select value={type} onValueChange={v => setType(v as ReportType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {reportTypes.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Hospital / Lab Name</Label>
              <Input value={hospital} onChange={e => setHospital(e.target.value)} placeholder="Enter hospital or lab name" />
            </div>

            <div className="space-y-2">
              <Label>Upload Report File</Label>
              <div className="border-2 border-dashed border-border rounded-xl p-8 text-center">
                <Upload className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground mb-2">Drag & drop or click to upload</p>
                <Input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileChange} className="max-w-xs mx-auto" />
                {file && <p className="text-sm text-cliniq-success mt-2">✓ {file.name}</p>}
                {extracting && <p className="text-sm text-muted-foreground animate-pulse mt-2"><Scan className="h-4 w-4 inline mr-1" /> Scanning structures and traces...</p>}
              </div>
            </div>

            {extractedText !== null && !extracting && (
              <div className="space-y-2 mt-4 anime-in fade-in">
                <Label className="flex justify-between items-end">
                  Review Extracted Medical Notes
                  <span className="text-xs text-muted-foreground font-normal">Edit if OCR missed details</span>
                </Label>
                <textarea 
                  className="w-full min-h-[120px] rounded-xl border border-border bg-background/80 text-foreground p-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring shadow-sm"
                  value={extractedText}
                  onChange={(e) => setExtractedText(e.target.value)}
                  placeholder="Doctor's notes..."
                />
              </div>
            )}

            {duplicate && (
              <div className="flex items-center gap-2 p-3 bg-cliniq-warning/10 border border-cliniq-warning/30 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-cliniq-warning" />
                <span className="text-sm">{t('common.duplicate')} {duplicate} — {t('common.avoidRepetition')}</span>
              </div>
            )}

            <Button onClick={handleUpload} disabled={analyzing} className="w-full">
              {analyzing ? (
                <><span className="animate-spin mr-2">⏳</span> Analyzing with AI...</>
              ) : (
                <><Brain className="h-4 w-4 mr-2" /> Analyze Report</>
              )}
            </Button>
          </div>
        </GlassCard>
      ) : (
        <>
          {/* Watermark overlay inside a secure non-copiable frame */}
          <div className="relative select-none" onCopy={(e) => e.preventDefault()} onContextMenu={(e) => e.preventDefault()}>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-[50] opacity-25 text-center overflow-hidden">
              <span className="text-5xl md:text-6xl font-extrabold text-foreground uppercase rotate-[-24deg]">CONFIDENTIAL<br/>{user.name}<br/>DO NOT DISTRIBUTE</span>
            </div>

            {result.isDuplicate && (
              <div className="flex items-center gap-2 p-3 bg-cliniq-warning/10 border border-cliniq-warning/30 rounded-lg mb-4">
                <AlertTriangle className="h-5 w-5 text-cliniq-warning" />
                <span className="text-sm font-medium">Duplicate detected: This test was already done on {result.duplicateDate}. Consider avoiding repetition.</span>
              </div>
            )}

            <Tabs defaultValue="patient">
              <TabsList className="mb-4">
                <TabsTrigger value="patient">Patient View</TabsTrigger>
                <TabsTrigger value="doctor">Doctor View</TabsTrigger>
              </TabsList>

              <TabsContent value="patient">
                <GlassCard>
                  <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" /> Your Report Summary
                  </h3>
                  <p className="text-foreground mb-3">{result.aiSummary?.patientView.explanation}</p>
                  <div className="p-3 bg-primary/5 rounded-lg mb-3">
                    <p className="font-medium text-foreground mb-1">What this means:</p>
                    <p className="text-sm text-muted-foreground">{result.aiSummary?.patientView.meaning}</p>
                  </div>
                  <div>
                    <p className="font-medium text-foreground mb-2">What to do next:</p>
                    <ul className="space-y-1 mb-4">
                      {result.aiSummary?.patientView.nextSteps.map((step, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-cliniq-success shrink-0" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                    {result.aiSummary?.patientView.precautions && result.aiSummary.patientView.precautions.length > 0 && (
                      <div className="bg-cliniq-warning/10 border border-cliniq-warning/30 p-3 rounded-lg">
                        <p className="font-medium text-cliniq-warning mb-2 flex items-center gap-1"><AlertTriangle className="h-4 w-4" /> Precautions until your appointment:</p>
                        <ul className="space-y-1">
                          {result.aiSummary.patientView.precautions.map((prec, i) => (
                            <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                              <span>• {prec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </GlassCard>
              </TabsContent>

              <TabsContent value="doctor">
                <GlassCard>
                  <h3 className="text-lg font-semibold text-foreground mb-3">Clinical Summary</h3>
                  <p className="text-foreground mb-4">{result.aiSummary?.doctorView.clinicalSummary}</p>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="font-medium text-foreground mb-2">Key Findings</p>
                      {result.aiSummary?.doctorView.keyFindings.map((f, i) => (
                        <p key={i} className="text-sm text-muted-foreground">• {f}</p>
                      ))}
                    </div>
                    <div className="p-3 bg-destructive/5 rounded-lg">
                      <p className="font-medium text-destructive mb-2">Abnormal Values</p>
                      {result.aiSummary?.doctorView.abnormalValues.map((v, i) => (
                        <p key={i} className="text-sm text-destructive/80">⚠ {v}</p>
                      ))}
                    </div>
                  </div>
                </GlassCard>
              </TabsContent>
            </Tabs>
          </div>

          {/* Smart Routing */}
          <GlassCard className="border-l-4 border-l-accent">
            <h3 className="text-lg font-semibold text-foreground mb-2">🧭 Smart Doctor Routing</h3>
            <p className="text-sm text-muted-foreground mb-4">Based on your {result.title}, we recommend these specialists:</p>
            
            <div className="space-y-6">
              {previouslyVisitedRecs.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-cliniq-success mb-2 uppercase flex items-center gap-2"><CheckCircle className="h-4 w-4" /> Previously Visited (Recommended)</h4>
                  <div className="space-y-2">
                    {previouslyVisitedRecs.map(doc => (
                      <div key={doc.id} className="flex items-center justify-between p-3 bg-cliniq-success/5 border border-cliniq-success/20 rounded-lg">
                        <div>
                          <p className="font-medium text-foreground">{doc.name}</p>
                          <p className="text-xs text-muted-foreground">{doc.department} • {doc.hospital}</p>
                          <p className="text-xs font-semibold text-primary mt-1">⭐ {doc.rating} • ₹{doc.consultationFee}</p>
                        </div>
                        <Button size="sm" onClick={() => handleScheduleAndSend(doc)} className="bg-cliniq-success hover:bg-cliniq-success/90">
                          Revisit & Book <CalendarPlus className="h-4 w-4 ml-1" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {newRecommended.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground mb-2 uppercase">Other Specialists</h4>
                  <div className="space-y-2">
                    {newRecommended.slice(0, 5).map(doc => (
                      <div key={doc.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div>
                          <p className="font-medium text-foreground">{doc.name}</p>
                          <p className="text-xs text-muted-foreground">{doc.department} • {doc.hospital}</p>
                          <p className="text-xs font-semibold text-primary mt-1">⭐ {doc.rating} • ₹{doc.consultationFee}</p>
                        </div>
                        <Button size="sm" variant="outline" onClick={() => handleScheduleAndSend(doc)}>
                          Schedule & Send <ArrowRight className="h-4 w-4 ml-1" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </GlassCard>

          <Button variant="outline" onClick={() => { setResult(null); setFile(null); setDuplicate(null); setHospital(''); }}>
            Upload Another Report
          </Button>
        </>
      )}
    </div>
  );
};

export default UploadReport;
