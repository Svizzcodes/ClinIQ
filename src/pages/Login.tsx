import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import GlassCard from '@/components/GlassCard';
import ThemeToggle from '@/components/ThemeToggle';
import LanguageToggle from '@/components/LanguageToggle';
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
    <div className="min-h-screen flex flex-col relative">
      <header className="relative z-10 w-full max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
        <Link to="/" className="inline-flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center">
            <Heart className="h-5 w-5 text-primary" fill="hsl(var(--primary))" />
          </div>
          <span className="text-xl font-extrabold text-foreground tracking-tight">{t('app.name')}</span>
        </Link>
        <div className="flex items-center">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center py-8 px-6">
        <div className="relative z-10 w-full max-w-md">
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
                <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required className="bg-background/70" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">{t('auth.password')}</Label>
                <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} required className="bg-background/70" />
              </div>
              <RealCaptcha onVerify={setCaptchaVerified} />

              <Button type="submit" className="w-full font-semibold" disabled={!captchaVerified}>{t('auth.login')}</Button>
            </form>

            <p className="text-sm text-muted-foreground text-center mt-4">
              {t('auth.noAccount')}{' '}
              <Link to="/signup" className="text-primary font-semibold hover:underline">{t('auth.signup')}</Link>
            </p>

            <div className="mt-4 p-3 bg-muted/70 border border-border rounded-xl text-xs text-muted-foreground space-y-0.5">
              <p className="font-semibold text-foreground mb-1">Demo Credentials:</p>
              <p>Patient: patient@demo.com</p>
              <p>Doctor: doctor@demo.com</p>
              <p>Password: any</p>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default Login;
