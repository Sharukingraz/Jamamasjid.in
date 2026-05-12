import { useState, useEffect } from "react";
import axios from "axios";
import { ChevronLeft, ChevronRight } from "lucide-react";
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
      <div data-testid="daily-motivation-loading" className="relative rounded-3xl overflow-hidden animate-pulse">
        <div className="h-80 bg-gradient-to-br from-[#4A1515] to-[#2D0A0A]"></div>
      </div>
    );
  }

  if (quotes.length === 0) {
    return null;
  }

  const currentQuote = quotes[currentIndex];

  return (
    <div 
      data-testid="daily-motivation"
      className="relative rounded-3xl overflow-hidden shadow-2xl"
    >
      {/* Main Background with multiple gradients */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#5D1A1A] via-[#7B2424] to-[#4A1515]"></div>
      
      {/* Decorative Islamic Pattern Overlay */}
      <div className="absolute inset-0 opacity-10">
        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <pattern id="islamicPattern" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="10" cy="10" r="8" fill="none" stroke="#D4AF37" strokeWidth="0.5"/>
              <circle cx="10" cy="10" r="4" fill="none" stroke="#D4AF37" strokeWidth="0.3"/>
              <path d="M10 2 L10 18 M2 10 L18 10" stroke="#D4AF37" strokeWidth="0.2"/>
            </pattern>
          </defs>
          <rect width="100" height="100" fill="url(#islamicPattern)"/>
        </svg>
      </div>

      {/* Decorative Corner Elements */}
      <div className="absolute top-0 left-0 w-32 h-32">
        <svg viewBox="0 0 100 100" className="w-full h-full opacity-20">
          <path d="M0 0 Q50 0 50 50 Q50 0 100 0" fill="none" stroke="#D4AF37" strokeWidth="2"/>
          <circle cx="25" cy="25" r="15" fill="none" stroke="#D4AF37" strokeWidth="1"/>
          <circle cx="25" cy="25" r="8" fill="none" stroke="#D4AF37" strokeWidth="0.5"/>
        </svg>
      </div>
      <div className="absolute top-0 right-0 w-32 h-32 transform rotate-90">
        <svg viewBox="0 0 100 100" className="w-full h-full opacity-20">
          <path d="M0 0 Q50 0 50 50 Q50 0 100 0" fill="none" stroke="#D4AF37" strokeWidth="2"/>
          <circle cx="25" cy="25" r="15" fill="none" stroke="#D4AF37" strokeWidth="1"/>
          <circle cx="25" cy="25" r="8" fill="none" stroke="#D4AF37" strokeWidth="0.5"/>
        </svg>
      </div>
      <div className="absolute bottom-0 left-0 w-32 h-32 transform -rotate-90">
        <svg viewBox="0 0 100 100" className="w-full h-full opacity-20">
          <path d="M0 0 Q50 0 50 50 Q50 0 100 0" fill="none" stroke="#D4AF37" strokeWidth="2"/>
          <circle cx="25" cy="25" r="15" fill="none" stroke="#D4AF37" strokeWidth="1"/>
        </svg>
      </div>
      <div className="absolute bottom-0 right-0 w-32 h-32 transform rotate-180">
        <svg viewBox="0 0 100 100" className="w-full h-full opacity-20">
          <path d="M0 0 Q50 0 50 50 Q50 0 100 0" fill="none" stroke="#D4AF37" strokeWidth="2"/>
          <circle cx="25" cy="25" r="15" fill="none" stroke="#D4AF37" strokeWidth="1"/>
        </svg>
      </div>

      {/* Glowing orbs */}
      <div className="absolute top-10 right-20 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-10 left-20 w-32 h-32 bg-amber-400/10 rounded-full blur-2xl animate-pulse" style={{animationDelay: '1s'}}></div>

      {/* Content Container */}
      <div className="relative z-10 p-8 md:p-12">
        {/* Header with decorative line */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-amber-400 to-transparent"></div>
          <div className="flex items-center gap-3">
            <svg className="w-6 h-6 text-amber-400" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/>
            </svg>
            <h3 className="text-amber-400 font-bold text-xl md:text-2xl tracking-wide">
              {t('dailyMotivation', language)}
            </h3>
            <span className="text-amber-400/60 text-lg">|</span>
            <span className="text-amber-300 font-urdu text-xl">روزانہ ترغیب</span>
            <svg className="w-6 h-6 text-amber-400" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/>
            </svg>
          </div>
          <div className="h-px w-16 bg-gradient-to-r from-transparent via-amber-400 to-transparent"></div>
        </div>

        {/* Crescent Moon and Star - Central Icon */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <svg className="w-16 h-16 text-amber-400 drop-shadow-lg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z"/>
            </svg>
            <svg className="w-5 h-5 text-amber-300 absolute -top-1 -right-1 animate-pulse" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/>
            </svg>
            <svg className="w-3 h-3 text-amber-200 absolute top-0 right-6 animate-pulse" style={{animationDelay: '0.5s'}} viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/>
            </svg>
          </div>
        </div>

        {/* Quote Frame */}
        <div className="relative max-w-4xl mx-auto">
          {/* Decorative quote marks */}
          <div className="absolute -top-4 -left-2 text-amber-400/30 text-7xl font-serif">"</div>
          <div className="absolute -bottom-8 -right-2 text-amber-400/30 text-7xl font-serif rotate-180">"</div>
          
          {/* English Quote */}
          <div className="text-center px-8 md:px-16 mb-6">
            <p className="text-white text-xl md:text-2xl lg:text-3xl font-serif italic leading-relaxed drop-shadow-lg">
              {currentQuote.quote_english}
            </p>
          </div>

          {/* Source with decorative elements */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="h-px w-8 bg-amber-400/50"></div>
            <p className="text-amber-400 font-semibold text-lg tracking-wider">— {currentQuote.source}</p>
            <div className="h-px w-8 bg-amber-400/50"></div>
          </div>

          {/* Decorative Divider */}
          <div className="flex items-center justify-center gap-2 my-6">
            <div className="w-20 h-px bg-gradient-to-r from-transparent to-amber-500/50"></div>
            <svg className="w-4 h-4 text-amber-400" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L13.09 5.26L16 6L13.09 6.74L12 10L10.91 6.74L8 6L10.91 5.26L12 2Z"/>
            </svg>
            <div className="w-8 h-px bg-amber-500/50"></div>
            <svg className="w-6 h-6 text-amber-400" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L13.09 5.26L16 6L13.09 6.74L12 10L10.91 6.74L8 6L10.91 5.26L12 2Z"/>
            </svg>
            <div className="w-8 h-px bg-amber-500/50"></div>
            <svg className="w-4 h-4 text-amber-400" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L13.09 5.26L16 6L13.09 6.74L12 10L10.91 6.74L8 6L10.91 5.26L12 2Z"/>
            </svg>
            <div className="w-20 h-px bg-gradient-to-l from-transparent to-amber-500/50"></div>
          </div>

          {/* Urdu Translation */}
          {currentQuote.quote_urdu && (
            <div className="text-center px-8 md:px-16">
              <p className="text-amber-200/90 text-lg md:text-xl lg:text-2xl font-urdu leading-relaxed" dir="rtl">
                {currentQuote.quote_urdu}
              </p>
            </div>
          )}
        </div>

        {/* Navigation */}
        {quotes.length > 1 && (
          <div className="mt-10">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-16 h-px bg-gradient-to-r from-transparent to-amber-500/30"></div>
              <svg className="w-3 h-3 text-amber-400/50" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="12" r="10"/>
              </svg>
              <div className="w-16 h-px bg-gradient-to-l from-transparent to-amber-500/30"></div>
            </div>
            
            <div className="flex items-center justify-center gap-6">
              <button
                data-testid="prev-quote-btn"
                onClick={prevQuote}
                className="group w-12 h-12 rounded-full bg-gradient-to-br from-amber-900/40 to-amber-800/20 border border-amber-400/30 flex items-center justify-center transition-all duration-300 hover:from-amber-800/60 hover:to-amber-700/40 hover:border-amber-400/60 hover:scale-110"
              >
                <ChevronLeft className="w-6 h-6 text-amber-400 group-hover:text-amber-300 transition-colors" />
              </button>
              
              <div className="flex items-center gap-2">
                {quotes.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentIndex(idx)}
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      idx === currentIndex 
                        ? 'w-6 bg-amber-400' 
                        : 'bg-amber-400/30 hover:bg-amber-400/50'
                    }`}
                  />
                ))}
              </div>
              
              <button
                data-testid="next-quote-btn"
                onClick={nextQuote}
                className="group w-12 h-12 rounded-full bg-gradient-to-br from-amber-900/40 to-amber-800/20 border border-amber-400/30 flex items-center justify-center transition-all duration-300 hover:from-amber-800/60 hover:to-amber-700/40 hover:border-amber-400/60 hover:scale-110"
              >
                <ChevronRight className="w-6 h-6 text-amber-400 group-hover:text-amber-300 transition-colors" />
              </button>
            </div>
            
            <p className="text-center text-amber-400/50 text-sm mt-4">
              {currentIndex + 1} / {quotes.length} · {quotes.length} {t('quotes', language)}
            </p>
          </div>
        )}
      </div>

      {/* Bottom decorative border */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-amber-400/50 to-transparent"></div>
    </div>
  );
};

export default DailyMotivation;
