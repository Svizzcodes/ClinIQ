import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import AnimatedBackground from '@/components/AnimatedBackground';
import GlassCard from '@/components/GlassCard';
import SimulatedMap from '@/components/SimulatedMap';
import LanguageToggle from '@/components/LanguageToggle';
import { Button } from '@/components/ui/button';
import { mockHospitals } from '@/data/mockData';
import { Heart, Phone, Siren, MapPin, ArrowLeft } from 'lucide-react';

const Emergency = () => {
  const { t } = useLanguage();

  const mapMarkers = [
    ...mockHospitals.map(h => ({
      id: h.id, x: h.location.x, y: h.location.y,
      label: h.name, type: h.type as 'hospital' | 'clinic',
    })),
    { id: 'user', x: 50, y: 50, label: 'Your Location', type: 'user' as const },
  ];

  return (
    <div className="min-h-screen relative">
      <AnimatedBackground />

      <header className="relative z-10 flex items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2">
          <Heart className="h-8 w-8 text-primary" fill="hsl(var(--primary))" />
          <span className="text-2xl font-bold text-foreground">{t('app.name')}</span>
        </Link>
        <LanguageToggle />
      </header>

      <main className="relative z-10 max-w-4xl mx-auto px-6 pb-16">
        <div className="flex items-center gap-3 mb-2">
          <Link to="/" className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <Siren className="h-8 w-8 text-destructive" />
          <h1 className="text-3xl font-bold text-foreground">{t('emergency.title')}</h1>
        </div>
        <p className="text-muted-foreground mb-8 ml-8">{t('emergency.subtitle')}</p>

        {/* Emergency Call Button */}
        <div className="flex justify-center mb-8">
          <Button
            size="lg"
            className="bg-destructive hover:bg-destructive/90 text-destructive-foreground text-lg px-12 py-6 rounded-full shadow-lg animate-pulse"
            onClick={() => window.open('tel:911')}
          >
            <Phone className="h-6 w-6 mr-3" />
            {t('emergency.call')} — 911
          </Button>
        </div>

        {/* Map */}
        <GlassCard className="mb-8">
          <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            {t('emergency.nearby')}
          </h2>
          <SimulatedMap markers={mapMarkers} showAmbulances className="h-96" />
        </GlassCard>

        {/* Hospital List */}
        <div className="grid sm:grid-cols-2 gap-4">
          {mockHospitals.map(h => (
            <GlassCard key={h.id} className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center shrink-0">
                {h.type === 'hospital' ? '🏥' : '🏪'}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-foreground">{h.name}</h3>
                <p className="text-sm text-muted-foreground capitalize">{h.type}</p>
              </div>
              <Button size="sm" variant="outline" onClick={() => window.open('tel:911')}>
                <Phone className="h-4 w-4" />
              </Button>
            </GlassCard>
          ))}
        </div>
      </main>
    </div>
  );
};

export default Emergency;
