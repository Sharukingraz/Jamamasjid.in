import { Link } from "react-router-dom";
import { Calendar, ArrowRight } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";

const SalahSection = () => {
  const { language } = useLanguage();
  
  return (
    <Card data-testid="salah-section" className="bg-gradient-to-br from-purple-50 to-white p-8 rounded-2xl shadow-lg border-2 border-purple-100">
      <div className="flex flex-col md:flex-row items-center gap-8">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold font-serif text-purple-900">
              {t('thirtyDaysChallenge', language)}
            </h2>
          </div>
          <p className="text-slate-600 mb-6 text-lg">
            {t('ramzanDescription', language)}
          </p>
          <Link to="/salah-challenge">
            <Button
              data-testid="view-salah-challenge-button"
              className="bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 text-white px-10 py-7 text-xl font-bold rounded-full shadow-xl hover:shadow-purple-300 transition-all transform hover:scale-105 flex items-center gap-3"
            >
              <Calendar className="w-6 h-6" />
              {t('thirtyDayChallengeTracker', language)}
              <ArrowRight className="w-6 h-6" />
            </Button>
          </Link>
        </div>
        <div className="flex-shrink-0">
          <div className="w-64 h-64 bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl flex items-center justify-center shadow-2xl">
            <div className="text-center text-white">
              <p className="text-6xl font-bold mb-2">30</p>
              <p className="text-xl font-semibold">{t('daysOfGrowth', language)}</p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default SalahSection;
