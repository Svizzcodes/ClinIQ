import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { NavLink } from '@/components/NavLink';
import LanguageToggle from '@/components/LanguageToggle';
import ThemeToggle from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar,
} from '@/components/ui/sidebar';
import { Heart, CalendarDays, Users, Brain, LogOut, FileText } from 'lucide-react';

const navItems = [
  { key: 'doctor.schedule', path: '/doctor', icon: CalendarDays, end: true },
  { key: 'doctor.patients', path: '/doctor/patients', icon: Users },
  { key: 'doctor.insights', path: '/doctor/insights', icon: Brain },
  { key: 'patient.upload', path: '/doctor/upload', icon: FileText },
];

function DoctorSidebar() {
  const { t } = useLanguage();
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2">
            <Heart className="h-4 w-4 text-primary" />
            {!collapsed && <span>ClinIQ Doctor</span>}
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

const DoctorLayout = () => {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  React.useEffect(() => { if (!user || user.role !== 'doctor') navigate('/login?role=doctor'); }, [user, navigate]);
  if (!user) return null;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-transparent">
        <DoctorSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 flex items-center justify-between border-b border-border/80 px-4 md:px-6 bg-card/75 backdrop-blur-xl sticky top-0 z-20">
            <div className="flex items-center gap-3">
              <SidebarTrigger />
              <span className="text-sm text-muted-foreground">Dr. <strong className="text-foreground">{user.name}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <LanguageToggle />
              <ThemeToggle />
              <Button variant="ghost" size="sm" onClick={() => { logout(); navigate('/'); }}>
                <LogOut className="h-4 w-4 mr-1" /> {t('auth.logout')}
              </Button>
            </div>
          </header>
          <main className="flex-1 p-6 overflow-y-auto"><Outlet /></main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default DoctorLayout;
