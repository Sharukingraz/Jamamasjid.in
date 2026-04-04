import { useState } from "react";
import { IndianRupee, Smartphone } from "lucide-react";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";

const DonationPaymentModal = ({ isOpen, onClose }) => {
  const { language } = useLanguage();
  
  // UPI ID for receiving payments - Update this with your actual UPI ID
  const UPI_ID = "yourname@paytm"; // Replace with actual UPI ID
  const AMOUNT = "10";
  const MERCHANT_NAME = "Khorad Masjid Website";
  const TRANSACTION_NOTE = "Website Maintenance Donation";
  
  const handleUPIPayment = () => {
    // UPI deep link that works with all UPI apps (PhonePe, Google Pay, Paytm, etc.)
    const upiUrl = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(MERCHANT_NAME)}&am=${AMOUNT}&cu=INR&tn=${encodeURIComponent(TRANSACTION_NOTE)}`;
    
    // Open UPI payment
    window.location.href = upiUrl;
    
    // Close modal after a delay
    setTimeout(() => {
      onClose();
    }, 1000);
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
          
          <Button
            data-testid="upi-payment-button"
            onClick={handleUPIPayment}
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white py-6 rounded-full font-semibold text-lg flex items-center justify-center gap-2"
          >
            <Smartphone className="w-5 h-5" />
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
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DonationPaymentModal;
