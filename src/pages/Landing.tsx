import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import LanguageToggle from '@/components/LanguageToggle';
import ThemeToggle from '@/components/ThemeToggle';
import GlassCard from '@/components/GlassCard';
import { Button } from '@/components/ui/button';
import { Heart, UserRound, Stethoscope, Siren, ArrowRight, Shield, Brain, Activity } from 'lucide-react';

const Landing = () => {
  const { t } = useLanguage();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (isAuthenticated && user) {
      navigate(user.role === 'patient' ? '/patient' : '/doctor');
    }
  }, [isAuthenticated, user, navigate]);

  return (
    <div className="min-h-screen relative">
      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <Heart className="h-8 w-8 text-primary" fill="hsl(var(--primary))" />
          <span className="text-2xl font-bold text-foreground tracking-tight">{t('app.name')}</span>
        </div>
        <div className="flex items-center">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </header>

      {/* Hero */}
      <main className="relative z-10 max-w-6xl mx-auto px-6 pt-16 pb-24">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-slate-100 dark:bg-slate-900 rounded-full px-4 py-2 mb-6 border border-border shadow-sm">
            <Shield className="h-4 w-4 text-emerald-500" />
            <span className="text-sm font-bold text-slate-700 dark:text-slate-300">AI-Powered Healthcare Platform</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-foreground mb-4 leading-tight">
            {t('app.tagline')}
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('app.subtitle')}
          </p>
        </div>

        {/* Entry Cards */}
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <GlassCard hover onClick={() => navigate('/login?role=patient')} className="text-center group">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
              <UserRound className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">{t('landing.patientTitle')}</h3>
            <p className="text-sm text-muted-foreground mb-4">{t('landing.patientDesc')}</p>
            <Button variant="ghost" className="group-hover:text-primary">
              {t('auth.login')} <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </GlassCard>

          <GlassCard hover onClick={() => navigate('/login?role=doctor')} className="text-center group">
            <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-accent/20 transition-colors">
              <Stethoscope className="h-8 w-8 text-accent" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">{t('landing.doctorTitle')}</h3>
            <p className="text-sm text-muted-foreground mb-4">{t('landing.doctorDesc')}</p>
            <Button variant="ghost" className="group-hover:text-accent">
              {t('auth.login')} <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </GlassCard>

          <GlassCard hover onClick={() => navigate('/emergency')} className="text-center group border-destructive/20">
            <div className="w-16 h-16 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-destructive/20 transition-colors">
              <Siren className="h-8 w-8 text-destructive" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">{t('landing.emergencyTitle')}</h3>
            <p className="text-sm text-muted-foreground mb-4">{t('landing.emergencyDesc')}</p>
            <Button variant="ghost" className="group-hover:text-destructive">
              {t('emergency.call')} <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </GlassCard>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mt-20 max-w-4xl mx-auto">
          {[
            { icon: Brain, title: t('landing.feat1Title'), desc: t('landing.feat1Desc') },
            { icon: Shield, title: t('landing.feat2Title'), desc: t('landing.feat2Desc') },
            { icon: Activity, title: t('landing.feat3Title'), desc: t('landing.feat3Desc') },
          ].map((f, i) => (
            <div key={i} className="flex items-start gap-3 p-5 bg-card hover:shadow-lg rounded-2xl border border-border shadow-sm transition-all hover:-translate-y-1">
              <div className="bg-primary/20 p-2 rounded-xl">
                <f.icon className="h-6 w-6 text-primary shrink-0" />
              </div>
              <div>
                <h4 className="font-semibold text-foreground text-lg">{f.title}</h4>
                <p className="text-sm text-foreground/80 leading-relaxed mt-1">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default Landing;
