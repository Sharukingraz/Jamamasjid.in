import { Gamepad2, Sparkles } from "lucide-react";
import { Card } from "./ui/card";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";

const IslamicGameZone = () => {
  const { language } = useLanguage();

  return (
    <Card 
      data-testid="islamic-game-zone" 
      className="bg-gradient-to-br from-purple-50 to-indigo-50 p-8 rounded-2xl shadow-lg border-2 border-purple-100 relative overflow-hidden"
    >
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-200 rounded-full -translate-y-1/2 translate-x-1/2 opacity-30"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-indigo-200 rounded-full translate-y-1/2 -translate-x-1/2 opacity-30"></div>
      
      <div className="text-center max-w-2xl mx-auto relative z-10">
        <div className="w-20 h-20 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg transform rotate-3 hover:rotate-0 transition-transform duration-300">
          <Gamepad2 className="w-10 h-10 text-white" />
        </div>
        
        <h2 className="text-3xl md:text-4xl font-bold font-serif text-purple-900 mb-3">
          {t('islamicGameZone', language)}
        </h2>
        
        <p className="text-slate-600 mb-6">
          {t('islamicGameZoneDescription', language)}
        </p>
        
        <div className="inline-flex items-center gap-2 bg-white px-6 py-3 rounded-full border-2 border-purple-200 text-purple-700 font-semibold shadow-sm">
          <Sparkles className="w-5 h-5 animate-pulse" />
          <span>{t('comingSoon', language)}</span>
          <Sparkles className="w-5 h-5 animate-pulse" />
        </div>
        
        <p className="text-sm text-slate-500 mt-4">
          {t('islamicGamesPreview', language)}
        </p>
      </div>
    </Card>
  );
};

export default IslamicGameZone;
