import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import HomePage from "./pages/HomePage";
import SalahChallengePage from "./pages/SalahChallengePage";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboard from "./pages/AdminDashboard";
import GalleryPage from "./pages/GalleryPage";
import CommitteePage from "./pages/CommitteePage";
import ImamPage from "./pages/ImamPage";
import AboutMasjidPage from "./pages/AboutMasjidPage";
import AuthCallback from "./components/AuthCallback";
import AskFatwaButton from "./components/AskFatwaButton";
import { Toaster } from "./components/ui/sonner";
import { LanguageProvider } from "./context/LanguageContext";
import LanguageModal from "./components/LanguageModal";

function AppRouter() {
  const location = useLocation();
  
  // Check URL hash for session_id (OAuth callback)
  if (location.hash?.includes('session_id=')) {
    return <AuthCallback />;
  }
  
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/salah-challenge" element={<SalahChallengePage />} />
      <Route path="/gallery" element={<GalleryPage />} />
      <Route path="/committee" element={<CommitteePage />} />
      <Route path="/imam" element={<ImamPage />} />
      <Route path="/about" element={<AboutMasjidPage />} />
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
    </Routes>
  );
}

function App() {
  return (
    <LanguageProvider>
      <div className="App">
        <BrowserRouter>
          <AppRouter />
        </BrowserRouter>
        <LanguageModal />
        <AskFatwaButton />
        <Toaster />
      </div>
    </LanguageProvider>
  );
}

export default App;
