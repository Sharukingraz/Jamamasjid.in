import { useState, useEffect } from "react";
import axios from "axios";
import { IndianRupee, QrCode, CheckCircle, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DonationPaymentModal = ({ isOpen, onClose, source = "website_maintenance", title = null }) => {
  const { language } = useLanguage();
  const [upiSettings, setUpiSettings] = useState({
    upi_id: "",
    merchant_name: "Khorad Masjid Website",
    qr_code_image: ""
  });
  const [showQR, setShowQR] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [donationForm, setDonationForm] = useState({
    name: "",
    phone: "",
    address: "",
    amount: source === "imdaad" ? "" : "10",
    utr_number: ""
  });

  useEffect(() => {
    if (isOpen) {
      fetchUPISettings();
      setShowQR(false);
      setShowForm(false);
      setSubmitted(false);
      setDonationForm({
        name: "",
        phone: "",
        address: "",
        amount: source === "imdaad" ? "" : "10",
        utr_number: ""
      });
    }
  }, [isOpen, source]);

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

  const handlePaidClick = () => {
    setShowForm(true);
  };

  const handleSubmitDonation = async (e) => {
    e.preventDefault();
    
    if (!donationForm.name || !donationForm.phone || !donationForm.utr_number) {
      toast.error(t('fillRequiredFields', language));
      return;
    }
    
    // For imdaad, amount is required
    if (source === "imdaad" && !donationForm.amount) {
      toast.error(t('fillRequiredFields', language));
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(`${API}/donations`, {
        ...donationForm,
        source: source
      });
      setSubmitted(true);
      toast.success(t('donationSubmitted', language));
    } catch (error) {
      console.error('Error submitting donation:', error);
      toast.error(t('donationSubmitError', language));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto" data-testid="donation-payment-modal">
        <DialogHeader>
          <div className="mx-auto w-16 h-16 bg-emerald-600 rounded-full flex items-center justify-center mb-4">
            <IndianRupee className="w-8 h-8 text-white" />
          </div>
          <DialogTitle className="text-2xl font-bold font-serif text-emerald-900 text-center">
            {title || t('websiteMaintenanceDonation', language)}
          </DialogTitle>
          <DialogDescription className="text-center text-slate-700 text-base leading-relaxed">
            {source === "imdaad" ? t('imdaadDisclaimer', language) : t('donationDisclaimer', language)}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          {source !== "imdaad" && (
            <div className="bg-emerald-50 p-4 rounded-lg border-2 border-emerald-200 text-center">
              <p className="text-sm text-slate-600 mb-2">{t('donationAmount', language)}</p>
              <p className="text-4xl font-bold text-emerald-900">₹10</p>
            </div>
          )}
          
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
          ) : !showForm ? (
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
                data-testid="i-have-paid-button"
                onClick={handlePaidClick}
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white py-4"
              >
                {t('iHavePaid', language)}
              </Button>
              
              <Button
                onClick={() => setShowQR(false)}
                variant="outline"
                className="w-full py-4"
              >
                {t('goBack', language)}
              </Button>
            </>
          ) : !submitted ? (
            <form onSubmit={handleSubmitDonation} className="space-y-4">
              <p className="text-sm text-slate-600 text-center mb-4">{t('enterPaymentDetails', language)}</p>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('name', language)} *</label>
                <Input
                  data-testid="donation-name-input"
                  value={donationForm.name}
                  onChange={(e) => setDonationForm({...donationForm, name: e.target.value})}
                  placeholder={t('enterYourName', language)}
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('phoneNumber', language)} *</label>
                <Input
                  data-testid="donation-phone-input"
                  value={donationForm.phone}
                  onChange={(e) => setDonationForm({...donationForm, phone: e.target.value})}
                  placeholder={t('enterPhoneNumber', language)}
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('address', language)}</label>
                <Input
                  data-testid="donation-address-input"
                  value={donationForm.address}
                  onChange={(e) => setDonationForm({...donationForm, address: e.target.value})}
                  placeholder={t('enterAddress', language)}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {t('amount', language)} (₹){source === "imdaad" ? " *" : ""}
                </label>
                <Input
                  data-testid="donation-amount-input"
                  type="number"
                  value={donationForm.amount}
                  onChange={(e) => setDonationForm({...donationForm, amount: e.target.value})}
                  placeholder={source === "imdaad" ? t('enterAmount', language) : "10"}
                  required={source === "imdaad"}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">{t('utrNumber', language)} *</label>
                <Input
                  data-testid="donation-utr-input"
                  value={donationForm.utr_number}
                  onChange={(e) => setDonationForm({...donationForm, utr_number: e.target.value})}
                  placeholder={t('enterUTRNumber', language)}
                  required
                />
                <p className="text-xs text-slate-500 mt-1">{t('utrHelp', language)}</p>
              </div>
              
              <Button
                data-testid="submit-donation-button"
                type="submit"
                disabled={submitting}
                className="w-full bg-emerald-700 hover:bg-emerald-800 text-white py-4"
              >
                {submitting ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> {t('submitting', language)}</>
                ) : (
                  t('submitDonation', language)
                )}
              </Button>
              
              <Button
                type="button"
                onClick={() => setShowForm(false)}
                variant="outline"
                className="w-full py-4"
              >
                {t('goBack', language)}
              </Button>
            </form>
          ) : (
            <div className="text-center py-6">
              <div className="mx-auto w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="w-10 h-10 text-emerald-600" />
              </div>
              <h3 className="text-lg font-semibold text-emerald-900 mb-2">{t('thankYouDonation', language)}</h3>
              <p className="text-slate-600 mb-4">{t('donationReceivedMessage', language)}</p>
              <Button
                data-testid="close-donation-modal"
                onClick={onClose}
                className="bg-emerald-700 hover:bg-emerald-800 text-white"
              >
                {t('close', language)}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DonationPaymentModal;
