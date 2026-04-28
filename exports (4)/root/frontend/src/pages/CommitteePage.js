import { useState, useEffect } from "react";
import axios from "axios";
import { Users, Phone, Briefcase, Award } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CommitteePage = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { language } = useLanguage();

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/committee`);
      setMembers(response.data);
    } catch (error) {
      console.error('Error fetching committee members:', error);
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
              <Users className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold font-serif text-emerald-900">
              {t('committeeTitle', language)}
            </h1>
          </div>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            {t('committeeSubtitle', language)}
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-emerald-700 border-r-transparent"></div>
            <p className="mt-4 text-slate-600">{t('loading', language)}</p>
          </div>
        ) : members.length === 0 ? (
          <div className="text-center py-20">
            <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 text-lg">{t('noCommitteeMembers', language)}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {members.map((member) => (
              <div
                key={member.id}
                data-testid={`committee-member-${member.id}`}
                className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-slate-100"
              >
                <div className="bg-gradient-to-r from-emerald-700 to-emerald-600 px-6 py-4">
                  <div className="flex items-center justify-between">
                    <span className="text-white/90 text-sm font-medium">
                      {t('rank', language)} #{member.rank}
                    </span>
                    <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                      <Award className="w-4 h-4 text-white" />
                    </div>
                  </div>
                </div>
                
                <div className="p-6">
                  <h3 className="text-xl font-bold text-emerald-900 mb-4">{member.name}</h3>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-slate-600">
                      <div className="w-8 h-8 bg-emerald-50 rounded-full flex items-center justify-center">
                        <Phone className="w-4 h-4 text-emerald-700" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">{t('phoneNumber', language)}</p>
                        <p className="font-medium text-slate-800">{member.phone}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 text-slate-600">
                      <div className="w-8 h-8 bg-emerald-50 rounded-full flex items-center justify-center">
                        <Briefcase className="w-4 h-4 text-emerald-700" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">{t('workingExperience', language)}</p>
                        <p className="font-medium text-slate-800">{member.experience}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      <Footer />
    </div>
  );
};

export default CommitteePage;
