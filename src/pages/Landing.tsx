import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import LanguageToggle from '@/components/LanguageToggle';
import ThemeToggle from '@/components/ThemeToggle';
import GlassCard from '@/components/GlassCard';
import { Button } from '@/components/ui/button';
import {
  Heart,
  UserRound,
  Stethoscope,
  Siren,
  ArrowRight,
  Shield,
  Brain,
  Activity,
  Sparkles,
} from 'lucide-react';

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
    <div className="min-h-screen relative flex flex-col">
      {/* Header */}
      <header className="relative z-10 w-full max-w-6xl mx-auto flex items-center justify-between px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center shadow-sm">
            <Heart className="h-5 w-5 text-primary" fill="hsl(var(--primary))" />
          </div>
          <span className="text-2xl font-extrabold text-foreground tracking-tight">{t('app.name')}</span>
        </div>
        <div className="flex items-center">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </header>

      {/* Hero */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-6 pt-10 pb-20">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 mb-6">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold text-foreground">AI-Powered Healthcare Platform</span>
          </div>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-foreground mb-5 leading-[1.12] tracking-tight">
            {t('app.tagline')}
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {t('app.subtitle')}
          </p>
        </div>

        {/* Portal Entry Cards */}
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <GlassCard
            hover
            onClick={() => navigate('/login?role=patient')}
            className="text-center group flex flex-col items-center justify-between"
          >
            <div>
              <div className="w-16 h-16 rounded-2xl bg-primary/15 border border-primary/20 flex items-center justify-center mx-auto mb-5 group-hover:bg-primary/20 transition-colors">
                <UserRound className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">{t('landing.patientTitle')}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-6">{t('landing.patientDesc')}</p>
            </div>
            <Button variant="secondary" className="w-full justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
              {t('auth.login')} <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          </GlassCard>

          <GlassCard
            hover
            onClick={() => navigate('/login?role=doctor')}
            className="text-center group flex flex-col items-center justify-between"
          >
            <div>
              <div className="w-16 h-16 rounded-2xl bg-accent/15 border border-accent/20 flex items-center justify-center mx-auto mb-5 group-hover:bg-accent/20 transition-colors">
                <Stethoscope className="h-8 w-8 text-accent" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">{t('landing.doctorTitle')}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-6">{t('landing.doctorDesc')}</p>
            </div>
            <Button variant="secondary" className="w-full justify-center group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
              {t('auth.login')} <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          </GlassCard>

          <GlassCard
            hover
            onClick={() => navigate('/emergency')}
            className="text-center group border-destructive/30 hover:border-destructive/60 flex flex-col items-center justify-between"
          >
            <div>
              <div className="w-16 h-16 rounded-2xl bg-destructive/15 border border-destructive/25 flex items-center justify-center mx-auto mb-5 group-hover:bg-destructive/20 transition-colors">
                <Siren className="h-8 w-8 text-destructive" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">{t('landing.emergencyTitle')}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-6">{t('landing.emergencyDesc')}</p>
            </div>
            <Button variant="destructive" className="w-full justify-center">
              {t('emergency.call')} <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          </GlassCard>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mt-14 max-w-5xl mx-auto">
          {[
            { icon: Brain, title: t('landing.feat1Title'), desc: t('landing.feat1Desc') },
            { icon: Shield, title: t('landing.feat2Title'), desc: t('landing.feat2Desc') },
            { icon: Activity, title: t('landing.feat3Title'), desc: t('landing.feat3Desc') },
          ].map((f, i) => (
            <GlassCard key={i} className="flex items-start gap-4 p-5">
              <div className="w-11 h-11 rounded-xl bg-primary/15 border border-primary/20 flex items-center justify-center shrink-0">
                <f.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h4 className="font-bold text-foreground text-base">{f.title}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed mt-1">{f.desc}</p>
              </div>
            </GlassCard>
          ))}
        </div>
      </main>
    </div>
  );
};

export default Landing;
