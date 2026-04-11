import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Checkbox } from "./ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";
import axios from "axios";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const RegistrationModal = ({ isOpen, onClose }) => {
  const { language } = useLanguage();
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    place: "",
    aadhaar: "",
    commitment: false
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.commitment) {
      toast.error(t('pleaseAcceptCommitment', language));
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API}/registrations`, formData);
      toast.success(t('registrationSuccess', language), {
        duration: 5000,
      });
      setFormData({
        name: "",
        phone: "",
        place: "",
        aadhaar: "",
        commitment: false
      });
      onClose();
    } catch (error) {
      console.error('Registration error:', error);
      toast.error(t('registrationError', language));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" data-testid="registration-modal">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold font-serif text-emerald-900">
            {t('salahCommitmentRegistration', language)}
          </DialogTitle>
          <DialogDescription className="text-slate-600">
            {t('registerForCommitment', language)}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t('name', language)} *</label>
            <Input
              data-testid="registration-name-input"
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
              className="bg-slate-50"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">{t('phoneNumber', language)} *</label>
            <Input
              data-testid="registration-phone-input"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              required
              className="bg-slate-50"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">{t('place', language)} *</label>
            <Input
              data-testid="registration-place-input"
              type="text"
              value={formData.place}
              onChange={(e) => setFormData({...formData, place: e.target.value})}
              required
              className="bg-slate-50"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">{t('aadhaarNumber', language)} ({t('optional', language)})</label>
            <Input
              data-testid="registration-aadhaar-input"
              type="text"
              value={formData.aadhaar}
              onChange={(e) => setFormData({...formData, aadhaar: e.target.value})}
              className="bg-slate-50"
              maxLength="12"
            />
          </div>
          
          <div className="flex items-start space-x-3 p-4 bg-emerald-50 rounded-lg border-2 border-emerald-200">
            <Checkbox
              data-testid="commitment-checkbox"
              checked={formData.commitment}
              onCheckedChange={(checked) => setFormData({...formData, commitment: checked})}
              className="mt-1"
            />
            <label className="text-sm leading-relaxed cursor-pointer">
              {t('commitmentText', language)}
            </label>
          </div>
          
          <Button
            data-testid="submit-registration-button"
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white py-6 rounded-full font-semibold"
          >
            {loading ? t('submitting', language) : t('register', language)}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default RegistrationModal;
