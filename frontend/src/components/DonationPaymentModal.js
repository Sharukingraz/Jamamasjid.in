import { useState, useEffect } from "react";
import axios from "axios";
import { IndianRupee, QrCode, Smartphone } from "lucide-react";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DonationPaymentModal = ({ isOpen, onClose }) => {
  const { language } = useLanguage();
  const [upiSettings, setUpiSettings] = useState({
    upi_id: "",
    merchant_name: "Khorad Masjid Website",
    qr_code_image: ""
  });
  const [showQR, setShowQR] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchUPISettings();
      setShowQR(false);
    }
  }, [isOpen]);

  const fetchUPISettings = async () => {
    try {
      const response = await axios.get(`${API}/upi-settings`);
      if (response.data) {
        setUpiSettings(response.data);
      }
    } catch (error) {
      console.error('Error fetching UPI settings:', error);
    }
  };
  
  const handleShowQR = () => {
    if (!upiSettings.qr_code_image) {
      alert(t('qrCodeNotConfigured', language));
      return;
    }
    setShowQR(true);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" data-testid="donation-payment-modal">
        <DialogHeader>
          <div className="mx-auto w-16 h-16 bg-emerald-600 rounded-full flex items-center justify-center mb-4">
            <IndianRupee className="w-8 h-8 text-white" />
          </div>
          <DialogTitle className="text-2xl font-bold font-serif text-emerald-900 text-center">
            {t('websiteMaintenanceDonation', language)}
          </DialogTitle>
          <DialogDescription className="text-center text-slate-700 text-base leading-relaxed">
            {t('donationDisclaimer', language)}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="bg-emerald-50 p-4 rounded-lg border-2 border-emerald-200 text-center">
            <p className="text-sm text-slate-600 mb-2">{t('donationAmount', language)}</p>
            <p className="text-4xl font-bold text-emerald-900">₹10</p>
          </div>
          
          {!showQR ? (
            <>
              {!upiSettings.qr_code_image && (
                <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200 text-center">
                  <p className="text-sm text-yellow-700">{t('qrCodeNotConfigured', language)}</p>
                </div>
              )}
              
              <Button
                data-testid="upi-payment-button"
                onClick={handleShowQR}
                disabled={!upiSettings.qr_code_image}
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white py-6 rounded-full font-semibold text-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <QrCode className="w-5 h-5" />
                {t('payWithUPI', language)}
              </Button>
              
              <div className="flex items-center justify-center gap-4 pt-2">
                <div className="text-xs text-slate-500 text-center">
                  {t('supportsAllUPI', language)}
                </div>
              </div>
              
              <div className="flex justify-center gap-3 opacity-60">
                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/PhonePe_Logo.svg/120px-PhonePe_Logo.svg.png" alt="PhonePe" className="h-6" />
                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Google_Pay_Logo_%282020%29.svg/120px-Google_Pay_Logo_%282020%29.svg.png" alt="Google Pay" className="h-6" />
                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Paytm_Logo_%28standalone%29.svg/120px-Paytm_Logo_%28standalone%29.svg.png" alt="Paytm" className="h-6" />
              </div>
            </>
          ) : (
            <>
              <div className="bg-white p-4 rounded-xl border-2 border-emerald-200 text-center">
                <p className="text-sm font-medium text-slate-700 mb-3">{t('scanQRCode', language)}</p>
                <div className="flex justify-center">
                  <img 
                    src={upiSettings.qr_code_image} 
                    alt="UPI QR Code" 
                    className="max-w-[250px] max-h-[250px] rounded-lg shadow-lg border border-slate-200"
                  />
                </div>
                {upiSettings.upi_id && (
                  <p className="mt-3 text-sm text-slate-600">
                    UPI ID: <span className="font-mono font-semibold">{upiSettings.upi_id}</span>
                  </p>
                )}
              </div>
              
              <div className="text-center text-sm text-slate-600">
                <p>{t('scanWithAnyUPI', language)}</p>
              </div>
              
              <Button
                onClick={() => setShowQR(false)}
                variant="outline"
                className="w-full py-4"
              >
                {t('goBack', language)}
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DonationPaymentModal;
