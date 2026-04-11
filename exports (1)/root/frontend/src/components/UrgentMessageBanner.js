import { useState, useEffect } from "react";
import axios from "axios";
import { AlertCircle } from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const UrgentMessageBanner = () => {
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchUrgentMessage();
    // Refresh every 30 seconds
    const interval = setInterval(fetchUrgentMessage, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchUrgentMessage = async () => {
    try {
      const response = await axios.get(`${API}/urgent-message`);
      setMessage(response.data);
    } catch (error) {
      console.error('Error fetching urgent message:', error);
    }
  };

  if (!message || !message.active || !message.message) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-red-600 to-red-700 text-white py-2 overflow-hidden relative z-50">
      <div className="flex items-center">
        <div className="flex-shrink-0 px-4 flex items-center gap-2 bg-red-800 py-1">
          <AlertCircle className="w-4 h-4 animate-pulse" />
          <span className="font-bold text-sm uppercase tracking-wide">Urgent</span>
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="marquee-container">
            <div className="marquee-content">
              <span className="inline-block px-8 text-sm md:text-base font-medium">
                {message.message}
              </span>
              <span className="inline-block px-8 text-sm md:text-base font-medium">
                {message.message}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UrgentMessageBanner;
