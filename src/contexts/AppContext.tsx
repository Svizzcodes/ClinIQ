import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Report, Appointment, FollowUp, Prescription, Diagnosis, TimelineEvent } from '@/types';
import { mockReports, mockAppointments, mockFollowUps, mockPrescriptions, mockDiagnoses, mockDoctors } from '@/data/mockData';

interface AppContextType {
  reports: Report[];
  appointments: Appointment[];
  followUps: FollowUp[];
  prescriptions: Prescription[];
  diagnoses: Diagnosis[];
  addReport: (report: Report) => void;
  bookAppointment: (appointment: Appointment) => void;
  toggleFollowUp: (id: string) => void;
  getPatientReports: (patientId: string) => Report[];
  getPatientAppointments: (patientId: string) => Appointment[];
  getPatientFollowUps: (patientId: string) => FollowUp[];
  getPatientTimeline: (patientId: string) => TimelineEvent[];
  getDoctorAppointments: (doctorId: string) => Appointment[];
  getDoctorPatientIds: (doctorId: string) => string[];
  checkDuplicate: (patientId: string, reportType: string) => Report | undefined;
  getRecommendedDoctors: (reportType: string) => typeof mockDoctors;
}

const AppContext = createContext<AppContextType>({} as AppContextType);

export const useApp = () => useContext(AppContext);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [reports, setReports] = useState<Report[]>(mockReports);
  const [appointments, setAppointments] = useState<Appointment[]>(mockAppointments);
  const [followUps, setFollowUps] = useState<FollowUp[]>(mockFollowUps);
  const [prescriptions] = useState<Prescription[]>(mockPrescriptions);
  const [diagnoses] = useState<Diagnosis[]>(mockDiagnoses);

  const addReport = (report: Report) => setReports(prev => [...prev, report]);

  const bookAppointment = (appt: Appointment) => setAppointments(prev => [...prev, appt]);

  const toggleFollowUp = (id: string) => {
    setFollowUps(prev => prev.map(f => f.id === id ? { ...f, completed: !f.completed } : f));
  };

  const getPatientReports = (pid: string) => reports.filter(r => r.patientId === pid);
  const getPatientAppointments = (pid: string) => appointments.filter(a => a.patientId === pid);
  const getPatientFollowUps = (pid: string) => followUps.filter(f => f.patientId === pid);

  const getDoctorAppointments = (did: string) => appointments.filter(a => a.doctorId === did);
  const getDoctorPatientIds = (did: string) => {
    const ids = new Set(appointments.filter(a => a.doctorId === did).map(a => a.patientId));
    return Array.from(ids);
  };

  const getPatientTimeline = (pid: string): TimelineEvent[] => {
    const events: TimelineEvent[] = [];
    reports.filter(r => r.patientId === pid).forEach(r => {
      events.push({
        id: r.id, date: r.date, type: 'report', title: r.title,
        description: `${r.type.replace('_', ' ')} at ${r.hospital}`,
        hospital: r.hospital, isDuplicate: r.isDuplicate, duplicateDate: r.duplicateDate,
      });
    });
    prescriptions.filter(p => p.patientId === pid).forEach(p => {
      events.push({
        id: p.id, date: p.startDate, type: 'prescription', title: p.medication,
        description: `${p.dosage} — ${p.frequency}`,
      });
    });
    diagnoses.filter(d => d.patientId === pid).forEach(d => {
      events.push({
        id: d.id, date: d.date, type: 'diagnosis', title: d.condition,
        description: d.notes,
      });
    });
    appointments.filter(a => a.patientId === pid).forEach(a => {
      const doc = mockDoctors.find(d => d.id === a.doctorId);
      events.push({
        id: a.id, date: a.date, type: 'appointment', title: `Appointment with ${doc?.name || 'Doctor'}`,
        description: a.reason, hospital: doc?.hospital,
      });
    });
    return events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const checkDuplicate = (pid: string, reportType: string) => {
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
    return reports.find(r =>
      r.patientId === pid && r.type === reportType &&
      new Date(r.date) > threeMonthsAgo
    );
  };

  const getRecommendedDoctors = (reportType: string) => {
    const deptMap: Record<string, string> = {
      blood_test: 'General Medicine', xray: 'Orthopedics', mri: 'Neurology',
      ct_scan: 'Neurology', ecg: 'Cardiology', urine_test: 'General Medicine',
      ultrasound: 'General Medicine',
    };
    const dept = deptMap[reportType] || 'General Medicine';
    return mockDoctors.filter(d => d.department === dept);
  };

  return (
    <AppContext.Provider value={{
      reports, appointments, followUps, prescriptions, diagnoses,
      addReport, bookAppointment, toggleFollowUp,
      getPatientReports, getPatientAppointments, getPatientFollowUps,
      getPatientTimeline, getDoctorAppointments, getDoctorPatientIds,
      checkDuplicate, getRecommendedDoctors,
    }}>
      {children}
    </AppContext.Provider>
  );
};
