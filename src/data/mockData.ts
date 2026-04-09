import { Patient, Doctor, Report, Appointment, Prescription, FollowUp, Diagnosis, HealthGuidance, Hospital } from '@/types';

export const mockPatients: Patient[] = [
  {
    id: 'p1', name: 'Rahul Sharma', email: 'patient@demo.com', role: 'patient',
    age: 32, bloodGroup: 'B+', allergies: ['Penicillin'], phone: '+91 98765 43210',
    avatar: '',
  },
  {
    id: 'p2', name: 'Priya Patel', email: 'priya@demo.com', role: 'patient',
    age: 28, bloodGroup: 'O+', allergies: [], phone: '+91 87654 32109',
  },
  {
    id: 'p3', name: 'Amit Kumar', email: 'amit@demo.com', role: 'patient',
    age: 45, bloodGroup: 'A-', allergies: ['Sulfa', 'Aspirin'], phone: '+91 76543 21098',
  },
];

export const mockDoctors: Doctor[] = [
  {
    id: 'd1', name: 'Dr. Sarah Chen', email: 'doctor@demo.com', role: 'doctor',
    department: 'Cardiology', specialization: 'Interventional Cardiology',
    hospital: 'City General Hospital', experience: 15, rating: 4.8,
    location: { lat: 28.6139, lng: 77.2090 }, availableSlots: ['09:00', '10:00', '11:00', '14:00', '15:00'],
    consultationFee: 1500,
  },
  {
    id: 'd2', name: 'Dr. James Wilson', email: 'james@demo.com', role: 'doctor',
    department: 'General Medicine', specialization: 'Internal Medicine',
    hospital: 'Metro Health Clinic', experience: 10, rating: 4.5,
    location: { lat: 28.5355, lng: 77.3910 }, availableSlots: ['09:30', '10:30', '11:30', '14:30'],
    consultationFee: 1000,
  },
  {
    id: 'd3', name: 'Dr. Anita Desai', email: 'anita@demo.com', role: 'doctor',
    department: 'Orthopedics', specialization: 'Joint Replacement',
    hospital: 'National Medical Center', experience: 20, rating: 4.9,
    location: { lat: 28.7041, lng: 77.1025 }, availableSlots: ['08:00', '09:00', '13:00', '14:00'],
    consultationFee: 2000,
  },
  {
    id: 'd4', name: 'Dr. Michael Brown', email: 'michael@demo.com', role: 'doctor',
    department: 'Neurology', specialization: 'Neurophysiology',
    hospital: 'City General Hospital', experience: 12, rating: 4.6,
    location: { lat: 28.6139, lng: 77.2090 }, availableSlots: ['10:00', '11:00', '15:00', '16:00'],
    consultationFee: 1200,
  },
  {
    id: 'd5', name: 'Dr. Fatima Khan', email: 'fatima@demo.com', role: 'doctor',
    department: 'Dermatology', specialization: 'Clinical Dermatology',
    hospital: 'Metro Health Clinic', experience: 8, rating: 4.7,
    location: { lat: 28.5355, lng: 77.3910 }, availableSlots: ['09:00', '10:00', '14:00', '15:00', '16:00'],
    consultationFee: 800,
  },
  {
    id: 'd6', name: 'Dr. Rohan Gupta', email: 'rohan@demo.com', role: 'doctor',
    department: 'Orthopedics', specialization: 'Sports Medicine',
    hospital: 'City General Hospital', experience: 14, rating: 4.8,
    location: { lat: 28.6139, lng: 77.2090 }, availableSlots: ['10:00', '12:00', '16:00'],
    consultationFee: 1400,
  },
  {
    id: 'd7', name: 'Dr. Priya Sharma', email: 'priyas@demo.com', role: 'doctor',
    department: 'General Medicine', specialization: 'Family Medicine',
    hospital: 'Apollo Clinic', experience: 6, rating: 4.4,
    location: { lat: 28.59, lng: 77.22 }, availableSlots: ['09:00', '11:00', '13:00'],
    consultationFee: 600,
  },
  {
    id: 'd8', name: 'Dr. Vikram Singh', email: 'vikram@demo.com', role: 'doctor',
    department: 'Cardiology', specialization: 'Echocardiography',
    hospital: 'National Medical Center', experience: 21, rating: 4.9,
    location: { lat: 28.7041, lng: 77.1025 }, availableSlots: ['08:00', '10:00', '14:30'],
    consultationFee: 2500,
  },
  {
    id: 'd9', name: 'Dr. Ayesha Ali', email: 'ayesha@demo.com', role: 'doctor',
    department: 'Neurology', specialization: 'Neuro-Psychiatry',
    hospital: 'Metro Health Clinic', experience: 9, rating: 4.5,
    location: { lat: 28.5355, lng: 77.3910 }, availableSlots: ['14:00', '15:00', '16:00'],
    consultationFee: 900,
  },
  {
    id: 'd10', name: 'Dr. Arjun Mehta', email: 'arjun@demo.com', role: 'doctor',
    department: 'General Medicine', specialization: 'Endocrinology',
    hospital: 'City General Hospital', experience: 18, rating: 4.8,
    location: { lat: 28.6139, lng: 77.2090 }, availableSlots: ['09:30', '11:30', '15:30'],
    consultationFee: 1800,
  },
];

export const mockReports: Report[] = [
  {
    id: 'r1', patientId: 'p1', type: 'blood_test', title: 'Complete Blood Count',
    date: '2024-01-15', hospital: 'City General Hospital',
    results: [
      { parameter: 'Hemoglobin', value: '12.5 g/dL', normalRange: '13.5-17.5 g/dL', status: 'abnormal' },
      { parameter: 'WBC', value: '7,500 /μL', normalRange: '4,500-11,000 /μL', status: 'normal' },
      { parameter: 'Platelets', value: '250,000 /μL', normalRange: '150,000-400,000 /μL', status: 'normal' },
      { parameter: 'Vitamin D', value: '15 ng/mL', normalRange: '30-100 ng/mL', status: 'critical' },
      { parameter: 'Vitamin C', value: '0.3 mg/dL', normalRange: '0.6-2.0 mg/dL', status: 'abnormal' },
    ],
    aiSummary: {
      patientView: {
        explanation: 'Your blood test shows some areas that need attention. Your hemoglobin is slightly low, and your Vitamin D and Vitamin C levels are below normal.',
        meaning: 'Low hemoglobin can cause tiredness. Low Vitamin D affects bone health and immunity. Low Vitamin C impacts healing.',
        nextSteps: ['Start Vitamin D supplements (consult doctor for dosage)', 'Increase citrus fruit intake for Vitamin C', 'Follow up blood test in 3 months', 'Consider iron-rich foods for hemoglobin'],
      },
      doctorView: {
        clinicalSummary: 'CBC reveals mild anemia (Hb 12.5) with significant Vitamin D deficiency and sub-optimal Vitamin C.',
        keyFindings: ['Mild microcytic anemia', 'Severe Vitamin D deficiency (15 ng/mL)', 'Low Vitamin C (0.3 mg/dL)'],
        abnormalValues: ['Hemoglobin: 12.5 g/dL (Low)', 'Vitamin D: 15 ng/mL (Critical)', 'Vitamin C: 0.3 mg/dL (Low)'],
      },
    },
  },
  {
    id: 'r2', patientId: 'p1', type: 'blood_test', title: 'Complete Blood Count',
    date: '2024-03-20', hospital: 'Metro Health Clinic',
    isDuplicate: true, duplicateDate: '2024-01-15',
    results: [
      { parameter: 'Hemoglobin', value: '13.2 g/dL', normalRange: '13.5-17.5 g/dL', status: 'abnormal' },
      { parameter: 'WBC', value: '8,000 /μL', normalRange: '4,500-11,000 /μL', status: 'normal' },
      { parameter: 'Vitamin D', value: '22 ng/mL', normalRange: '30-100 ng/mL', status: 'abnormal' },
    ],
    aiSummary: {
      patientView: {
        explanation: 'Your values are improving since January. Hemoglobin is closer to normal and Vitamin D has increased but still needs work.',
        meaning: 'You are on the right track. Continue your supplements and dietary changes.',
        nextSteps: ['Continue Vitamin D supplements', 'Next follow-up in 3 months', 'Maintain current diet improvements'],
      },
      doctorView: {
        clinicalSummary: 'Follow-up CBC shows improvement. Hb trending up (12.5→13.2). Vitamin D improving (15→22) but still deficient.',
        keyFindings: ['Hemoglobin improving', 'Vitamin D improving but still deficient'],
        abnormalValues: ['Hemoglobin: 13.2 g/dL (borderline)', 'Vitamin D: 22 ng/mL (insufficient)'],
      },
    },
  },
  {
    id: 'r3', patientId: 'p2', type: 'xray', title: 'Chest X-Ray',
    date: '2024-02-10', hospital: 'National Medical Center',
    results: [
      { parameter: 'Lung Fields', value: 'Clear', normalRange: 'Clear', status: 'normal' },
      { parameter: 'Heart Size', value: 'Normal', normalRange: 'Normal', status: 'normal' },
    ],
    aiSummary: {
      patientView: {
        explanation: 'Your chest X-ray looks completely normal. No issues found with your lungs or heart.',
        meaning: 'This is good news — your chest is healthy.',
        nextSteps: ['No follow-up needed for this test', 'Continue regular health checkups'],
      },
      doctorView: {
        clinicalSummary: 'PA chest radiograph unremarkable. No acute cardiopulmonary process.',
        keyFindings: ['Clear lung fields bilaterally', 'Normal cardiac silhouette'],
        abnormalValues: [],
      },
    },
  },
  {
    id: 'r4', patientId: 'p3', type: 'ecg', title: 'ECG / EKG',
    date: '2023-12-05', hospital: 'City General Hospital',
    results: [
      { parameter: 'Heart Rate', value: '92 bpm', normalRange: '60-100 bpm', status: 'normal' },
      { parameter: 'PR Interval', value: '0.22s', normalRange: '0.12-0.20s', status: 'abnormal' },
      { parameter: 'QRS Duration', value: '0.10s', normalRange: '0.06-0.10s', status: 'normal' },
    ],
    aiSummary: {
      patientView: {
        explanation: 'Your ECG shows your heart rate is normal, but there is a slight delay in the electrical signal. This needs monitoring.',
        meaning: 'A prolonged PR interval may indicate a minor conduction issue. It is usually not dangerous but should be monitored.',
        nextSteps: ['Schedule a cardiology consultation', 'Avoid excessive caffeine', 'Follow up ECG in 6 months'],
      },
      doctorView: {
        clinicalSummary: 'ECG shows first-degree AV block (PR 0.22s). Sinus rhythm, normal axis.',
        keyFindings: ['First-degree AV block', 'Normal sinus rhythm', 'Normal QRS duration'],
        abnormalValues: ['PR Interval: 0.22s (prolonged)'],
      },
    },
  },
  {
    id: 'r5', patientId: 'p3', type: 'blood_test', title: 'Lipid Panel',
    date: '2024-01-20', hospital: 'Metro Health Clinic',
    results: [
      { parameter: 'Total Cholesterol', value: '245 mg/dL', normalRange: '<200 mg/dL', status: 'abnormal' },
      { parameter: 'LDL', value: '165 mg/dL', normalRange: '<100 mg/dL', status: 'critical' },
      { parameter: 'HDL', value: '38 mg/dL', normalRange: '>40 mg/dL', status: 'abnormal' },
      { parameter: 'Triglycerides', value: '210 mg/dL', normalRange: '<150 mg/dL', status: 'abnormal' },
    ],
    aiSummary: {
      patientView: {
        explanation: 'Your cholesterol levels are higher than recommended. High LDL ("bad" cholesterol) increases heart disease risk.',
        meaning: 'You need lifestyle changes and possibly medication to reduce cardiovascular risk.',
        nextSteps: ['Reduce saturated fat intake', 'Exercise 30 minutes daily', 'Consult cardiologist for medication', 'Recheck lipids in 3 months'],
      },
      doctorView: {
        clinicalSummary: 'Dyslipidemia with elevated LDL (165), low HDL (38), elevated triglycerides (210). High cardiovascular risk profile.',
        keyFindings: ['Significant dyslipidemia', 'High cardiovascular risk', 'Low protective HDL'],
        abnormalValues: ['Total Cholesterol: 245 mg/dL', 'LDL: 165 mg/dL', 'HDL: 38 mg/dL', 'Triglycerides: 210 mg/dL'],
      },
    },
  },
];

export const mockAppointments: Appointment[] = [
  { id: 'a1', patientId: 'p1', doctorId: 'd1', date: '2024-04-15', time: '10:00', status: 'upcoming', reason: 'Follow-up on blood test results' },
  { id: 'a2', patientId: 'p1', doctorId: 'd2', date: '2024-02-20', time: '14:30', status: 'completed', reason: 'General checkup' },
  { id: 'a3', patientId: 'p3', doctorId: 'd1', date: '2024-04-18', time: '09:00', status: 'upcoming', reason: 'Cardiology consultation for ECG findings' },
  { id: 'a4', patientId: 'p2', doctorId: 'd3', date: '2024-03-10', time: '13:00', status: 'completed', reason: 'Knee pain consultation' },
  { id: 'a5', patientId: 'p3', doctorId: 'd2', date: '2024-01-25', time: '10:30', status: 'completed', reason: 'Lipid panel review' },
];

export const mockPrescriptions: Prescription[] = [
  { id: 'rx1', patientId: 'p1', doctorId: 'd2', medication: 'Vitamin D3', dosage: '60000 IU', frequency: 'Once weekly', startDate: '2024-02-20', endDate: '2024-05-20' },
  { id: 'rx2', patientId: 'p1', doctorId: 'd2', medication: 'Vitamin C', dosage: '500mg', frequency: 'Daily', startDate: '2024-02-20', endDate: '2024-05-20' },
  { id: 'rx3', patientId: 'p3', doctorId: 'd1', medication: 'Atorvastatin', dosage: '20mg', frequency: 'Daily at bedtime', startDate: '2024-01-25', endDate: '2024-07-25' },
  { id: 'rx4', patientId: 'p3', doctorId: 'd2', medication: 'Omega-3 Fish Oil', dosage: '1000mg', frequency: 'Twice daily', startDate: '2024-01-25', endDate: '2024-07-25' },
];

export const mockDiagnoses: Diagnosis[] = [
  { id: 'dx1', patientId: 'p1', condition: 'Vitamin D Deficiency', date: '2024-01-15', doctorId: 'd2', notes: 'Severe deficiency. Supplement recommended.' },
  { id: 'dx2', patientId: 'p1', condition: 'Mild Anemia', date: '2024-01-15', doctorId: 'd2', notes: 'Iron-rich diet advised. Monitor hemoglobin.' },
  { id: 'dx3', patientId: 'p3', condition: 'Dyslipidemia', date: '2024-01-20', doctorId: 'd2', notes: 'High cardiovascular risk. Statin therapy initiated.' },
  { id: 'dx4', patientId: 'p3', condition: 'First-degree AV Block', date: '2023-12-05', doctorId: 'd1', notes: 'Benign. Monitor annually.' },
];

export const mockFollowUps: FollowUp[] = [
  { id: 'f1', patientId: 'p1', type: 'medicine', message: 'Take Vitamin D3 60000 IU (weekly dose)', date: '2024-04-07', completed: false },
  { id: 'f2', patientId: 'p1', type: 'medicine', message: 'Take Vitamin C 500mg daily', date: '2024-04-07', completed: true },
  { id: 'f3', patientId: 'p1', type: 'appointment', message: 'Cardiology follow-up with Dr. Sarah Chen', date: '2024-04-15', completed: false },
  { id: 'f4', patientId: 'p1', type: 'recovery', message: 'Blood test recheck — monitor hemoglobin & Vitamin D', date: '2024-04-20', completed: false },
  { id: 'f5', patientId: 'p3', type: 'medicine', message: 'Take Atorvastatin 20mg at bedtime', date: '2024-04-07', completed: false },
  { id: 'f6', patientId: 'p3', type: 'appointment', message: 'Cardiology consultation with Dr. Sarah Chen', date: '2024-04-18', completed: false },
  { id: 'f7', patientId: 'p3', type: 'recovery', message: 'Lipid panel recheck in 3 months', date: '2024-04-20', completed: false },
];

export const mockGuidance: HealthGuidance[] = [
  { id: 'g1', category: 'vitamin', title: 'Vitamin D Levels Critical', description: 'Your Vitamin D is at 15 ng/mL (should be 30+). Spend 15-20 min in sunlight daily. Take prescribed supplements.', priority: 'high' },
  { id: 'g2', category: 'vitamin', title: 'Vitamin C Below Normal', description: 'Increase citrus fruits, bell peppers, and broccoli in your diet. Consider 500mg daily supplement.', priority: 'medium' },
  { id: 'g3', category: 'diet', title: 'Iron-Rich Foods for Anemia', description: 'Include spinach, lentils, red meat, and fortified cereals. Pair with Vitamin C foods for better absorption.', priority: 'medium' },
  { id: 'g4', category: 'lifestyle', title: 'Regular Exercise Recommended', description: 'Aim for 30 minutes of moderate exercise 5 days a week. Walking, cycling, or swimming are great options.', priority: 'medium' },
  { id: 'g5', category: 'preventive', title: 'Monitor Blood Pressure', description: 'Given your family history and mild anemia, regular BP monitoring is advised. Check weekly.', priority: 'low' },
  { id: 'g6', category: 'preventive', title: 'Annual Health Checkup Due', description: 'Schedule your comprehensive annual checkup. Include eye exam and dental checkup.', priority: 'low' },
];

export const mockHospitals: Hospital[] = [
  { id: 'h1', name: 'City General Hospital', address: '12 Health Avenue', city: 'New Delhi', pincode: '110001', phone: '+91 11 2345 6789', location: { lat: 28.6139, lng: 77.2090 }, type: 'hospital' },
  { id: 'h2', name: 'Metro Health Clinic', address: '45 Blue Street', city: 'Noida', pincode: '201301', phone: '+91 120 4567 8901', location: { lat: 28.5355, lng: 77.3910 }, type: 'clinic' },
  { id: 'h3', name: 'National Medical Center', address: '88 Ring Road', city: 'Delhi', pincode: '110024', phone: '+91 11 9876 5432', location: { lat: 28.7041, lng: 77.1025 }, type: 'hospital' },
  { id: 'h4', name: 'St. Mary Emergency', address: '1 First Cross', city: 'Gurugram', pincode: '122001', phone: '+91 124 3333 4444', location: { lat: 28.4595, lng: 77.0266 }, type: 'hospital' },
  { id: 'h5', name: 'Central Clinic', address: 'Market Place', city: 'Faridabad', pincode: '121001', phone: '+91 129 5555 6666', location: { lat: 28.4089, lng: 77.3178 }, type: 'clinic' },
];

export const reportTypeTodepartment: Record<string, string> = {
  blood_test: 'General Medicine',
  xray: 'Orthopedics',
  mri: 'Neurology',
  ct_scan: 'Neurology',
  urine_test: 'General Medicine',
  ecg: 'Cardiology',
  ultrasound: 'General Medicine',
};
