import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import PrivacyPolicyPage from "./components/PrivacyPolicyPage"; // Import direct
import ContactSection from "./components/ContactSection";
import Dashboard from "./pages/Dashboard";
import LoginForm from "./components/LoginForm"; 
import AdminDashboard from "./pages/AdminDashboard";
import RegistrationSuccess from './components/RegistrationSuccess';
import ContactPage from "./components/Contactez-nous";

const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true
          }}
        >
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/registration-success" element={<RegistrationSuccess />} />
            <Route path="/login" element={<LoginForm />} />
            <Route path="/register" element={<ContactSection />} />
            <Route path="/contact" element={<ContactPage />} />
            
            {/* SEULEMENT CETTE ROUTE */}
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;