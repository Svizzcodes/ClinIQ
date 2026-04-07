import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AppProvider } from "@/contexts/AppContext";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Emergency from "./pages/Emergency";
import PatientLayout from "./pages/patient/PatientLayout";
import PatientOverview from "./pages/patient/PatientOverview";
import UploadReport from "./pages/patient/UploadReport";
import MedicalHistory from "./pages/patient/MedicalHistory";
import AIGuidance from "./pages/patient/AIGuidance";
import FindDoctor from "./pages/patient/FindDoctor";
import Appointments from "./pages/patient/Appointments";
import FollowUps from "./pages/patient/FollowUps";
import DoctorLayout from "./pages/doctor/DoctorLayout";
import DoctorOverview from "./pages/doctor/DoctorOverview";
import PatientView from "./pages/doctor/PatientView";
import DoctorInsights from "./pages/doctor/DoctorInsights";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <LanguageProvider>
        <AuthProvider>
          <AppProvider>
            <Toaster />
            <Sonner />

            {/* 🔥 BACKGROUND WRAPPER ADDED HERE */}
            <div
                className="min-h-screen"
  style={{
    backgroundImage: "url('/ClinIQbg.png')",
    backgroundRepeat: "no-repeat",   // ❌ remove repeat
    backgroundSize: "cover",         // ✅ fill entire screen
    backgroundPosition: "center",    // ✅ keep it centered
    backgroundColor: "#eef7f1",
  }}
            >
              <BrowserRouter>
                <Routes>
                  <Route path="/" element={<Landing />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/emergency" element={<Emergency />} />

                  <Route path="/patient" element={<PatientLayout />}>
                    <Route index element={<PatientOverview />} />
                    <Route path="upload" element={<UploadReport />} />
                    <Route path="history" element={<MedicalHistory />} />
                    <Route path="guidance" element={<AIGuidance />} />
                    <Route path="find-doctor" element={<FindDoctor />} />
                    <Route path="appointments" element={<Appointments />} />
                    <Route path="follow-ups" element={<FollowUps />} />
                  </Route>

                  <Route path="/doctor" element={<DoctorLayout />}>
                    <Route index element={<DoctorOverview />} />
                    <Route path="patient/:id" element={<PatientView />} />
                    <Route path="patients" element={<DoctorOverview />} />
                    <Route path="insights" element={<DoctorInsights />} />
                  </Route>

                  <Route path="*" element={<NotFound />} />
                </Routes>
              </BrowserRouter>
            </div>
            {/* 🔥 END BACKGROUND WRAPPER */}

          </AppProvider>
        </AuthProvider>
      </LanguageProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
