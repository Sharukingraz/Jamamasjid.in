import { Link } from "react-router-dom";
import { Calendar, CheckCircle2 } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";

const RamzanSection = () => {
  const { language } = useLanguage();
  
  return (
    <Card data-testid="ramzan-section" className="bg-gradient-to-br from-purple-50 to-white p-8 rounded-2xl shadow-lg border-2 border-purple-100">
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
          <div className="flex flex-wrap gap-4 mb-6">
            <div className="flex items-center gap-2 bg-purple-100 px-4 py-2 rounded-full">
              <CheckCircle2 className="w-5 h-5 text-purple-700" />
              <span className="text-sm font-medium text-purple-900">{t('fiveTimesPrayer', language)}</span>
            </div>
            <div className="flex items-center gap-2 bg-purple-100 px-4 py-2 rounded-full">
              <CheckCircle2 className="w-5 h-5 text-purple-700" />
              <span className="text-sm font-medium text-purple-900">{t('quranRecitation', language)}</span>
            </div>
            <div className="flex items-center gap-2 bg-purple-100 px-4 py-2 rounded-full">
              <CheckCircle2 className="w-5 h-5 text-purple-700" />
              <span className="text-sm font-medium text-purple-900">{t('taraweeh', language)}</span>
            </div>
          </div>
          <Link to="/ramzan-challenge">
            <Button
              data-testid="view-ramzan-challenge-button"
              className="bg-purple-700 hover:bg-purple-800 text-white px-8 py-6 text-lg rounded-full shadow-lg hover:shadow-purple-200 transition-all"
            >
              {t('viewChallengeTracker', language)}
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

export default RamzanSection;
