import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { NavLink } from '@/components/NavLink';
import LanguageToggle from '@/components/LanguageToggle';
import ThemeToggle from '@/components/ThemeToggle';
import QueueAlert from '@/components/patient/QueueAlert';
import { Button } from '@/components/ui/button';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar,
} from '@/components/ui/sidebar';
import { Heart, LayoutDashboard, Upload, Clock, Brain, MapPin, CalendarDays, RefreshCw, LogOut } from 'lucide-react';

const navItems = [
  { key: 'patient.overview', path: '/patient', icon: LayoutDashboard, end: true },
  { key: 'patient.upload', path: '/patient/upload', icon: Upload },
  { key: 'patient.history', path: '/patient/history', icon: Clock },
  { key: 'patient.guidance', path: '/patient/guidance', icon: Brain },
  { key: 'patient.findDoctor', path: '/patient/find-doctor', icon: MapPin },
  { key: 'patient.appointments', path: '/patient/appointments', icon: CalendarDays },
  { key: 'patient.followups', path: '/patient/follow-ups', icon: RefreshCw },
];

function PatientSidebar() {
  const { t } = useLanguage();
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2">
            <Heart className="h-4 w-4 text-primary" />
            {!collapsed && <span>ClinIQ</span>}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map(item => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton asChild>
                    <NavLink to={item.path} end={item.end} className="hover:bg-muted/50" activeClassName="bg-muted text-primary font-medium">
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{t(item.key)}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

const PatientLayout = () => {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!user || user.role !== 'patient') navigate('/login?role=patient');
  }, [user, navigate]);

  if (!user) return null;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-transparent">
        <PatientSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 flex items-center justify-between border-b border-border/80 px-4 md:px-6 bg-card/75 backdrop-blur-xl sticky top-0 z-20">
            <div className="flex items-center gap-3">
              <SidebarTrigger />
              <span className="text-sm text-muted-foreground">Welcome, <strong className="text-foreground">{user.name}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <LanguageToggle />
              <ThemeToggle />
              <Button variant="ghost" size="sm" onClick={() => { logout(); navigate('/'); }}>
                <LogOut className="h-4 w-4 mr-1" /> {t('auth.logout')}
              </Button>
            </div>
          </header>
          <main className="flex-1 p-6 overflow-y-auto">
            <Outlet />
          </main>
        </div>
      </div>
      <QueueAlert />
    </SidebarProvider>
  );
};

export default PatientLayout;
