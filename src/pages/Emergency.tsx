import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import GlassCard from '@/components/GlassCard';
import HospitalMap, { HospitalWithDistance } from '@/components/maps/HospitalMap';
import LanguageToggle from '@/components/LanguageToggle';
import ThemeToggle from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { mockHospitals } from '@/data/mockData';
import { Heart, Phone, Siren, MapPin, ArrowLeft, Navigation, Clock, ShieldAlert } from 'lucide-react';

const Emergency = () => {
  const { t } = useLanguage();

  const [selectedHospital, setSelectedHospital] = React.useState<HospitalWithDistance | null>(null);
  const [liveHospitals, setLiveHospitals] = React.useState<HospitalWithDistance[]>(mockHospitals);
  const [userOrigin, setUserOrigin] = React.useState<{ lat: number; lng: number } | null>(null);
  const [isFlashing, setIsFlashing] = React.useState(false);
  const [countdown, setCountdown] = React.useState(0);
  const [flashColor, setFlashColor] = React.useState<'bg-red-600/90' | 'bg-blue-600/90'>('bg-red-600/90');

  React.useEffect(() => {
    if (!isFlashing) return;
    let timerId: ReturnType<typeof setTimeout> | undefined;

    const colorInterval = setInterval(() => {
      setFlashColor((prev) => (prev === 'bg-red-600/90' ? 'bg-blue-600/90' : 'bg-red-600/90'));
    }, 350);

    if (countdown > 0) {
      timerId = setTimeout(() => setCountdown((c) => c - 1), 1000);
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

  const handleCancelEmergency = () => {
    setIsFlashing(false);
    setCountdown(0);
  };

  const handleHospitalsLoaded = React.useCallback(
    (list: HospitalWithDistance[], origin: { lat: number; lng: number } | null) => {
      setLiveHospitals(list);
      setUserOrigin(origin);
    },
    []
  );

  return (
    <div className={`min-h-screen relative transition-colors duration-300 ${isFlashing ? flashColor : ''}`}>
      <header className="relative z-10 flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center">
            <Heart className="h-5 w-5 text-primary" fill="hsl(var(--primary))" />
          </div>
          <span className="text-2xl font-extrabold text-foreground tracking-tight">{t('app.name')}</span>
        </Link>
        <div className="flex items-center">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-6 pb-16 pt-2">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground mb-3 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Home
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-destructive/15 border border-destructive/30 flex items-center justify-center">
                <Siren className="h-7 w-7 text-destructive" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-extrabold text-foreground tracking-tight">
                  {t('emergency.title')}
                </h1>
                <p className="text-muted-foreground mt-0.5">{t('emergency.subtitle')}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              size="lg"
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground text-base md:text-lg px-8 py-6 rounded-2xl shadow-lg shadow-destructive/25"
              onClick={handleCallEmergency}
              disabled={isFlashing}
            >
              <Phone className={`h-5 w-5 mr-2.5 ${isFlashing ? 'animate-bounce' : ''}`} />
              {isFlashing ? `Calling 102 in ${countdown}...` : `${t('emergency.call') || 'CALL EMERGENCY'} — 102`}
            </Button>
            {isFlashing && (
              <Button size="lg" variant="secondary" className="py-6 rounded-2xl" onClick={handleCancelEmergency}>
                Cancel
              </Button>
            )}
          </div>
        </div>

        {/* Real Interactive Street Map */}
        <GlassCard className="mb-8 p-4 md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <MapPin className="h-5 w-5 text-destructive" />
              {t('emergency.nearby')}
            </h2>
            <Badge variant="outline" className="gap-1.5 border-primary/30 text-primary bg-primary/10">
              <ShieldAlert className="w-3.5 h-3.5" />
              Live GPS & OpenStreetMap Radar
            </Badge>
          </div>
          <div className="h-[520px] md:h-[460px]">
            <HospitalMap
              hospitals={mockHospitals}
              selectedHospitalId={selectedHospital?.id}
              onSelectHospital={setSelectedHospital}
              autoLocate={true}
              fetchLiveNearby={true}
              onHospitalsLoaded={handleHospitalsLoaded}
            />
          </div>
        </GlassCard>

        {/* Nearby Hospital List */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-foreground">
            {userOrigin ? 'Nearest Hospitals From Your Location' : 'Emergency Medical Centers'}
          </h2>
          <span className="text-xs text-muted-foreground">{liveHospitals.length} facilities listed</span>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {liveHospitals.map((h) => {
            const directionsUrl = userOrigin
              ? `https://www.google.com/maps/dir/?api=1&origin=${userOrigin.lat},${userOrigin.lng}&destination=${h.location.lat},${h.location.lng}`
              : `https://www.google.com/maps/search/?api=1&query=${h.location.lat},${h.location.lng}`;

            return (
              <GlassCard
                key={h.id}
                onClick={() => setSelectedHospital(h)}
                className={`flex items-center gap-4 transition-all ${
                  selectedHospital?.id === h.id ? 'ring-2 ring-destructive border-destructive/40' : ''
                }`}
              >
                <div className="w-12 h-12 rounded-xl bg-destructive/15 border border-destructive/20 flex items-center justify-center shrink-0 text-xl">
                  {h.type === 'hospital' ? '🏥' : '🏪'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground truncate">{h.name}</h3>
                    {h.isLiveOSM && (
                      <Badge variant="secondary" className="text-[10px] shrink-0">
                        Live OSM
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    {h.timeMins !== undefined && (
                      <span className="text-xs text-destructive font-bold inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> ~{h.timeMins} mins away
                      </span>
                    )}
                    {h.distanceKm !== undefined && (
                      <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
                        <Navigation className="w-3 h-3" /> {h.distanceKm} km
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 truncate">
                    {[h.address, h.city, h.pincode].filter(Boolean).join(', ')}
                  </p>
                </div>
                <div className="flex flex-col gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <Button
                    size="sm"
                    variant="default"
                    className="bg-destructive hover:bg-destructive/90 text-destructive-foreground w-full"
                    onClick={() => window.open(directionsUrl, '_blank', 'noopener,noreferrer')}
                  >
                    <MapPin className="h-4 w-4 mr-1" /> Route
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-destructive/50 text-destructive hover:bg-destructive/10 w-full"
                    onClick={() => window.open(`tel:${h.phone || '102'}`)}
                  >
                    <Phone className="h-4 w-4 mr-1" /> Call
                  </Button>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </main>
    </div>
  );
};

export default Emergency;
