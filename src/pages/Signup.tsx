import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import GlassCard from '@/components/GlassCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Heart, UserRound, Stethoscope } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { RealCaptcha } from '@/components/auth/RealCaptcha';

const Signup = () => {
  const [role, setRole] = useState<'patient' | 'doctor'>('patient');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [hospital, setHospital] = useState('');
  const [department, setDepartment] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  
  const { signup } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [captchaVerified, setCaptchaVerified] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!captchaVerified) {
      toast({ title: 'Verification Required', description: 'Please complete the security verification.', variant: 'destructive' });
      return;
    }
    const extraData = role === 'doctor' ? { hospital, department, specialization, phone, address, pincode } : undefined;
    signup(name, email, password, role, extraData);
    navigate(role === 'patient' ? '/patient' : '/doctor');
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative">
      <div className="relative z-10 w-full max-w-md px-6">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <Heart className="h-8 w-8 text-primary" fill="hsl(var(--primary))" />
            <span className="text-2xl font-bold text-foreground">{t('app.name')}</span>
          </Link>
        </div>
        <GlassCard className="glass-strong">
          <h2 className="text-2xl font-bold text-foreground text-center mb-6">{t('auth.signup')}</h2>
          <div className="flex gap-2 mb-6">
            <Button type="button" variant={role === 'patient' ? 'default' : 'outline'} className="flex-1" onClick={() => setRole('patient')}>
              <UserRound className="h-4 w-4 mr-2" /> {t('auth.patient')}
            </Button>
            <Button type="button" variant={role === 'doctor' ? 'default' : 'outline'} className="flex-1" onClick={() => setRole('doctor')}>
              <Stethoscope className="h-4 w-4 mr-2" /> {t('auth.doctor')}
            </Button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>{t('auth.name')}</Label>
              <Input value={name} onChange={e => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>{t('auth.email')}</Label>
              <Input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>{t('auth.password')}</Label>
              <Input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>

            {role === 'doctor' && (
              <div className="space-y-4 p-4 bg-muted/50 rounded-xl border">
                <h3 className="font-semibold text-sm">Professional Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Hospital / Clinic Name</Label>
                    <Input value={hospital} onChange={e => setHospital(e.target.value)} required={role === 'doctor'} />
                  </div>
                  <div className="space-y-2">
                    <Label>Department</Label>
                    <Input value={department} onChange={e => setDepartment(e.target.value)} required={role === 'doctor'} placeholder="e.g. Cardiology" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Specializations</Label>
                  <Input value={specialization} onChange={e => setSpecialization(e.target.value)} required={role === 'doctor'} placeholder="e.g. Heart Surgery" />
                </div>
                <div className="space-y-2">
                  <Label>Mobile Number</Label>
                  <Input type="tel" value={phone} onChange={e => setPhone(e.target.value)} required={role === 'doctor'} placeholder="+91 9876543210" />
                </div>
                <div className="space-y-2">
                  <Label>Street Address</Label>
                  <Input value={address} onChange={e => setAddress(e.target.value)} required={role === 'doctor'} placeholder="123 Care Street" />
                </div>
                <div className="space-y-2">
                  <Label>PIN Code</Label>
                  <Input value={pincode} onChange={e => setPincode(e.target.value)} required={role === 'doctor'} placeholder="110001" />
                </div>
              </div>
            )}

            <RealCaptcha onVerify={setCaptchaVerified} />

            <Button type="submit" className="w-full" disabled={!captchaVerified}>{t('auth.signup')}</Button>
          </form>
          <p className="text-sm text-muted-foreground text-center mt-4">
            {t('auth.hasAccount')}{' '}
            <Link to="/login" className="text-primary hover:underline">{t('auth.login')}</Link>
          </p>
        </GlassCard>
      </div>
    </div>
  );
};

export default Signup;
