import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, Home, Globe } from "lucide-react";
import { Button } from "./ui/button";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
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
            <Link
              to="/ramzan-challenge"
              className="block py-2 text-slate-700 hover:text-emerald-700 font-medium transition-colors"
              onClick={() => setIsOpen(false)}
            >
              {t('ramzanChallenge', language)}
            </Link>
            <Link
              to="/admin/login"
              className="block py-2 text-slate-700 hover:text-emerald-700 font-medium transition-colors"
              onClick={() => setIsOpen(false)}
            >
              {t('admin', language)}
            </Link>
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
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
