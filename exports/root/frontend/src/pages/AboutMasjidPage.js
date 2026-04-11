import { Info, Clock, MapPin } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";

const AboutMasjidPage = () => {
  const { language } = useLanguage();

  return (
    <div className="min-h-screen bg-[#F8FAFC] islamic-pattern">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12 animate-fade-in-up">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 bg-emerald-700 rounded-full flex items-center justify-center">
              <Info className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold font-serif text-emerald-900">
              {t('aboutMasjidTitle', language)}
            </h1>
          </div>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            {t('aboutMasjidSubtitle', language)}
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          {/* Location Card */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border border-slate-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                <MapPin className="w-5 h-5 text-emerald-700" />
              </div>
              <h2 className="text-xl font-bold text-emerald-900">{t('location', language)}</h2>
            </div>
            <p className="text-slate-600 text-lg">Khorad Mahagama Godda, Jharkhand</p>
          </div>

          {/* History Section - Coming Soon */}
          <div className="bg-white rounded-xl shadow-lg p-8 border border-slate-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                <Clock className="w-5 h-5 text-emerald-700" />
              </div>
              <h2 className="text-xl font-bold text-emerald-900">{t('historyOfMasjid', language)}</h2>
            </div>
            
            <div className="text-center py-12">
              <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Clock className="w-12 h-12 text-emerald-300" />
              </div>
              <h3 className="text-2xl font-bold text-emerald-800 mb-3">{t('comingSoon', language)}</h3>
              <p className="text-slate-500 max-w-md mx-auto">
                {t('historyComingSoon', language)}
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default AboutMasjidPage;
