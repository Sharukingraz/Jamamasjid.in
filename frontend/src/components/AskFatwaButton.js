import { useState } from "react";
import { MessageCircleQuestion, X, Send, ChevronDown } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";
import { toast } from "sonner";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const FATWA_CATEGORIES = [
  { value: "prayer", labelKey: "fatwaCategoryPrayer" },
  { value: "fasting", labelKey: "fatwaCategoryFasting" },
  { value: "marriage", labelKey: "fatwaCategoryMarriage" },
  { value: "business", labelKey: "fatwaCategoryBusiness" },
  { value: "purification", labelKey: "fatwaCategoryPurification" },
  { value: "other", labelKey: "fatwaCategoryOther" }
];

const AskFatwaButton = () => {
  const { language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    question: "",
    category: "other"
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.question) {
      toast.error(t('fillRequiredFields', language));
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(`${API}/fatwa-questions`, formData);
      setSubmitted(true);
      toast.success(t('fatwaSubmitted', language));
    } catch (error) {
      console.error('Error submitting fatwa question:', error);
      toast.error(t('fatwaSubmitError', language));
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({ name: "", email: "", question: "", category: "other" });
    setSubmitted(false);
    setIsOpen(false);
  };

  return (
    <>
      {/* Floating Button */}
      <button
        data-testid="ask-fatwa-button"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 group"
      >
        <div className="relative">
          {/* Glow effect */}
          <div className="absolute inset-0 bg-emerald-500 rounded-full blur-lg opacity-40 group-hover:opacity-60 transition-opacity"></div>
          
          {/* Button */}
          <div className="relative flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white px-5 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
            <MessageCircleQuestion className="w-5 h-5" />
            <span className="font-semibold">{t('askFatwa', language)}</span>
          </div>
          
          {/* Pulse animation */}
          <div className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-20"></div>
        </div>
      </button>

      {/* Modal */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md" data-testid="fatwa-modal">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                <MessageCircleQuestion className="w-6 h-6 text-emerald-700" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold text-emerald-900">
                  {t('askFatwa', language)}
                </DialogTitle>
                <p className="text-sm text-slate-600">{t('fatwaDescription', language)}</p>
              </div>
            </div>
          </DialogHeader>

          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {t('name', language)} *
                </label>
                <Input
                  data-testid="fatwa-name-input"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder={t('enterYourName', language)}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {t('email', language)}
                </label>
                <Input
                  data-testid="fatwa-email-input"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder={t('enterYourEmail', language)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {t('fatwaCategory', language)} *
                </label>
                <Select 
                  value={formData.category} 
                  onValueChange={(value) => setFormData({...formData, category: value})}
                >
                  <SelectTrigger data-testid="fatwa-category-select" className="w-full">
                    <SelectValue placeholder={t('selectCategory', language)} />
                  </SelectTrigger>
                  <SelectContent>
                    {FATWA_CATEGORIES.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {t(cat.labelKey, language)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {t('yourQuestion', language)} *
                </label>
                <Textarea
                  data-testid="fatwa-question-input"
                  value={formData.question}
                  onChange={(e) => setFormData({...formData, question: e.target.value})}
                  placeholder={t('enterYourQuestion', language)}
                  className="min-h-[120px]"
                  required
                />
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsOpen(false)}
                  className="flex-1"
                >
                  {t('cancel', language)}
                </Button>
                <Button
                  data-testid="submit-fatwa-button"
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-emerald-700 hover:bg-emerald-800 text-white"
                >
                  {submitting ? (
                    <span className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      {t('submitting', language)}
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Send className="w-4 h-4" />
                      {t('submitQuestion', language)}
                    </span>
                  )}
                </Button>
              </div>
            </form>
          ) : (
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-emerald-900 mb-2">{t('questionReceived', language)}</h3>
              <p className="text-slate-600 mb-4">{t('fatwaResponseMessage', language)}</p>
              <Button onClick={resetForm} className="bg-emerald-700 hover:bg-emerald-800 text-white">
                {t('close', language)}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AskFatwaButton;
