import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import RamzanChallengePage from "./pages/RamzanChallengePage";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboard from "./pages/AdminDashboard";
import GalleryPage from "./pages/GalleryPage";
import CommitteePage from "./pages/CommitteePage";
import ImamPage from "./pages/ImamPage";
import AboutMasjidPage from "./pages/AboutMasjidPage";
import { Toaster } from "./components/ui/sonner";
import { LanguageProvider } from "./context/LanguageContext";
import LanguageModal from "./components/LanguageModal";

function App() {
  return (
    <LanguageProvider>
      <div className="App">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/ramzan-challenge" element={<RamzanChallengePage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/committee" element={<CommitteePage />} />
            <Route path="/imam" element={<ImamPage />} />
            <Route path="/about" element={<AboutMasjidPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
          </Routes>
        </BrowserRouter>
        <LanguageModal />
        <Toaster />
      </div>
    </LanguageProvider>
  );
}

export default App;
