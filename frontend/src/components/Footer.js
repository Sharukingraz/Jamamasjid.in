import { MapPin } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";

const Footer = () => {
  const { language } = useLanguage();
  
  return (
    <footer className="bg-emerald-900 text-white py-8 mt-16">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            <span className="text-sm">{t('location', language)}</span>
          </div>
          <div className="text-sm text-center md:text-right">
            <p>{t('allRightsReserved', language)}</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
