import { Heart } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";

const DonationSection = () => {
  const { language } = useLanguage();
  
  return (
    <Card data-testid="donation-section" className="bg-gradient-to-br from-emerald-50 to-white p-8 rounded-2xl shadow-lg border-2 border-emerald-100">
      <div className="text-center max-w-2xl mx-auto">
        <div className="w-16 h-16 bg-emerald-700 rounded-full flex items-center justify-center mx-auto mb-4">
          <Heart className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl md:text-4xl font-bold font-serif text-emerald-900 mb-3">
          {t('supportOurMasjid', language)}
        </h2>
        <p className="text-slate-600 mb-6">
          {t('donationDescription', language)}
        </p>
        <Button
          data-testid="donation-button"
          disabled
          className="bg-slate-400 text-white px-8 py-6 text-lg rounded-full cursor-not-allowed"
        >
          {t('comingSoon', language)}
        </Button>
        <p className="text-sm text-slate-500 mt-3">{t('donationComingSoon', language)}</p>
      </div>
    </Card>
  );
};

export default DonationSection;
