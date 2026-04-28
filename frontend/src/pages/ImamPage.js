import { useState, useEffect } from "react";
import axios from "axios";
import { User, Phone, Star } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ImamPage = () => {
  const [imam, setImam] = useState(null);
  const [loading, setLoading] = useState(true);
  const { language } = useLanguage();

  useEffect(() => {
    fetchImam();
  }, []);

  const fetchImam = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/imam`);
      setImam(response.data);
    } catch (error) {
      console.error('Error fetching imam info:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] islamic-pattern">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12 animate-fade-in-up">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 bg-emerald-700 rounded-full flex items-center justify-center">
              <Star className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold font-serif text-emerald-900">
              {t('imamTitle', language)}
            </h1>
          </div>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            {t('imamSubtitle', language)}
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-emerald-700 border-r-transparent"></div>
            <p className="mt-4 text-slate-600">{t('loading', language)}</p>
          </div>
        ) : !imam ? (
          <div className="text-center py-20">
            <User className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 text-lg">{t('noImamInfo', language)}</p>
          </div>
        ) : (
          <div className="max-w-lg mx-auto">
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-100">
              {/* Photo Section */}
              <div className="relative">
                <div className="aspect-square w-full bg-gradient-to-br from-emerald-100 to-emerald-50">
                  <img
                    src={imam.photo_url}
                    alt={imam.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      // Show fallback icon using React state instead of innerHTML
                      const fallbackDiv = document.createElement('div');
                      fallbackDiv.className = 'w-full h-full flex items-center justify-center';
                      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                      svg.setAttribute('class', 'w-32 h-32 text-emerald-200');
                      svg.setAttribute('fill', 'currentColor');
                      svg.setAttribute('viewBox', '0 0 24 24');
                      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
                      path.setAttribute('d', 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z');
                      svg.appendChild(path);
                      fallbackDiv.appendChild(svg);
                      e.target.parentElement.appendChild(fallbackDiv);
                    }}
                  />
                </div>
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-6">
                  <h2 className="text-3xl font-bold text-white font-serif">{imam.name}</h2>
                  <p className="text-emerald-200 font-medium mt-1">{t('imamOfMasjid', language)}</p>
                </div>
              </div>
              
              {/* Contact Info */}
              <div className="p-6">
                <div className="flex items-center gap-4 p-4 bg-emerald-50 rounded-xl">
                  <div className="w-12 h-12 bg-emerald-700 rounded-full flex items-center justify-center">
                    <Phone className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">{t('contactNumber', language)}</p>
                    <p className="text-xl font-bold text-emerald-900">{imam.contact_number}</p>
                  </div>
                </div>
                
                <div className="mt-6 text-center">
                  <a
                    href={`tel:${imam.contact_number}`}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-700 text-white rounded-full font-medium hover:bg-emerald-800 transition-colors"
                  >
                    <Phone className="w-5 h-5" />
                    {t('callNow', language)}
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      
      <Footer />
    </div>
  );
};

export default ImamPage;
