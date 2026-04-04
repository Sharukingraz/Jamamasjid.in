import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { CheckCircle2, Circle } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { toast } from "sonner";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const RamzanChallengePage = () => {
  const { language } = useLanguage();
  const [challenges, setChallenges] = useState([]);
  const [userProgress, setUserProgress] = useState({});
  const [userId] = useState(() => {
    let id = localStorage.getItem('userId');
    if (!id) {
      id = 'user_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('userId', id);
    }
    return id;
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchChallenges();
    fetchUserProgress();
  }, []);

  const fetchChallenges = async () => {
    try {
      const response = await axios.get(`${API}/ramzan-challenge`);
      setChallenges(response.data);
    } catch (error) {
      console.error('Error fetching challenges:', error);
      toast.error('Failed to load Ramzan challenges');
    }
  };

  const fetchUserProgress = async () => {
    try {
      const response = await axios.get(`${API}/ramzan-progress/${userId}`);
      const progressMap = {};
      response.data.forEach(item => {
        progressMap[item.day] = item.completed_challenges;
      });
      setUserProgress(progressMap);
    } catch (error) {
      console.error('Error fetching user progress:', error);
    }
  };

  const toggleChallenge = async (day, challengeName) => {
    const currentProgress = userProgress[day] || [];
    const newProgress = currentProgress.includes(challengeName)
      ? currentProgress.filter(c => c !== challengeName)
      : [...currentProgress, challengeName];

    try {
      await axios.post(`${API}/ramzan-progress`, {
        user_id: userId,
        day: day,
        completed_challenges: newProgress
      });
      
      setUserProgress(prev => ({
        ...prev,
        [day]: newProgress
      }));
      
      if (newProgress.length > currentProgress.length) {
      toast.success(`${t('alhamdulillah', language)} ${day}`);
      }
    } catch (error) {
      console.error('Error updating progress:', error);
      toast.error('Failed to update progress');
    }
  };

  const getChallengeOptions = () => [
    t('fiveTimesPrayer', language),
    t('quranRecitation', language),
    t('taraweeh', language)
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] islamic-pattern">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12 animate-fade-in-up">
          <h1 className="text-5xl md:text-6xl font-bold font-serif text-emerald-900 mb-4">
            {t('thirtyDaysChallenge', language)}
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            {t('trackSpiritualJourney', language)}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {challenges.map((challenge) => {
            const dayProgress = userProgress[challenge.day] || [];
            const allCompleted = dayProgress.length === 3;
            
            return (
              <Card
                key={challenge.day}
                data-testid={`ramzan-day-${challenge.day}`}
                className={`p-6 transition-all duration-300 hover:shadow-xl ${
                  allCompleted ? 'bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-300' : 'bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-2xl font-bold font-serif text-emerald-900">
                    {t('day', language)} {challenge.day}
                  </h3>
                  {allCompleted && (
                    <div className="bg-emerald-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                      {t('complete', language)}
                    </div>
                  )}
                </div>
                
                <div className="space-y-3">
                  {getChallengeOptions().map((challengeName) => {
                    const isCompleted = dayProgress.includes(challengeName);
                    
                    return (
                      <button
                        key={challengeName}
                        data-testid={`challenge-${challenge.day}-${challengeName.replace(/\s+/g, '-').toLowerCase()}`}
                        onClick={() => toggleChallenge(challenge.day, challengeName)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${
                          isCompleted
                            ? 'bg-emerald-600 text-white shadow-md'
                            : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                        ) : (
                          <Circle className="w-5 h-5 flex-shrink-0" />
                        )}
                        <span className="text-sm font-medium">{challengeName}</span>
                      </button>
                    );
                  })}
                </div>
                
                <div className="mt-4 pt-4 border-t border-slate-200">
                  <div className="text-sm text-slate-600">
                    {t('progress', language)}: <span className="font-bold text-emerald-700">{dayProgress.length}/3</span>
                  </div>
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

export default RamzanChallengePage;
