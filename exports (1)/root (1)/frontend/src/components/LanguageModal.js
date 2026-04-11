import { Globe } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { useLanguage } from '../context/LanguageContext';
import { t } from '../translations/translations';

const LanguageModal = () => {
  const { showLanguageModal, setShowLanguageModal, changeLanguage, language } = useLanguage();

  const languages = [
    { code: 'en', name: 'English', nativeName: 'English' },
    { code: 'ur', name: 'Urdu', nativeName: 'اردو' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिंदी' }
  ];

  return (
    <Dialog open={showLanguageModal} onOpenChange={setShowLanguageModal}>
      <DialogContent className="sm:max-w-md" data-testid="language-modal">
        <DialogHeader>
          <div className="mx-auto w-16 h-16 bg-emerald-600 rounded-full flex items-center justify-center mb-4">
            <Globe className="w-8 h-8 text-white" />
          </div>
          <DialogTitle className="text-3xl font-bold font-serif text-emerald-900 text-center">
            {language ? t('selectLanguage', language) : 'Select Your Language'}
          </DialogTitle>
          <DialogDescription className="text-center text-slate-600">
            {language ? t('chooseLanguage', language) : 'Please choose your preferred language'}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-4">
          {languages.map((lang) => (
            <Button
              key={lang.code}
              data-testid={`language-option-${lang.code}`}
              onClick={() => changeLanguage(lang.code)}
              className="w-full h-16 bg-emerald-50 hover:bg-emerald-700 hover:text-white text-emerald-900 border-2 border-emerald-200 hover:border-emerald-700 rounded-xl text-lg font-semibold transition-all"
              variant="outline"
            >
              <span className="text-2xl mr-3">{lang.nativeName}</span>
              <span className="text-sm opacity-70">({lang.name})</span>
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LanguageModal;
