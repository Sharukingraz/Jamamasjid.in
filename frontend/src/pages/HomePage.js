import { useState, useEffect } from "react";
import axios from "axios";
import { Clock, MapPin, Heart } from "lucide-react";
import HeroSlider from "../components/HeroSlider";
import PrayerTimes from "../components/PrayerTimes";
import DonationSection from "../components/DonationSection";
import SalahSection from "../components/SalahSection";
import UrgentMessageBanner from "../components/UrgentMessageBanner";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const HomePage = () => {
  return (
    <div className="min-h-screen bg-[#F8FAFC] islamic-pattern">
      <UrgentMessageBanner />
      <Navbar />
      <HeroSlider />
      <div className="container mx-auto px-4 -mt-24 relative z-10">
        <PrayerTimes />
      </div>
      
      <div className="container mx-auto px-4 py-16 space-y-12">
        <DonationSection />
        <SalahSection />
      </div>
      
      <Footer />
    </div>
  );
};

export default HomePage;
