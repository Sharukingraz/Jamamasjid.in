import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Calendar, CheckCircle2, Flower2, BookOpen, Moon, LogIn, Lock, Clock } from "lucide-react";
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
  const [prayerTimes, setPrayerTimes] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const { language } = useLanguage();

  // Calculate current day (1-30)
  const getCurrentDay = () => {
    // For demo, we'll use day 1. In production, you can calculate based on challenge start date
    const startDate = new Date('2026-01-01'); // Set your challenge start date
    const today = new Date();
    const diffTime = Math.abs(today - startDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.min(Math.max(diffDays, 1), 30); // Clamp between 1 and 30
  };

  const currentDay = getCurrentDay();

  // Initialize 30 days
  const days = Array.from({ length: 30 }, (_, i) => i + 1);

  useEffect(() => {
    checkAuth();
    fetchPrayerTimes();
    
    // Update current time every minute
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchPrayerTimes = async () => {
    try {
      const response = await axios.get(`${API}/prayer-times`);
      setPrayerTimes(response.data);
    } catch (error) {
      console.error('Error fetching prayer times:', error);
    }
  };

  // Convert prayer time string (e.g., "05:15") to today's Date object
  const getPrayerDateTime = (timeStr) => {
    if (!timeStr) return null;
    const [hours, minutes] = timeStr.split(':').map(Number);
    const today = new Date();
    today.setHours(hours, minutes, 0, 0);
    return today;
  };

  // Check if a prayer time has passed
  const isPrayerTimePassed = (prayer) => {
    if (!prayerTimes) return false;
    const prayerTime = getPrayerDateTime(prayerTimes[prayer]);
    if (!prayerTime) return false;
    return currentTime >= prayerTime;
  };

  // Get human-readable time until prayer is available
  const getTimeUntilPrayer = (prayer) => {
    if (!prayerTimes) return null;
    const prayerTime = getPrayerDateTime(prayerTimes[prayer]);
    if (!prayerTime) return null;
    if (currentTime >= prayerTime) return null;
    
    const diff = prayerTime - currentTime;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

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
    if (!user) {
      handleGoogleLogin();
      return;
    }
    
    // Only allow toggling for current day
    if (day !== currentDay) {
      toast.error(t('onlyCurrentDayAllowed', language));
      return;
    }

    // Check if prayer time has passed (only for the 5 daily prayers)
    if (PRAYERS.includes(field) && !isPrayerTimePassed(field)) {
      const timeUntil = getTimeUntilPrayer(field);
      toast.error(`${t(field, language)} ${t('prayerNotYetTime', language)} (${timeUntil})`);
      return;
    }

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
              {t('thirtyDayChallengeTracker', language)}
            </h1>
          </div>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            {t('trackSpiritualJourney', language)}
          </p>
        </div>

        {/* Google Login Section - Always shown at top if not logged in */}
        {!user && (
          <Card className="max-w-lg mx-auto p-8 mb-8 bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
                <LogIn className="w-8 h-8 text-purple-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-purple-900">{t('loginToTrack', language)}</h2>
                <p className="text-slate-600">{t('loginDescription', language)}</p>
              </div>
            </div>
            <Button
              onClick={handleGoogleLogin}
              className="w-full bg-white border-2 border-slate-200 text-slate-700 hover:bg-slate-50 px-8 py-6 rounded-full font-semibold flex items-center justify-center gap-3"
            >
              <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
              {t('signInWithGoogle', language)}
            </Button>
          </Card>
        )}

        {/* User Info & Stats - Only shown when logged in */}
        {user && (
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
        )}

        {/* Current Day Indicator */}
        <div className="text-center mb-6">
          <span className="inline-flex items-center gap-2 bg-purple-600 text-white px-6 py-3 rounded-full text-lg font-bold shadow-lg">
            <Calendar className="w-5 h-5" />
            {t('today', language)}: {t('day', language)} {currentDay}
          </span>
        </div>

        {/* Days Grid - Always visible */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {days.map(day => {
            const dayProgress = getDayProgress(day);
            const completedPrayers = PRAYERS.filter(p => dayProgress[p]).length;
            const allComplete = completedPrayers === 5 && dayProgress.quran && dayProgress.taraweeh;
            const isCurrentDay = day === currentDay;
            const isPastDay = day < currentDay;
            const isFutureDay = day > currentDay;
            
            return (
              <Card 
                key={day}
                data-testid={`salah-day-${day}`}
                className={`p-4 transition-all duration-300 relative ${
                  isCurrentDay
                    ? 'bg-gradient-to-br from-purple-100 to-pink-100 border-3 border-purple-500 shadow-xl ring-4 ring-purple-200' 
                    : allComplete 
                      ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300' 
                      : isPastDay
                        ? 'bg-slate-50 border border-slate-200'
                        : 'bg-white border border-slate-200 opacity-60'
                }`}
              >
                {/* Lock icon for future days */}
                {isFutureDay && (
                  <div className="absolute top-2 right-2">
                    <Lock className="w-4 h-4 text-slate-400" />
                  </div>
                )}
                
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                      isCurrentDay 
                        ? 'bg-purple-600 text-white animate-pulse' 
                        : allComplete
                          ? 'bg-green-600 text-white'
                          : 'bg-slate-200 text-slate-700'
                    }`}>
                      {t('day', language)} {day}
                    </span>
                    {allComplete && (
                      <Flower2 className="w-5 h-5 text-pink-500 animate-pulse" />
                    )}
                  </div>
                </div>

                {/* 5 Daily Prayers */}
                <div className="grid grid-cols-5 gap-1 mb-3">
                  {PRAYERS.map(prayer => {
                    const prayerTimePassed = isPrayerTimePassed(prayer);
                    const timeUntil = getTimeUntilPrayer(prayer);
                    const canMark = isCurrentDay && user && prayerTimePassed;
                    
                    return (
                      <button
                        key={prayer}
                        onClick={() => handleToggle(day, prayer, dayProgress[prayer])}
                        disabled={isFutureDay || (!user && !isCurrentDay) || (isCurrentDay && !prayerTimePassed)}
                        title={isCurrentDay && !prayerTimePassed && timeUntil ? `Available in ${timeUntil}` : ''}
                        className={`flex flex-col items-center p-1.5 rounded-lg transition-all duration-200 relative ${
                          dayProgress[prayer]
                            ? 'bg-purple-600 text-white shadow-md'
                            : canMark
                              ? 'bg-slate-100 text-slate-600 hover:bg-purple-100 cursor-pointer'
                              : isCurrentDay && !prayerTimePassed
                                ? 'bg-orange-50 text-orange-400 cursor-not-allowed border border-orange-200'
                                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {isCurrentDay && !prayerTimePassed && !dayProgress[prayer] && (
                          <Clock className="w-3 h-3 absolute top-0.5 right-0.5 text-orange-400" />
                        )}
                        <CheckCircle2 className={`w-4 h-4 ${dayProgress[prayer] ? 'animate-bounce' : ''}`} />
                        <span className="text-[10px] font-medium capitalize">{t(prayer, language)}</span>
                        {isCurrentDay && !prayerTimePassed && timeUntil && (
                          <span className="text-[8px] text-orange-500">{timeUntil}</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Quran & Taraweeh */}
                <div className="flex gap-1">
                  <button
                    onClick={() => handleToggle(day, 'quran', dayProgress.quran)}
                    disabled={isFutureDay || (!user && !isCurrentDay)}
                    className={`flex-1 flex items-center justify-center gap-1 p-1.5 rounded-lg transition-all duration-200 ${
                      dayProgress.quran
                        ? 'bg-emerald-600 text-white shadow-md'
                        : isCurrentDay && user
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <BookOpen className={`w-3 h-3 ${dayProgress.quran ? 'animate-pulse' : ''}`} />
                    <span className="text-xs font-medium">{t('quran', language)}</span>
                  </button>
                  <button
                    onClick={() => handleToggle(day, 'taraweeh', dayProgress.taraweeh)}
                    disabled={isFutureDay || (!user && !isCurrentDay)}
                    className={`flex-1 flex items-center justify-center gap-1 p-1.5 rounded-lg transition-all duration-200 ${
                      dayProgress.taraweeh
                        ? 'bg-amber-500 text-white shadow-md'
                        : isCurrentDay && user
                          ? 'bg-amber-50 text-amber-700 hover:bg-amber-100 cursor-pointer'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <Moon className={`w-3 h-3 ${dayProgress.taraweeh ? 'animate-pulse' : ''}`} />
                    <span className="text-xs font-medium">{t('taraweeh', language)}</span>
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

export default SalahChallengePage;
