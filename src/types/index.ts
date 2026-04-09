export type UserRole = 'patient' | 'doctor';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface Patient extends User {
  role: 'patient';
  age: number;
  bloodGroup: string;
  allergies: string[];
  phone: string;
}

export interface Doctor extends User {
  role: 'doctor';
  department: string;
  specialization: string;
  hospital: string;
  experience: number;
  rating: number;
  location: { lat: number; lng: number };
  availableSlots: string[];
  consultationFee: number;
  phone?: string;
  address?: string;
  pincode?: string;
}

export type ReportType = 'blood_test' | 'xray' | 'mri' | 'ct_scan' | 'urine_test' | 'ecg' | 'ultrasound';

export interface ReportResult {
  parameter: string;
  value: string;
  normalRange: string;
  status: 'normal' | 'abnormal' | 'critical';
}

export interface AISummary {
  patientView: {
    explanation: string;
    meaning: string;
    nextSteps: string[];
    precautions?: string[];
  };
  doctorView: {
    clinicalSummary: string;
    keyFindings: string[];
    abnormalValues: string[];
  };
}

export interface Report {
  id: string;
  patientId: string;
  type: ReportType;
  title: string;
  date: string;
  hospital: string;
  results: ReportResult[];
  aiSummary?: AISummary;
  isDuplicate?: boolean;
  duplicateDate?: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  time: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  reason: string;
  queueNumber?: number;
  waitTimeMinutes?: number;
}

export interface Prescription {
  id: string;
  patientId: string;
  doctorId: string;
  medication: string;
  dosage: string;
  frequency: string;
  startDate: string;
  endDate: string;
}

export interface FollowUp {
  id: string;
  patientId: string;
  type: 'medicine' | 'appointment' | 'recovery';
  message: string;
  date: string;
  completed: boolean;
}

export interface Diagnosis {
  id: string;
  patientId: string;
  condition: string;
  date: string;
  doctorId: string;
  notes: string;
}

export type TimelineEvent = {
  id: string;
  date: string;
  type: 'report' | 'prescription' | 'diagnosis' | 'appointment';
  title: string;
  description: string;
  hospital?: string;
  isDuplicate?: boolean;
  duplicateDate?: string;
};

export interface HealthGuidance {
  id: string;
  category: 'lifestyle' | 'diet' | 'vitamin' | 'preventive';
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
}

export interface Hospital {
  id: string;
  name: string;
  address: string;
  city: string;
  pincode: string;
  phone: string;
  location: { lat: number; lng: number }; // Replaced x,y for proper mapping
  type: 'hospital' | 'clinic';
}

export type Language = 
  | 'en' // English
  | 'hi' // Hindi
  | 'bn' // Bengali
  | 'te' // Telugu
  | 'mr' // Marathi
  | 'ta' // Tamil
  | 'ur' // Urdu
  | 'gu' // Gujarati
  | 'kn' // Kannada
  | 'or' // Odia
  | 'ml' // Malayalam
  | 'pa' // Punjabi
  | 'as' // Assamese
  | 'mai' // Maithili
  | 'sat' // Santali
  | 'ks' // Kashmiri
  | 'ne' // Nepali
  | 'sd' // Sindhi
  | 'kok' // Konkani
  | 'doi' // Dogri
  | 'mni' // Manipuri
  | 'bho' // Bhojpuri
  | 'sa'; // Sanskrit

export interface BillItem {
  id: string;
  name: string;
  type: 'medicine' | 'test' | 'consultation';
  cost: number;
}

export interface Bill {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  items: BillItem[];
  total: number;
  status: 'paid' | 'pending';
}

export interface PatientLog {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  notes: string;
  progress: 'improving' | 'stable' | 'deteriorating';
}

export interface VoiceRecordSummary {
  id: string;
  appointmentId: string;
  patientId: string;
  doctorId: string;
  date: string;
  medicalTermsSummary: string; // for doctor
  laymanTermsSummary: string; // for patient
  audioUrl?: string; // mocked URL
}
