import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";
import { Lock } from "lucide-react";

const MeetingRoomModal = ({ isOpen, onClose }) => {
  const { language } = useLanguage();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  // Use environment variables for sensitive data
  const ZOOM_LINK = process.env.REACT_APP_ZOOM_LINK || "https://zoom.us/j/your-meeting-id";
  const MEETING_PASSWORD = process.env.REACT_APP_MEETING_PASSWORD || "salah2024";

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (password === MEETING_PASSWORD) {
      window.open(ZOOM_LINK, '_blank');
      setPassword("");
      setError("");
      onClose();
    } else {
      setError(t('incorrectPassword', language));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" data-testid="meeting-room-modal">
        <DialogHeader>
          <div className="mx-auto w-16 h-16 bg-emerald-600 rounded-full flex items-center justify-center mb-4">
            <Lock className="w-8 h-8 text-white" />
          </div>
          <DialogTitle className="text-2xl font-bold font-serif text-emerald-900 text-center">
            {t('meetingRoom', language)}
          </DialogTitle>
          <DialogDescription className="text-center text-slate-600">
            {t('enterPasswordToJoin', language)}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t('password', language)}</label>
            <Input
              data-testid="meeting-password-input"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              required
              className="bg-slate-50"
              placeholder="Enter meeting password"
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
          </div>
          
          <Button
            data-testid="join-meeting-button"
            type="submit"
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white py-6 rounded-full font-semibold"
          >
            {t('joinMeeting', language)}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default MeetingRoomModal;
