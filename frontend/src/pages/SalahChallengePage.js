import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Calendar, CheckCircle2, Flower2, BookOpen, Moon, LogIn } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { toast } from "sonner";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

const SalahChallengePage = () => {
  const [user, setUser] = useState(null);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [flowers, setFlowers] = useState([]);
  const { language } = useLanguage();

  // Initialize 30 days
  const days = Array.from({ length: 30 }, (_, i) => i + 1);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`, { withCredentials: true });
      setUser(response.data);
      fetchProgress();
    } catch (error) {
      console.log('Not authenticated');
      setLoading(false);
    }
  };

  const fetchProgress = async () => {
    try {
      const response = await axios.get(`${API}/salah-progress`, { withCredentials: true });
      setProgress(response.data);
    } catch (error) {
      console.error('Error fetching progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + '/salah-challenge';
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const getDayProgress = (day) => {
    return progress.find(p => p.day === day) || {
      fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false,
      quran: false, taraweeh: false
    };
  };

  const triggerFlowerAnimation = (count) => {
    const newFlowers = Array.from({ length: Math.min(count * 3, 15) }, (_, i) => ({
      id: Date.now() + i,
      left: Math.random() * 100,
      delay: Math.random() * 0.5,
      duration: 2 + Math.random() * 2,
      size: 20 + Math.random() * 20,
      rotation: Math.random() * 360
    }));
    
    setFlowers(prev => [...prev, ...newFlowers]);
    
    // Clean up flowers after animation
    setTimeout(() => {
      setFlowers(prev => prev.filter(f => !newFlowers.find(nf => nf.id === f.id)));
    }, 5000);
  };

  const handleToggle = async (day, field, currentValue) => {
    if (!user) return;

    const newValue = !currentValue;
    
    // Optimistic update
    setProgress(prev => {
      const existing = prev.find(p => p.day === day);
      if (existing) {
        return prev.map(p => p.day === day ? { ...p, [field]: newValue } : p);
      } else {
        return [...prev, { day, [field]: newValue }];
      }
    });

    // Trigger flower animation when completing
    if (newValue) {
      const dayProgress = getDayProgress(day);
      const completedCount = PRAYERS.filter(p => dayProgress[p] || p === field).length +
        (dayProgress.quran || field === 'quran' ? 1 : 0) +
        (dayProgress.taraweeh || field === 'taraweeh' ? 1 : 0);
      triggerFlowerAnimation(completedCount);
      toast.success(t('prayerCompleted', language));
    }

    try {
      await axios.post(`${API}/salah-progress`, {
        day,
        [field]: newValue
      }, { withCredentials: true });
    } catch (error) {
      console.error('Error updating progress:', error);
      toast.error('Failed to save progress');
      // Revert on error
      fetchProgress();
    }
  };

  const calculateStats = () => {
    let totalPrayers = 0;
    let totalQuran = 0;
    let totalTaraweeh = 0;

    progress.forEach(p => {
      PRAYERS.forEach(prayer => {
        if (p[prayer]) totalPrayers++;
      });
      if (p.quran) totalQuran++;
      if (p.taraweeh) totalTaraweeh++;
    });

    return { totalPrayers, totalQuran, totalTaraweeh };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] islamic-pattern">
        <Navbar />
        <div className="container mx-auto px-4 py-20 text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-purple-700 border-r-transparent"></div>
          <p className="mt-4 text-slate-600">{t('loading', language)}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] islamic-pattern relative overflow-hidden">
      {/* Flower animations */}
      {flowers.map(flower => (
        <div
          key={flower.id}
          className="fixed pointer-events-none z-50"
          style={{
            left: `${flower.left}%`,
            top: '-50px',
            animation: `fall ${flower.duration}s ease-in forwards`,
            animationDelay: `${flower.delay}s`
          }}
        >
          <Flower2 
            className="text-pink-500" 
            style={{ 
              width: flower.size, 
              height: flower.size,
              transform: `rotate(${flower.rotation}deg)`
            }} 
          />
        </div>
      ))}
      
      <style>{`
        @keyframes fall {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(360deg); opacity: 0; }
        }
      `}</style>

      <Navbar />
      
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-8 animate-fade-in-up">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-14 h-14 bg-purple-600 rounded-full flex items-center justify-center">
              <Calendar className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold font-serif text-purple-900">
              {t('thirtyDaysChallenge', language)}
            </h1>
          </div>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            {t('trackSpiritualJourney', language)}
          </p>
        </div>

        {!user ? (
          <Card className="max-w-md mx-auto p-8 text-center">
            <LogIn className="w-16 h-16 text-purple-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-purple-900 mb-4">{t('loginToTrack', language)}</h2>
            <p className="text-slate-600 mb-6">{t('loginDescription', language)}</p>
            <Button
              onClick={handleGoogleLogin}
              className="bg-white border-2 border-slate-200 text-slate-700 hover:bg-slate-50 px-8 py-6 rounded-full font-semibold flex items-center gap-3 mx-auto"
            >
              <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
              {t('signInWithGoogle', language)}
            </Button>
          </Card>
        ) : (
          <>
            {/* User Info & Stats */}
            <div className="mb-8">
              <Card className="p-6 bg-gradient-to-r from-purple-50 to-pink-50">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <img 
                      src={user.picture || 'https://via.placeholder.com/50'} 
                      alt={user.name}
                      className="w-14 h-14 rounded-full border-3 border-purple-300"
                    />
                    <div>
                      <p className="font-bold text-purple-900 text-lg">{user.name}</p>
                      <p className="text-slate-600 text-sm">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex gap-6">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-purple-700">{stats.totalPrayers}</p>
                      <p className="text-sm text-slate-600">{t('prayersCompleted', language)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-3xl font-bold text-emerald-700">{stats.totalQuran}</p>
                      <p className="text-sm text-slate-600">{t('quranDays', language)}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-3xl font-bold text-amber-600">{stats.totalTaraweeh}</p>
                      <p className="text-sm text-slate-600">{t('taraweehDays', language)}</p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {days.map(day => {
                const dayProgress = getDayProgress(day);
                const completedPrayers = PRAYERS.filter(p => dayProgress[p]).length;
                const allComplete = completedPrayers === 5 && dayProgress.quran && dayProgress.taraweeh;
                
                return (
                  <Card 
                    key={day}
                    data-testid={`salah-day-${day}`}
                    className={`p-4 transition-all duration-300 ${
                      allComplete 
                        ? 'bg-gradient-to-br from-purple-100 to-pink-100 border-2 border-purple-300 shadow-lg' 
                        : 'bg-white hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <span className="bg-purple-600 text-white text-sm font-bold px-3 py-1 rounded-full">
                          {t('day', language)} {day}
                        </span>
                        {allComplete && (
                          <Flower2 className="w-5 h-5 text-pink-500 animate-pulse" />
                        )}
                      </div>
                      <span className="text-sm text-slate-500">
                        {completedPrayers}/5 {t('prayers', language)}
                      </span>
                    </div>

                    {/* 5 Daily Prayers */}
                    <div className="grid grid-cols-5 gap-2 mb-4">
                      {PRAYERS.map(prayer => (
                        <button
                          key={prayer}
                          onClick={() => handleToggle(day, prayer, dayProgress[prayer])}
                          className={`flex flex-col items-center p-2 rounded-lg transition-all duration-200 ${
                            dayProgress[prayer]
                              ? 'bg-purple-600 text-white shadow-md transform scale-105'
                              : 'bg-slate-100 text-slate-600 hover:bg-purple-100'
                          }`}
                        >
                          <CheckCircle2 className={`w-5 h-5 mb-1 ${dayProgress[prayer] ? 'animate-bounce' : ''}`} />
                          <span className="text-xs font-medium capitalize">{t(prayer, language)}</span>
                        </button>
                      ))}
                    </div>

                    {/* Quran & Taraweeh */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleToggle(day, 'quran', dayProgress.quran)}
                        className={`flex-1 flex items-center justify-center gap-2 p-2 rounded-lg transition-all duration-200 ${
                          dayProgress.quran
                            ? 'bg-emerald-600 text-white shadow-md'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        <BookOpen className={`w-4 h-4 ${dayProgress.quran ? 'animate-pulse' : ''}`} />
                        <span className="text-sm font-medium">{t('quran', language)}</span>
                      </button>
                      <button
                        onClick={() => handleToggle(day, 'taraweeh', dayProgress.taraweeh)}
                        className={`flex-1 flex items-center justify-center gap-2 p-2 rounded-lg transition-all duration-200 ${
                          dayProgress.taraweeh
                            ? 'bg-amber-500 text-white shadow-md'
                            : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                        }`}
                      >
                        <Moon className={`w-4 h-4 ${dayProgress.taraweeh ? 'animate-pulse' : ''}`} />
                        <span className="text-sm font-medium">{t('taraweeh', language)}</span>
                      </button>
                    </div>
                  </Card>
                );
              })}
            </div>
          </>
        )}
      </div>
      
      <Footer />
    </div>
  );
};

export default SalahChallengePage;
