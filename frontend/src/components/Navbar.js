import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Home, Globe, BookOpen, Video, UserPlus, IndianRupee, Users, Info, UserCog, Image as ImageIcon, User, MessageSquare, MessageCircle } from "lucide-react";
import { Button } from "./ui/button";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";
import RegistrationModal from "./RegistrationModal";
import MeetingRoomModal from "./MeetingRoomModal";
import DonationPaymentModal from "./DonationPaymentModal";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);
  const [showMeetingRoomModal, setShowMeetingRoomModal] = useState(false);
  const [showDonationModal, setShowDonationModal] = useState(false);
  const { language, openLanguageModal } = useLanguage();

  return (
    <nav className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-emerald-700 rounded-full flex items-center justify-center group-hover:bg-emerald-800 transition-colors">
              <Home className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold font-serif text-emerald-900">
              Khorad Masjid
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              data-testid="nav-home-link"
              className="text-slate-700 hover:text-emerald-700 font-medium transition-colors"
            >
              {t('home', language)}
            </Link>
            <Link
              to="/ramzan-challenge"
              data-testid="nav-ramzan-link"
              className="text-slate-700 hover:text-emerald-700 font-medium transition-colors"
            >
              {t('ramzanChallenge', language)}
            </Link>
            <Link
              to="/admin/login"
              data-testid="nav-admin-link"
              className="text-slate-700 hover:text-emerald-700 font-medium transition-colors"
            >
              {t('admin', language)}
            </Link>
            <Button
              data-testid="language-switcher"
              onClick={openLanguageModal}
              variant="ghost"
              size="sm"
              className="text-slate-700 hover:text-emerald-700"
            >
              <Globe className="w-5 h-5 mr-2" />
              {t('language', language)}
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            data-testid="mobile-menu-button"
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden py-4 space-y-3">
            <Link
              to="/"
              className="block py-2 text-slate-700 hover:text-emerald-700 font-medium transition-colors"
              onClick={() => setIsOpen(false)}
            >
              {t('home', language)}
            </Link>
            
            <button
              data-testid="about-masjid-button"
              onClick={() => {
                // Navigate to about section or page
                setIsOpen(false);
              }}
              className="flex items-center gap-2 w-full py-2 text-slate-700 hover:text-emerald-700 font-medium transition-colors text-left"
            >
              <Info className="w-4 h-4" />
              {t('aboutMasjid', language)}
            </button>
            
            <Link
              to="/ramzan-challenge"
              className="block py-2 text-slate-700 hover:text-emerald-700 font-medium transition-colors"
              onClick={() => setIsOpen(false)}
            >
              {t('ramzanChallenge', language)}
            </Link>
            
            <button
              data-testid="committee-youth-button"
              onClick={() => {
                // Navigate to committee page
                setIsOpen(false);
              }}
              className="flex items-center gap-2 w-full py-2 text-slate-700 hover:text-emerald-700 font-medium transition-colors text-left"
            >
              <UserCog className="w-4 h-4" />
              {t('committeeYouthGroup', language)}
            </button>
            
            <button
              data-testid="quran-class-button"
              onClick={() => {
                window.open('https://quran.com', '_blank');
                setIsOpen(false);
              }}
              className="flex items-center gap-2 w-full py-2 text-slate-700 hover:text-emerald-700 font-medium transition-colors text-left"
            >
              <BookOpen className="w-4 h-4" />
              {t('quranClass', language)}
            </button>
            
            <button
              data-testid="masjid-gallery-button"
              onClick={() => {
                // Navigate to gallery page
                setIsOpen(false);
              }}
              className="flex items-center gap-2 w-full py-2 text-slate-700 hover:text-emerald-700 font-medium transition-colors text-left"
            >
              <ImageIcon className="w-4 h-4" />
              {t('masjidGallery', language)}
            </button>
            
            <button
              data-testid="halaqah-button"
              onClick={() => {
                window.open('https://quran.space/room/WWST7YYX5', '_blank');
                setIsOpen(false);
              }}
              className="flex items-center gap-2 w-full py-2 text-slate-700 hover:text-emerald-700 font-medium transition-colors text-left"
            >
              <Users className="w-4 h-4" />
              {t('halaqah', language)}
            </button>
            
            <button
              data-testid="meeting-room-button"
              onClick={() => {
                setShowMeetingRoomModal(true);
                setIsOpen(false);
              }}
              className="flex items-center gap-2 w-full py-2 text-slate-700 hover:text-emerald-700 font-medium transition-colors text-left"
            >
              <Video className="w-4 h-4" />
              {t('meetingRoom', language)}
            </button>
            
            <button
              data-testid="registration-button"
              onClick={() => {
                setShowRegistrationModal(true);
                setIsOpen(false);
              }}
              className="flex items-center gap-2 w-full py-2 text-slate-700 hover:text-emerald-700 font-medium transition-colors text-left"
            >
              <UserPlus className="w-4 h-4" />
              {t('registration', language)}
            </button>
            
            <button
              data-testid="donation-button-menu"
              onClick={() => {
                setShowDonationModal(true);
                setIsOpen(false);
              }}
              className="flex items-center gap-2 w-full py-2 text-emerald-700 hover:text-emerald-800 font-semibold transition-colors text-left"
            >
              <IndianRupee className="w-4 h-4" />
              {t('donateForMaintenance', language)}
            </button>
            
            <Link
              to="/admin/login"
              className="block py-2 text-slate-700 hover:text-emerald-700 font-medium transition-colors"
              onClick={() => setIsOpen(false)}
            >
              {t('admin', language)}
            </Link>
            
            <button
              data-testid="imam-button"
              onClick={() => {
                // Navigate to imam page
                setIsOpen(false);
              }}
              className="flex items-center gap-2 w-full py-2 text-slate-700 hover:text-emerald-700 font-medium transition-colors text-left"
            >
              <User className="w-4 h-4" />
              {t('imam', language)}
            </button>
            
            <button
              onClick={() => {
                openLanguageModal();
                setIsOpen(false);
              }}
              className="block py-2 text-slate-700 hover:text-emerald-700 font-medium transition-colors w-full text-left"
            >
              <Globe className="w-4 h-4 inline mr-2" />
              {t('language', language)}
            </button>
            
            <button
              data-testid="suggestions-button"
              onClick={() => {
                // Navigate to suggestions form
                setIsOpen(false);
              }}
              className="flex items-center gap-2 w-full py-2 text-slate-700 hover:text-emerald-700 font-medium transition-colors text-left"
            >
              <MessageSquare className="w-4 h-4" />
              {t('suggestions', language)}
            </button>
            
            <button
              data-testid="salah-group-button"
              onClick={() => {
                window.open('https://chat.whatsapp.com/F08eefsw6AiLrsnUPSwpam?mode=gi_t', '_blank');
                setIsOpen(false);
              }}
              className="flex items-center gap-2 w-full py-2 text-slate-700 hover:text-emerald-700 font-medium transition-colors text-left"
            >
              <MessageCircle className="w-4 h-4" />
              {t('salahGroup', language)}
            </button>
          </div>
        )}
      </div>
      
      <RegistrationModal 
        isOpen={showRegistrationModal} 
        onClose={() => setShowRegistrationModal(false)} 
      />
      <MeetingRoomModal 
        isOpen={showMeetingRoomModal} 
        onClose={() => setShowMeetingRoomModal(false)} 
      />
      <DonationPaymentModal 
        isOpen={showDonationModal} 
        onClose={() => setShowDonationModal(false)} 
      />
    </nav>
  );
};

export default Navbar;
