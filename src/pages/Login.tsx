import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import GlassCard from '@/components/GlassCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Heart, UserRound, Stethoscope } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { RealCaptcha } from '@/components/auth/RealCaptcha';

const Login = () => {
  const [searchParams] = useSearchParams();
  const defaultRole = searchParams.get('role') || 'patient';
  const [role, setRole] = useState<'patient' | 'doctor'>(defaultRole as 'patient' | 'doctor');
  const [email, setEmail] = useState(role === 'doctor' ? 'doctor@demo.com' : 'patient@demo.com');
  const [password, setPassword] = useState('demo123');
  const { login } = useAuth();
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
    const success = login(email, password);
    if (success) {
      navigate(role === 'patient' ? '/patient' : '/doctor');
    } else {
      toast({ title: 'Login Failed', description: 'Invalid credentials. Try patient@demo.com or doctor@demo.com', variant: 'destructive' });
    }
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
          <h2 className="text-2xl font-bold text-foreground text-center mb-6">{t('auth.login')}</h2>

          {/* Role Toggle */}
          <div className="flex gap-2 mb-6">
            <Button
              type="button"
              variant={role === 'patient' ? 'default' : 'outline'}
              className="flex-1"
              onClick={() => { setRole('patient'); setEmail('patient@demo.com'); }}
            >
              <UserRound className="h-4 w-4 mr-2" /> {t('auth.patient')}
            </Button>
            <Button
              type="button"
              variant={role === 'doctor' ? 'default' : 'outline'}
              className="flex-1"
              onClick={() => { setRole('doctor'); setEmail('doctor@demo.com'); }}
            >
              <Stethoscope className="h-4 w-4 mr-2" /> {t('auth.doctor')}
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">{t('auth.email')}</Label>
              <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{t('auth.password')}</Label>
              <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>
            <RealCaptcha onVerify={setCaptchaVerified} />
            
            <Button type="submit" className="w-full" disabled={!captchaVerified}>{t('auth.login')}</Button>
          </form>

          <p className="text-sm text-muted-foreground text-center mt-4">
            {t('auth.noAccount')}{' '}
            <Link to="/signup" className="text-primary hover:underline">{t('auth.signup')}</Link>
          </p>

          <div className="mt-4 p-3 bg-muted rounded-lg text-xs text-muted-foreground">
            <p className="font-medium mb-1">Demo Credentials:</p>
            <p>Patient: patient@demo.com</p>
            <p>Doctor: doctor@demo.com</p>
            <p>Password: any</p>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default Login;
