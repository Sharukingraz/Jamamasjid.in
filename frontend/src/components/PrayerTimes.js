import { useState, useEffect } from "react";
import axios from "axios";
import { Clock, MapPin } from "lucide-react";
import { Card } from "./ui/card";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const PrayerTimes = () => {
  const [prayerTimes, setPrayerTimes] = useState(null);
  const [nextPrayer, setNextPrayer] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [timeRemaining, setTimeRemaining] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const { language } = useLanguage();

  useEffect(() => {
    fetchPrayerTimes();
  }, []);

  useEffect(() => {
    // Update current time every second
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timeInterval);
  }, []);

  useEffect(() => {
    if (prayerTimes) {
      calculateNextPrayer();
      const interval = setInterval(calculateNextPrayer, 60000);
      return () => clearInterval(interval);
    }
  }, [prayerTimes]);

  useEffect(() => {
    if (prayerTimes && nextPrayer) {
      calculateTimeRemaining();
      const interval = setInterval(calculateTimeRemaining, 1000);
      return () => clearInterval(interval);
    }
  }, [prayerTimes, nextPrayer, currentTime]);

  const fetchPrayerTimes = async () => {
    try {
      const response = await axios.get(`${API}/prayer-times`);
      setPrayerTimes(response.data);
    } catch (error) {
      console.error('Error fetching prayer times:', error);
    }
  };

  // Convert 24-hour format to 12-hour format with AM/PM
  const convertTo12Hour = (time24) => {
    const [hours, minutes] = time24.split(':');
    let hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12 || 12;
    return `${hour}:${minutes} ${ampm}`;
  };

  const calculateNextPrayer = () => {
    if (!prayerTimes) return;

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();

    const prayers = [
      { name: 'Fajr', time: prayerTimes.fajr },
      { name: 'Dhuhr', time: prayerTimes.dhuhr },
      { name: 'Asr', time: prayerTimes.asr },
      { name: 'Maghrib', time: prayerTimes.maghrib },
      { name: 'Isha', time: prayerTimes.isha }
    ];

    const prayerMinutes = prayers.map(p => {
      const [hours, minutes] = p.time.split(':');
      return {
        name: p.name,
        minutes: parseInt(hours) * 60 + parseInt(minutes),
        time: p.time
      };
    });

    const next = prayerMinutes.find(p => p.minutes > currentTime);
    if (next) {
      setNextPrayer(next);
    } else {
      // If no prayer left today, next prayer is Fajr tomorrow
      setNextPrayer(prayerMinutes[0]);
    }
  };

  const calculateTimeRemaining = () => {
    if (!nextPrayer) return;

    const now = new Date();
    const [hours, minutes] = nextPrayer.time.split(':');
    
    let nextPrayerTime = new Date();
    nextPrayerTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    // If next prayer is tomorrow (e.g., Fajr after Isha)
    if (nextPrayerTime < now) {
      nextPrayerTime.setDate(nextPrayerTime.getDate() + 1);
    }

    const diff = nextPrayerTime - now;
    const hoursLeft = Math.floor(diff / (1000 * 60 * 60));
    const minutesLeft = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secondsLeft = Math.floor((diff % (1000 * 60)) / 1000);

    setTimeRemaining({
      hours: hoursLeft,
      minutes: minutesLeft,
      seconds: secondsLeft
    });
  };

  const formatTime = (time) => {
    return time.toString().padStart(2, '0');
  };

  if (!prayerTimes) {
    return null;
  }

  const prayers = [
    { name: 'fajr', displayName: t('fajr', language), time: convertTo12Hour(prayerTimes.fajr) },
    { name: 'dhuhr', displayName: t('dhuhr', language), time: convertTo12Hour(prayerTimes.dhuhr) },
    { name: 'asr', displayName: t('asr', language), time: convertTo12Hour(prayerTimes.asr) },
    { name: 'maghrib', displayName: t('maghrib', language), time: convertTo12Hour(prayerTimes.maghrib) },
    { name: 'isha', displayName: t('isha', language), time: convertTo12Hour(prayerTimes.isha) }
  ];

  return (
    <Card data-testid="prayer-times-card" className="bg-white/90 backdrop-blur-md shadow-2xl p-6 rounded-2xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-emerald-700 rounded-full flex items-center justify-center">
            <Clock className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold font-serif text-emerald-900">{t('prayerTimes', language)}</h2>
            <div className="flex items-center gap-1 text-sm text-slate-600">
              <MapPin className="w-4 h-4" />
              <span>{prayerTimes.location}</span>
            </div>
          </div>
        </div>
        
        {/* Current Time Display */}
        <div className="text-right">
          <p className="text-xs text-slate-500 mb-1">Current Time</p>
          <p className="text-2xl font-bold font-mono text-emerald-900">
            {currentTime.toLocaleTimeString('en-US', { 
              hour: '2-digit', 
              minute: '2-digit', 
              second: '2-digit',
              hour12: true 
            })}
          </p>
        </div>
      </div>

      {/* Countdown Timer */}
      {nextPrayer && (
        <div className="mb-6 p-4 bg-gradient-to-r from-gold-400 to-gold-500 rounded-xl text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold mb-1">Next Prayer: {t(nextPrayer.name.toLowerCase(), language)}</p>
              <p className="text-xs opacity-90">Time Remaining</p>
            </div>
            <div className="flex items-center gap-2 font-mono text-2xl font-bold">
              <div className="text-center bg-white/20 px-3 py-2 rounded-lg backdrop-blur-sm">
                <div>{formatTime(timeRemaining.hours)}</div>
                <div className="text-xs font-normal opacity-80">hrs</div>
              </div>
              <div className="text-3xl">:</div>
              <div className="text-center bg-white/20 px-3 py-2 rounded-lg backdrop-blur-sm">
                <div>{formatTime(timeRemaining.minutes)}</div>
                <div className="text-xs font-normal opacity-80">min</div>
              </div>
              <div className="text-3xl">:</div>
              <div className="text-center bg-white/20 px-3 py-2 rounded-lg backdrop-blur-sm">
                <div>{formatTime(timeRemaining.seconds)}</div>
                <div className="text-xs font-normal opacity-80">sec</div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {prayers.map((prayer) => {
          const isNext = nextPrayer && prayer.name.charAt(0).toUpperCase() + prayer.name.slice(1) === nextPrayer.name;
          return (
            <div
              key={prayer.name}
              data-testid={`prayer-${prayer.name.toLowerCase()}`}
              className={`p-4 rounded-xl transition-all ${
                isNext
                  ? 'bg-gradient-to-br from-gold-400 to-gold-600 text-white shadow-lg animate-pulse-gold border-2 border-gold-600'
                  : 'bg-slate-50 text-slate-900 hover:bg-slate-100'
              }`}
            >
              <div className="text-center">
                <p className={`text-sm font-medium mb-2 ${
                  isNext ? 'text-white' : 'text-slate-600'
                }`}>
                  {prayer.displayName}
                </p>
                <p className={`text-2xl font-bold font-sans ${
                  isNext ? 'text-white' : 'text-emerald-900'
                }`}>
                  {prayer.time}
                </p>
                {isNext && (
                  <p className="text-xs mt-1 text-white font-semibold">{t('nextPrayer', language)}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

export default PrayerTimes;
