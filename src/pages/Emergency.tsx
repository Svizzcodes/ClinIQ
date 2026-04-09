import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import GlassCard from '@/components/GlassCard';
import HospitalMap from '@/components/maps/HospitalMap';
import LanguageToggle from '@/components/LanguageToggle';
import ThemeToggle from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { mockHospitals } from '@/data/mockData';
import { Heart, Phone, Siren, MapPin, ArrowLeft } from 'lucide-react';

const Emergency = () => {
  const { t } = useLanguage();

  const [selectedHospital, setSelectedHospital] = React.useState<typeof mockHospitals[0] | null>(null);
  const [isFlashing, setIsFlashing] = React.useState(false);
  const [countdown, setCountdown] = React.useState(0);
  const [flashColor, setFlashColor] = React.useState<'bg-red-600' | 'bg-blue-600'>('bg-red-600');

  React.useEffect(() => {
    if (!isFlashing) return;
    let timerId: NodeJS.Timeout;
    
    // Toggle color every 300ms
    const colorInterval = setInterval(() => {
      setFlashColor(prev => prev === 'bg-red-600' ? 'bg-blue-600' : 'bg-red-600');
    }, 300);

    // Countdown logic
    if (countdown > 0) {
      timerId = setTimeout(() => setCountdown(c => c - 1), 1000);
    } else if (countdown === 0) {
      clearInterval(colorInterval);
      setIsFlashing(false);
      window.open('tel:102');
    }

    return () => {
      if (timerId) clearTimeout(timerId);
      clearInterval(colorInterval);
    };
  }, [isFlashing, countdown]);

  const handleCallEmergency = () => {
    setIsFlashing(true);
    setCountdown(5);
  };

  return (
    <div className={`min-h-screen relative backdrop-blur-sm transition-colors duration-300 ${isFlashing ? flashColor : ''}`}>

      <header className="relative z-10 flex items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2">
          <Heart className="h-8 w-8 text-primary" fill="hsl(var(--primary))" />
          <span className="text-2xl font-bold text-foreground">{t('app.name')}</span>
        </Link>
        <div className="flex items-center">
          <LanguageToggle />
          <ThemeToggle />
        </div>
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
            className="bg-destructive hover:bg-destructive/90 text-destructive-foreground text-lg px-12 py-6 rounded-full shadow-lg animate-pulse disabled:opacity-80"
            onClick={handleCallEmergency}
            disabled={isFlashing}
          >
            <Phone className={`h-6 w-6 mr-3 ${isFlashing ? 'animate-bounce' : ''}`} />
            {isFlashing ? `Calling in ${countdown}...` : `${t('emergency.call') || 'CALL EMERGENCY'} — 102`}
          </Button>
        </div>

        {/* Map */}
        <GlassCard className="mb-8">
          <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            {t('emergency.nearby')}
          </h2>
          <div className="h-[400px]">
            <HospitalMap hospitals={mockHospitals} onSelectHospital={setSelectedHospital} />
          </div>
        </GlassCard>

        {/* Hospital List */}
        <div className="grid sm:grid-cols-2 gap-4">
          {mockHospitals.map(h => {
             const distMins = Math.floor(Math.random() * 8) + 3; // Simulated proximity for emergency mode
             return (
              <GlassCard key={h.id} className={`flex items-center gap-4 transition-all ${selectedHospital?.id === h.id ? 'ring-2 ring-destructive' : ''}`}>
                <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center shrink-0">
                  {h.type === 'hospital' ? '🏥' : '🏪'}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">{h.name}</h3>
                  <p className="text-sm text-destructive font-bold">{distMins} Mins away</p>
                  <p className="text-xs text-muted-foreground mt-1">{h.address}, {h.pincode}</p>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <Button size="sm" variant="default" className="bg-destructive hover:bg-destructive/90 w-full" onClick={() => window.open(`https://maps.google.com/?q=${h.location.lat},${h.location.lng}`)}>
                    <MapPin className="h-4 w-4 mr-1" /> Route
                  </Button>
                  <Button size="sm" variant="outline" className="border-destructive text-destructive hover:bg-destructive/10 w-full" onClick={() => window.open(`tel:${h.phone}`)}>
                    <Phone className="h-4 w-4 mr-1" /> Call
                  </Button>
                </div>
              </GlassCard>
            )
          })}
        </div>
      </main>
    </div>
  );
};

export default Emergency;
