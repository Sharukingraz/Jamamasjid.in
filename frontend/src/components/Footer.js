import { useState, useEffect } from "react";
import axios from "axios";
import { MapPin, Mail, Users, Send, Loader2, CheckCircle } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Footer = () => {
  const { language } = useLanguage();
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [visitorCount, setVisitorCount] = useState(0);
  
  const whatsappGroupLink = "https://chat.whatsapp.com/F08eefsw6AiLrsnUPSwpam?mode=gi_t";
  const googleMapsLink = "https://maps.app.goo.gl/BCL8hyj3opxndt5UA";
  
  // Social media links
  const socialLinks = {
    instagram: "https://www.instagram.com/thelunarperspectivee?igsh=bng0dzExdW9zeXdh",
    facebook: "https://facebook.com",
    twitter: "https://twitter.com",
    youtube: "https://youtube.com/@ramshasultankhan?si=VkNnIPx8ygxeG9Yi"
  };

  useEffect(() => {
    // Track visit and get visitor count
    trackVisit();
  }, []);

  const trackVisit = async () => {
    try {
      const response = await axios.post(`${API}/track-visit`);
      setVisitorCount(response.data.total_visits);
    } catch (error) {
      // Fallback: just get the count
      try {
        const countResponse = await axios.get(`${API}/visitor-count`);
        setVisitorCount(countResponse.data.total_visits);
      } catch (e) {
        console.error('Error getting visitor count:', e);
      }
    }
  };

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error(t('enterEmailAddress', language));
      return;
    }

    setSubscribing(true);
    try {
      await axios.post(`${API}/subscribe`, { email });
      setSubscribed(true);
      setEmail("");
      toast.success(t('subscriptionSuccess', language));
    } catch (error) {
      const message = error.response?.data?.detail || t('subscriptionError', language);
      toast.error(message);
    } finally {
      setSubscribing(false);
    }
  };
  
  return (
    <footer className="bg-emerald-900 text-white py-8 mt-16">
      <div className="container mx-auto px-4">
        <div className="flex flex-col gap-8">
          {/* Subscription & Visitor Count Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-emerald-700">
            {/* Email Subscription */}
            <div className="bg-emerald-800/50 p-6 rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <Mail className="w-5 h-5 text-emerald-300" />
                <h3 className="font-semibold text-lg">{t('subscribeForUpdates', language)}</h3>
              </div>
              <p className="text-emerald-200 text-sm mb-4">{t('subscribeDescription', language)}</p>
              
              {!subscribed ? (
                <form onSubmit={handleSubscribe} className="flex gap-2">
                  <Input
                    data-testid="subscribe-email-input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('enterYourEmail', language)}
                    className="flex-1 bg-white/10 border-emerald-600 text-white placeholder:text-emerald-300"
                  />
                  <Button
                    data-testid="subscribe-button"
                    type="submit"
                    disabled={subscribing}
                    className="bg-emerald-500 hover:bg-emerald-400 text-white px-4"
                  >
                    {subscribing ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </Button>
                </form>
              ) : (
                <div className="flex items-center gap-2 text-emerald-300">
                  <CheckCircle className="w-5 h-5" />
                  <span>{t('thankYouSubscribing', language)}</span>
                </div>
              )}
            </div>

            {/* Visitor Counter */}
            <div className="bg-emerald-800/50 p-6 rounded-xl flex flex-col items-center justify-center">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-5 h-5 text-emerald-300" />
                <h3 className="font-semibold text-lg">{t('totalVisitors', language)}</h3>
              </div>
              <div className="text-4xl font-bold text-emerald-300">
                {visitorCount.toLocaleString('en-IN')}
              </div>
              <p className="text-emerald-200 text-sm mt-1">{t('visitorsMessage', language)}</p>
            </div>
          </div>

          {/* Help Desk Section */}
          <div className="bg-emerald-800/50 p-4 rounded-xl flex flex-col md:flex-row items-center justify-center gap-4">
            <div className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-amber-400" />
              <span className="font-semibold text-amber-400">{t('helpDesk', language)}:</span>
            </div>
            <a 
              href="mailto:jamamasjidkhorad@gmail.com"
              data-testid="helpdesk-email"
              className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-emerald-900 px-4 py-2 rounded-full font-semibold transition-all hover:scale-105"
            >
              <Mail className="w-4 h-4" />
              jamamasjidkhorad@gmail.com
            </a>
          </div>

          {/* Top Section */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              <span className="text-sm">{t('location', language)}</span>
            </div>
            
            <div className="flex flex-col gap-3">
              <a
                href={whatsappGroupLink}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="whatsapp-group-link"
                className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20BA5A] text-white px-6 py-3 rounded-full font-semibold transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                </svg>
                <span className="text-sm md:text-base">{t('joinWhatsAppGroup', language)}</span>
              </a>
              
              <a
                href={googleMapsLink}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="google-maps-link"
                className="flex items-center justify-center gap-2 bg-[#4285F4] hover:bg-[#357AE8] text-white px-6 py-3 rounded-full font-semibold transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                </svg>
                <span className="text-sm md:text-base">{t('viewOnMap', language)}</span>
              </a>
            </div>
            
            <div className="text-sm text-center md:text-right">
              <p>{t('allRightsReserved', language)}</p>
            </div>
          </div>
          
          {/* Social Media Section */}
          <div className="border-t border-emerald-700 pt-6">
            <div className="flex flex-col items-center gap-4">
              <p className="text-sm font-semibold">{t('followUs', language)}</p>
              <div className="flex items-center gap-6">
                <a
                  href={socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:scale-110 transition-transform"
                  aria-label="Instagram"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </a>
                
                <a
                  href={socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:scale-110 transition-transform"
                  aria-label="Facebook"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </a>
                
                <a
                  href={socialLinks.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:scale-110 transition-transform"
                  aria-label="Twitter"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                  </svg>
                </a>
                
                <a
                  href={socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:scale-110 transition-transform"
                  aria-label="YouTube"
                >
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
