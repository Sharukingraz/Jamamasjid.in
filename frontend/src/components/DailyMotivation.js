import { useState, useEffect } from "react";
import axios from "axios";
import { ChevronLeft, ChevronRight, Star, Moon } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DailyMotivation = () => {
  const { language } = useLanguage();
  const [quotes, setQuotes] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuotes();
  }, []);

  const fetchQuotes = async () => {
    try {
      const response = await axios.get(`${API}/daily-quotes`);
      setQuotes(response.data);
    } catch (error) {
      console.error('Error fetching quotes:', error);
    } finally {
      setLoading(false);
    }
  };

  const nextQuote = () => {
    setCurrentIndex((prev) => (prev + 1) % quotes.length);
  };

  const prevQuote = () => {
    setCurrentIndex((prev) => (prev - 1 + quotes.length) % quotes.length);
  };

  if (loading) {
    return (
      <div data-testid="daily-motivation-loading" className="bg-gradient-to-br from-[#5D1A1A] to-[#8B2323] rounded-2xl p-6 shadow-xl animate-pulse">
        <div className="h-48"></div>
      </div>
    );
  }

  if (quotes.length === 0) {
    return null; // Don't show if no quotes
  }

  const currentQuote = quotes[currentIndex];

  return (
    <div 
      data-testid="daily-motivation"
      className="bg-gradient-to-br from-[#5D1A1A] via-[#7B2424] to-[#8B2323] rounded-2xl p-6 shadow-xl relative overflow-hidden"
    >
      {/* Decorative elements */}
      <div className="absolute top-4 left-4 opacity-20">
        <div className="w-16 h-16 border-2 border-amber-400 rounded-full"></div>
      </div>
      <div className="absolute bottom-4 right-4 opacity-20">
        <div className="w-12 h-12 border-2 border-amber-400 rounded-full"></div>
      </div>

      {/* Header */}
      <div className="flex items-center gap-2 mb-6">
        <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
        <h3 className="text-amber-400 font-bold text-lg">
          {t('dailyMotivation', language)} / روزانہ ترغیب
        </h3>
      </div>

      {/* Moon and Star Icon */}
      <div className="flex justify-center mb-4">
        <div className="relative">
          <Moon className="w-8 h-8 text-amber-400" />
          <Star className="w-3 h-3 text-amber-400 fill-amber-400 absolute -top-1 -right-1" />
        </div>
      </div>

      {/* English Quote */}
      <div className="text-center mb-4">
        <p className="text-white text-lg md:text-xl font-serif italic leading-relaxed px-4">
          "{currentQuote.quote_english}"
        </p>
      </div>

      {/* Source */}
      <div className="text-center mb-4">
        <p className="text-amber-400 font-medium">— {currentQuote.source}</p>
      </div>

      {/* Divider */}
      <div className="border-t border-amber-900/50 my-4"></div>

      {/* Urdu Translation */}
      {currentQuote.quote_urdu && (
        <div className="text-center mb-4">
          <p className="text-amber-200 text-lg font-urdu leading-relaxed px-4" dir="rtl">
            {currentQuote.quote_urdu}
          </p>
        </div>
      )}

      {/* Navigation */}
      {quotes.length > 1 && (
        <>
          <div className="border-t border-amber-900/50 my-4"></div>
          <div className="flex items-center justify-between">
            <button
              data-testid="prev-quote-btn"
              onClick={prevQuote}
              className="w-10 h-10 rounded-full bg-amber-900/30 hover:bg-amber-900/50 flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-amber-400" />
            </button>
            
            <span className="text-amber-400/70 text-sm">
              {currentIndex + 1}/{quotes.length} · {quotes.length} {t('quotes', language)}
            </span>
            
            <button
              data-testid="next-quote-btn"
              onClick={nextQuote}
              className="w-10 h-10 rounded-full bg-amber-900/30 hover:bg-amber-900/50 flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-amber-400" />
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default DailyMotivation;
