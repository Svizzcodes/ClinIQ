import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Patient, Doctor, UserRole } from '@/types';
import { mockPatients, mockDoctors } from '@/data/mockData';

interface AuthContextType {
  user: User | null;
  patient: Patient | null;
  doctor: Doctor | null;
  login: (email: string, password: string) => boolean;
  signup: (name: string, email: string, password: string, role: UserRole, extraData?: any) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('cliniq_user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch { localStorage.removeItem('cliniq_user'); }
    }
  }, []);

  const login = (email: string, _password: string): boolean => {
    const patient = mockPatients.find(p => p.email === email);
    if (patient) { setUser(patient); localStorage.setItem('cliniq_user', JSON.stringify(patient)); return true; }
    const doctor = mockDoctors.find(d => d.email === email);
    if (doctor) { setUser(doctor); localStorage.setItem('cliniq_user', JSON.stringify(doctor)); return true; }
    // Demo: any email with role selection
    if (email.includes('patient')) {
      const u = { ...mockPatients[0], email };
      setUser(u); localStorage.setItem('cliniq_user', JSON.stringify(u)); return true;
    }
    if (email.includes('doctor')) {
      const u = { ...mockDoctors[0], email };
      setUser(u); localStorage.setItem('cliniq_user', JSON.stringify(u)); return true;
    }
    return false;
  };

  const signup = (name: string, email: string, _password: string, role: UserRole, extraData?: any): boolean => {
    const base = role === 'patient' ? mockPatients[0] : mockDoctors[0];
    const newUser = { ...base, name, email, id: `${role[0]}_${Date.now()}`, ...extraData };
    setUser(newUser as User);
    localStorage.setItem('cliniq_user', JSON.stringify(newUser));
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('cliniq_user');
  };

  const patient = user?.role === 'patient' ? user as Patient : null;
  const doctor = user?.role === 'doctor' ? user as Doctor : null;

  return (
    <AuthContext.Provider value={{ user, patient, doctor, login, signup, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};
