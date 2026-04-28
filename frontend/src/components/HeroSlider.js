import { useState, useEffect } from "react";
import axios from "axios";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./ui/button";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const HeroSlider = () => {
  const [slides, setSlides] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    fetchSlides();
  }, []);

  useEffect(() => {
    if (isAutoPlaying && slides.length > 0) {
      const interval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [isAutoPlaying, slides.length]);

  const fetchSlides = async () => {
    try {
      const response = await axios.get(`${API}/slider`);
      if (response.data && response.data.length > 0) {
        // Use slides from admin panel
        setSlides(response.data);
      } else {
        // Default slides from design guidelines - only if no slides in database
        setSlides([
          {
            id: '1',
            image_url: 'https://images.unsplash.com/photo-1761639935368-d9296b82ace4?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2Mzl8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBtb3NxdWUlMjBhcmNoaXRlY3R1cmUlMjBpbnRlcmlvciUyMGxpZ2h0aW5nfGVufDB8fHx8MTc3MjY3ODUxNXww&ixlib=rb-4.1.0&q=85',
            title: 'Welcome to Khorad Masjid',
            message: 'May peace and blessings be upon you'
          },
          {
            id: '2',
            image_url: 'https://images.unsplash.com/photo-1761639935129-4e2ebf652a4c?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2Mzl8MHwxfHNlYXJjaHwyfHxtb2Rlcm4lMjBtb3NxdWUlMjBhcmNoaXRlY3R1cmUlMjBpbnRlcmlvciUyMGxpZ2h0aW5nfGVufDB8fHx8MTc3MjY3ODUxNXww&ixlib=rb-4.1.0&q=85',
            title: 'Prayer is the Key to Paradise',
            message: 'Establish prayer and give zakah'
          },
          {
            id: '3',
            image_url: 'https://images.unsplash.com/photo-1768152860286-15fa04f4b1a1?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2Mzl8MHwxfHNlYXJjaHw0fHxtb2Rlcm4lMjBtb3NxdWUlMjBhcmNoaXRlY3R1cmUlMjBpbnRlcmlvciUyMGxpZ2h0aW5nfGVufDB8fHx8MTc3MjY3ODUxNXww&ixlib=rb-4.1.0&q=85',
            title: 'Join Us for Daily Prayers',
            message: 'Khorad Mahagama Godda, Jharkhand'
          }
        ]);
      }
    } catch (error) {
      console.error('Error fetching slides:', error);
      // Show default slides on error
      setSlides([
        {
          id: '1',
          image_url: 'https://images.unsplash.com/photo-1761639935368-d9296b82ace4?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2Mzl8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBtb3NxdWUlMjBhcmNoaXRlY3R1cmUlMjBpbnRlcmlvciUyMGxpZ2h0aW5nfGVufDB8fHx8MTc3MjY3ODUxNXww&ixlib=rb-4.1.0&q=85',
          title: 'Welcome to Khorad Masjid',
          message: 'May peace and blessings be upon you'
        }
      ]);
    }
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
    setIsAutoPlaying(false);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    setIsAutoPlaying(false);
  };

  if (slides.length === 0) {
    return null;
  }

  const currentSlideData = slides[currentSlide];

  return (
    <div className="relative h-[500px] md:h-[600px] overflow-hidden" data-testid="hero-slider">
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === currentSlide ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <img
            src={slide.image_url}
            alt={slide.title || 'Masjid'}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 slider-overlay" />
        </div>
      ))}

      <div className="absolute inset-0 flex flex-col justify-end items-center text-white pb-32 px-4">
        <h1 className="text-4xl md:text-6xl font-bold font-serif text-center mb-4 drop-shadow-2xl animate-fade-in-up">
          {currentSlideData.title || 'Khorad Masjid'}
        </h1>
        {currentSlideData.message && (
          <p className="text-lg md:text-xl text-center max-w-2xl drop-shadow-lg">
            {currentSlideData.message}
          </p>
        )}
      </div>

      {slides.length > 1 && (
        <>
          <Button
            data-testid="slider-prev-button"
            onClick={prevSlide}
            variant="ghost"
            size="icon"
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white backdrop-blur-sm"
          >
            <ChevronLeft className="w-6 h-6" />
          </Button>
          <Button
            data-testid="slider-next-button"
            onClick={nextSlide}
            variant="ghost"
            size="icon"
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white backdrop-blur-sm"
          >
            <ChevronRight className="w-6 h-6" />
          </Button>

          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
            {slides.map((slide, index) => (
              <button
                key={slide.id || `slide-${index}`}
                data-testid={`slider-dot-${index}`}
                onClick={() => {
                  setCurrentSlide(index);
                  setIsAutoPlaying(false);
                }}
                className={`w-2 h-2 rounded-full transition-all ${
                  index === currentSlide
                    ? 'bg-white w-8'
                    : 'bg-white/50 hover:bg-white/75'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default HeroSlider;
