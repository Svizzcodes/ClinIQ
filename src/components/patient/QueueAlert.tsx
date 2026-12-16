import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { Clock, Navigation } from 'lucide-react';
import { mockHospitals, mockDoctors } from '@/data/mockData';

const QueueAlert: React.FC = () => {
  const { user } = useAuth();
  const { getPatientAppointments } = useApp();
  const { toast } = useToast();
  const [hasNotified, setHasNotified] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'patient' || hasNotified) return;

    // Simulate checking for an upcoming appointment queue status
    const appts = getPatientAppointments(user.id).filter(a => a.status === 'upcoming');
    if (appts.length === 0) return;

    const nextAppt = appts[0];
    const doc = mockDoctors.find(d => d.id === nextAppt.doctorId);
    if (!doc) return;

    const hospital = mockHospitals.find(h => h.name === doc.hospital);
    if (!hospital) return;

    // Mock distance calculation based on patient mock location
    const distMins = 25; // Simulated travel time
    const buffer = 5; // 5 min buffer

    // Simulate doctor notifying them of a wait time delay of '30' mins.
    const waitTime = parseFloat(nextAppt.time.split(':')[0]) * 60 - (10 * 60); // mock calculation
    
    // Simulate web notification trigger
    setTimeout(() => {
      toast({
        title: 'Time to Leave',
        description: (
          <div className="flex flex-col gap-1 mt-1">
            <span>Dr. {doc.name} at {doc.hospital} is ready for you soon.</span>
            <span className="flex items-center text-orange-600 font-medium">
              <Navigation className="w-3 h-3 mr-1" /> Estimated Travel: {distMins + buffer} mins
            </span>
            <span className="flex items-center text-muted-foreground">
              <Clock className="w-3 h-3 mr-1" /> Please depart now.
            </span>
          </div>
        ),
        duration: 10000,
      });
      setHasNotified(true);
    }, 3000); // Trigger after 3 seconds of load for demo purposes

  }, [user, getPatientAppointments, hasNotified, toast]);

  return null; // This is a logic-only component for side-effects (toasts)
};

export default QueueAlert;
