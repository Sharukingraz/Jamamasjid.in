import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Clock, Image, LogOut, Plus, Trash2, Users, Eye, EyeOff, Images, User, Star, Phone, Briefcase, Edit2, AlertCircle, IndianRupee, Calendar, BarChart3, MessageSquareQuote, MessageCircleQuestion, Reply } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import { toast } from "sonner";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [prayerTimes, setPrayerTimes] = useState({
    fajr: "",
    dhuhr: "",
    asr: "",
    maghrib: "",
    isha: "",
    location: ""
  });
  const [sliderItems, setSliderItems] = useState([]);
  const [newSlider, setNewSlider] = useState({
    image_url: "",
    title: "",
    message: "",
    order: 0
  });
  const [registrations, setRegistrations] = useState([]);
  const [listPublic, setListPublic] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState("");
  
  // Gallery state
  const [galleryImages, setGalleryImages] = useState([]);
  const [newGalleryImage, setNewGalleryImage] = useState({
    image_url: "",
    title: "",
    description: ""
  });
  const [galleryImagePreview, setGalleryImagePreview] = useState("");
  const [uploadingGalleryImage, setUploadingGalleryImage] = useState(false);

  // Committee state
  const [committeeMembers, setCommitteeMembers] = useState([]);
  const [newMember, setNewMember] = useState({
    name: "",
    phone: "",
    experience: "",
    rank: 1,
    published: true
  });
  const [editingMember, setEditingMember] = useState(null);

  // Imam state
  const [imamInfo, setImamInfo] = useState({
    name: "",
    photo_url: "",
    contact_number: ""
  });
  const [imamPhotoPreview, setImamPhotoPreview] = useState("");

  // Urgent Message state
  const [urgentMessage, setUrgentMessage] = useState({
    message: "",
    active: true
  });

  // UPI Settings state
  const [upiSettings, setUpiSettings] = useState({
    upi_id: "",
    merchant_name: "Khorad Masjid Website",
    qr_code_image: ""
  });
  const [qrCodePreview, setQrCodePreview] = useState("");

  // Salah Progress state
  const [salahProgress, setSalahProgress] = useState([]);

  // Donations state
  const [donations, setDonations] = useState([]);

  // Donation Analytics state
  const [analyticsMonth, setAnalyticsMonth] = useState(new Date().getMonth() + 1);
  const [analyticsYear, setAnalyticsYear] = useState(new Date().getFullYear());
  const [analyticsData, setAnalyticsData] = useState({
    total_donation_received: 0,
    masjid_expense: 0,
    masjid_maintenance: 0,
    sadaqah: 0,
    zakat_fund: 0,
    event_expense: 0
  });

  // Email Subscribers state
  const [subscribers, setSubscribers] = useState([]);
  const [visitorCount, setVisitorCount] = useState(0);

  // Daily Quotes state
  const [dailyQuotes, setDailyQuotes] = useState([]);
  const [newQuote, setNewQuote] = useState({
    quote_english: "",
    quote_urdu: "",
    source: "Islamic Reminder",
    active: true,
    order: 1
  });
  const [editingQuote, setEditingQuote] = useState(null);

  // Fatwa Questions state
  const [fatwaQuestions, setFatwaQuestions] = useState([]);
  const [replyingToFatwa, setReplyingToFatwa] = useState(null);
  const [fatwaReply, setFatwaReply] = useState("");
  const [fatwaFilter, setFatwaFilter] = useState("all"); // all, pending, answered

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin/login');
      return;
    }
    fetchPrayerTimes();
    fetchSliderItems();
    fetchRegistrations();
    fetchRegistrationSettings();
    fetchGalleryImages();
    fetchCommitteeMembers();
    fetchImamInfo();
    fetchUrgentMessage();
    fetchUPISettings();
    fetchSalahProgress();
    fetchDonations();
    fetchSubscribers();
    fetchVisitorCount();
    fetchDailyQuotes();
    fetchFatwaQuestions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('adminToken');
    return {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    };
  };

  const fetchPrayerTimes = async () => {
    try {
      const response = await axios.get(`${API}/prayer-times`);
      setPrayerTimes(response.data);
    } catch (error) {
      console.error('Error fetching prayer times:', error);
    }
  };

  const fetchSliderItems = async () => {
    try {
      const response = await axios.get(`${API}/slider`);
      setSliderItems(response.data);
    } catch (error) {
      console.error('Error fetching slider items:', error);
    }
  };

  const updatePrayerTimes = async () => {
    try {
      await axios.post(`${API}/prayer-times`, prayerTimes, getAuthHeaders());
      toast.success('Prayer times updated successfully!');
    } catch (error) {
      console.error('Error updating prayer times:', error);
      toast.error('Failed to update prayer times');
    }
  };

  const addSliderItem = async () => {
    if (!newSlider.image_url && !imagePreview) {
      toast.error('Please provide an image URL or upload an image');
      return;
    }

    try {
      const sliderData = {
        ...newSlider,
        image_url: imagePreview || newSlider.image_url
      };
      
      await axios.post(`${API}/slider`, sliderData, getAuthHeaders());
      toast.success('Slider item added successfully!');
      setNewSlider({ image_url: "", title: "", message: "", order: 0 });
      setImagePreview("");
      fetchSliderItems();
    } catch (error) {
      console.error('Error adding slider item:', error);
      toast.error('Failed to add slider item');
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image size should be less than 2MB');
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    setUploadingImage(true);
    const reader = new FileReader();
    
    reader.onloadend = () => {
      setImagePreview(reader.result);
      setNewSlider({...newSlider, image_url: ""});
      setUploadingImage(false);
      toast.success('Image uploaded successfully!');
    };
    
    reader.onerror = () => {
      setUploadingImage(false);
      toast.error('Failed to upload image');
    };
    
    reader.readAsDataURL(file);
  };

  const clearImageUpload = () => {
    setImagePreview("");
    setNewSlider({...newSlider, image_url: ""});
  };

  const deleteSliderItem = async (itemId) => {
    try {
      await axios.delete(`${API}/slider/${itemId}`, getAuthHeaders());
      toast.success('Slider item deleted successfully!');
      fetchSliderItems();
    } catch (error) {
      console.error('Error deleting slider item:', error);
      toast.error('Failed to delete slider item');
    }
  };

  const fetchRegistrations = async () => {
    try {
      const response = await axios.get(`${API}/registrations`, getAuthHeaders());
      setRegistrations(response.data);
    } catch (error) {
      console.error('Error fetching registrations:', error);
    }
  };

  const fetchGalleryImages = async () => {
    try {
      const response = await axios.get(`${API}/gallery`);
      setGalleryImages(response.data);
    } catch (error) {
      console.error('Error fetching gallery images:', error);
    }
  };

  const handleGalleryImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image size should be less than 2MB');
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    setUploadingGalleryImage(true);
    const reader = new FileReader();
    
    reader.onloadend = () => {
      setGalleryImagePreview(reader.result);
      setNewGalleryImage({...newGalleryImage, image_url: ""});
      setUploadingGalleryImage(false);
      toast.success('Image uploaded successfully!');
    };
    
    reader.onerror = () => {
      setUploadingGalleryImage(false);
      toast.error('Failed to upload image');
    };
    
    reader.readAsDataURL(file);
  };

  const clearGalleryImageUpload = () => {
    setGalleryImagePreview("");
    setNewGalleryImage({...newGalleryImage, image_url: ""});
  };

  const addGalleryImage = async () => {
    if (!newGalleryImage.image_url && !galleryImagePreview) {
      toast.error('Please provide an image URL or upload an image');
      return;
    }

    try {
      const imageData = {
        ...newGalleryImage,
        image_url: galleryImagePreview || newGalleryImage.image_url
      };
      
      await axios.post(`${API}/gallery`, imageData, getAuthHeaders());
      toast.success(t('galleryImageAdded', language));
      setNewGalleryImage({ image_url: "", title: "", description: "" });
      setGalleryImagePreview("");
      fetchGalleryImages();
    } catch (error) {
      console.error('Error adding gallery image:', error);
      toast.error('Failed to add gallery image');
    }
  };

  const deleteGalleryImage = async (imageId) => {
    try {
      await axios.delete(`${API}/gallery/${imageId}`, getAuthHeaders());
      toast.success(t('galleryImageDeleted', language));
      fetchGalleryImages();
    } catch (error) {
      console.error('Error deleting gallery image:', error);
      toast.error('Failed to delete gallery image');
    }
  };

  // Committee functions
  const fetchCommitteeMembers = async () => {
    try {
      const response = await axios.get(`${API}/committee/all`, getAuthHeaders());
      setCommitteeMembers(response.data);
    } catch (error) {
      console.error('Error fetching committee members:', error);
    }
  };

  const addCommitteeMember = async () => {
    if (!newMember.name || !newMember.phone || !newMember.experience) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      await axios.post(`${API}/committee`, newMember, getAuthHeaders());
      toast.success(t('memberAdded', language));
      setNewMember({ name: "", phone: "", experience: "", rank: 1, published: true });
      fetchCommitteeMembers();
    } catch (error) {
      console.error('Error adding committee member:', error);
      toast.error(error.response?.data?.detail || 'Failed to add committee member');
    }
  };

  const updateCommitteeMember = async () => {
    if (!editingMember) return;

    try {
      await axios.put(`${API}/committee/${editingMember.id}`, editingMember, getAuthHeaders());
      toast.success(t('memberUpdated', language));
      setEditingMember(null);
      fetchCommitteeMembers();
    } catch (error) {
      console.error('Error updating committee member:', error);
      toast.error(error.response?.data?.detail || 'Failed to update committee member');
    }
  };

  const deleteCommitteeMember = async (memberId) => {
    try {
      await axios.delete(`${API}/committee/${memberId}`, getAuthHeaders());
      toast.success(t('memberDeleted', language));
      fetchCommitteeMembers();
    } catch (error) {
      console.error('Error deleting committee member:', error);
      toast.error('Failed to delete committee member');
    }
  };

  const toggleMemberPublish = async (member) => {
    try {
      await axios.put(`${API}/committee/${member.id}`, { published: !member.published }, getAuthHeaders());
      toast.success(member.published ? 'Member unpublished' : 'Member published');
      fetchCommitteeMembers();
    } catch (error) {
      console.error('Error toggling publish status:', error);
      toast.error('Failed to update status');
    }
  };

  // Imam functions
  const fetchImamInfo = async () => {
    try {
      const response = await axios.get(`${API}/imam`);
      if (response.data) {
        setImamInfo(response.data);
        setImamPhotoPreview(response.data.photo_url || "");
      }
    } catch (error) {
      console.error('Error fetching imam info:', error);
    }
  };

  const handleImamPhotoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image size should be less than 2MB');
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImamPhotoPreview(reader.result);
      setImamInfo({...imamInfo, photo_url: reader.result});
      toast.success('Photo uploaded successfully!');
    };
    reader.readAsDataURL(file);
  };

  const updateImamInfo = async () => {
    if (!imamInfo.name || !imamInfo.photo_url || !imamInfo.contact_number) {
      toast.error('Please fill all fields');
      return;
    }

    try {
      await axios.post(`${API}/imam`, imamInfo, getAuthHeaders());
      toast.success(t('imamUpdated', language));
      fetchImamInfo();
    } catch (error) {
      console.error('Error updating imam info:', error);
      toast.error('Failed to update imam information');
    }
  };

  // Urgent Message functions
  const fetchUrgentMessage = async () => {
    try {
      const response = await axios.get(`${API}/urgent-message/admin`, getAuthHeaders());
      if (response.data) {
        setUrgentMessage(response.data);
      }
    } catch (error) {
      console.error('Error fetching urgent message:', error);
    }
  };

  const updateUrgentMessage = async () => {
    try {
      await axios.post(`${API}/urgent-message`, urgentMessage, getAuthHeaders());
      toast.success(t('urgentMessageUpdated', language));
      fetchUrgentMessage();
    } catch (error) {
      console.error('Error updating urgent message:', error);
      toast.error('Failed to update urgent message');
    }
  };

  // UPI Settings functions
  const fetchUPISettings = async () => {
    try {
      const response = await axios.get(`${API}/upi-settings`);
      if (response.data) {
        setUpiSettings(response.data);
        setQrCodePreview(response.data.qr_code_image || "");
      }
    } catch (error) {
      console.error('Error fetching UPI settings:', error);
    }
  };

  const handleQRCodeUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image size should be less than 2MB');
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setQrCodePreview(reader.result);
      setUpiSettings({...upiSettings, qr_code_image: reader.result});
      toast.success('QR code uploaded successfully!');
    };
    reader.readAsDataURL(file);
  };

  const updateUPISettings = async () => {
    if (!upiSettings.qr_code_image) {
      toast.error('Please upload QR code image');
      return;
    }

    try {
      await axios.post(`${API}/upi-settings`, upiSettings, getAuthHeaders());
      toast.success(t('upiSettingsUpdated', language));
      fetchUPISettings();
    } catch (error) {
      console.error('Error updating UPI settings:', error);
      toast.error('Failed to update UPI settings');
    }
  };

  const fetchSalahProgress = async () => {
    try {
      const response = await axios.get(`${API}/admin/salah-progress`, getAuthHeaders());
      setSalahProgress(response.data);
    } catch (error) {
      console.error('Error fetching salah progress:', error);
    }
  };

  const fetchRegistrationSettings = async () => {
    try {
      const response = await axios.get(`${API}/registration-settings`, getAuthHeaders());
      setListPublic(response.data.list_public || false);
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const toggleListVisibility = async () => {
    try {
      await axios.post(`${API}/registration-settings`, { list_public: !listPublic }, getAuthHeaders());
      setListPublic(!listPublic);
      toast.success(`List is now ${!listPublic ? 'public' : 'private'}`);
    } catch (error) {
      console.error('Error updating settings:', error);
      toast.error('Failed to update settings');
    }
  };

  const updateRegistrationStatus = async (registrationId, newStatus) => {
    try {
      await axios.put(`${API}/registrations/${registrationId}/status`, 
        { status: newStatus }, 
        getAuthHeaders()
      );
      toast.success(t('statusUpdated', language));
      fetchRegistrations();
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    }
  };

  const getStatusBadgeColor = (status) => {
    switch(status) {
      case 'accepted':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    }
  };

  // Donation functions
  const fetchDonations = async () => {
    try {
      const response = await axios.get(`${API}/admin/donations`, getAuthHeaders());
      setDonations(response.data);
    } catch (error) {
      console.error('Error fetching donations:', error);
    }
  };

  const updateDonationStatus = async (donationId, newStatus) => {
    try {
      await axios.put(`${API}/admin/donations/${donationId}/status`, 
        { status: newStatus }, 
        getAuthHeaders()
      );
      toast.success(t('statusUpdated', language));
      fetchDonations();
    } catch (error) {
      console.error('Error updating donation status:', error);
      toast.error('Failed to update status');
    }
  };

  const deleteDonation = async (donationId) => {
    if (!window.confirm('Are you sure you want to delete this donation record?')) return;
    try {
      await axios.delete(`${API}/admin/donations/${donationId}`, getAuthHeaders());
      toast.success('Donation record deleted');
      fetchDonations();
    } catch (error) {
      console.error('Error deleting donation:', error);
      toast.error('Failed to delete donation');
    }
  };

  // Donation Analytics functions
  const fetchDonationAnalytics = async (month, year) => {
    try {
      const response = await axios.get(`${API}/donation-analytics?month=${month}&year=${year}`);
      setAnalyticsData({
        total_donation_received: response.data.total_donation_received || 0,
        masjid_expense: response.data.masjid_expense || 0,
        masjid_maintenance: response.data.masjid_maintenance || 0,
        sadaqah: response.data.sadaqah || 0,
        zakat_fund: response.data.zakat_fund || 0,
        event_expense: response.data.event_expense || 0
      });
    } catch (error) {
      console.error('Error fetching donation analytics:', error);
    }
  };

  const saveDonationAnalytics = async () => {
    try {
      await axios.post(`${API}/admin/donation-analytics`, {
        month: analyticsMonth,
        year: analyticsYear,
        ...analyticsData
      }, getAuthHeaders());
      toast.success(t('analyticsSaved', language));
    } catch (error) {
      console.error('Error saving donation analytics:', error);
      toast.error('Failed to save analytics');
    }
  };

  // Subscribers functions
  const fetchSubscribers = async () => {
    try {
      const response = await axios.get(`${API}/admin/subscribers`, getAuthHeaders());
      setSubscribers(response.data);
    } catch (error) {
      console.error('Error fetching subscribers:', error);
    }
  };

  const deleteSubscriber = async (subscriberId) => {
    if (!window.confirm('Are you sure you want to delete this subscriber?')) return;
    try {
      await axios.delete(`${API}/admin/subscribers/${subscriberId}`, getAuthHeaders());
      toast.success('Subscriber deleted');
      fetchSubscribers();
    } catch (error) {
      console.error('Error deleting subscriber:', error);
      toast.error('Failed to delete subscriber');
    }
  };

  const fetchVisitorCount = async () => {
    try {
      const response = await axios.get(`${API}/visitor-count`);
      setVisitorCount(response.data.total_visits);
    } catch (error) {
      console.error('Error fetching visitor count:', error);
    }
  };

  // Daily Quotes functions
  const fetchDailyQuotes = async () => {
    try {
      const response = await axios.get(`${API}/admin/daily-quotes`, getAuthHeaders());
      setDailyQuotes(response.data);
    } catch (error) {
      console.error('Error fetching daily quotes:', error);
    }
  };

  const addDailyQuote = async () => {
    if (!newQuote.quote_english.trim()) {
      toast.error('Please enter English quote');
      return;
    }
    try {
      await axios.post(`${API}/admin/daily-quotes`, newQuote, getAuthHeaders());
      toast.success(t('quoteAdded', language));
      setNewQuote({
        quote_english: "",
        quote_urdu: "",
        source: "Islamic Reminder",
        active: true,
        order: dailyQuotes.length + 1
      });
      fetchDailyQuotes();
    } catch (error) {
      console.error('Error adding quote:', error);
      toast.error('Failed to add quote');
    }
  };

  const updateDailyQuote = async () => {
    if (!editingQuote) return;
    try {
      await axios.put(`${API}/admin/daily-quotes/${editingQuote.id}`, {
        quote_english: editingQuote.quote_english,
        quote_urdu: editingQuote.quote_urdu,
        source: editingQuote.source,
        active: editingQuote.active,
        order: editingQuote.order
      }, getAuthHeaders());
      toast.success(t('quoteUpdated', language));
      setEditingQuote(null);
      fetchDailyQuotes();
    } catch (error) {
      console.error('Error updating quote:', error);
      toast.error('Failed to update quote');
    }
  };

  const deleteDailyQuote = async (quoteId) => {
    if (!window.confirm('Are you sure you want to delete this quote?')) return;
    try {
      await axios.delete(`${API}/admin/daily-quotes/${quoteId}`, getAuthHeaders());
      toast.success(t('quoteDeleted', language));
      fetchDailyQuotes();
    } catch (error) {
      console.error('Error deleting quote:', error);
      toast.error('Failed to delete quote');
    }
  };

  // Fatwa Questions functions
  const fetchFatwaQuestions = async () => {
    try {
      const response = await axios.get(`${API}/admin/fatwa-questions`, getAuthHeaders());
      setFatwaQuestions(response.data);
    } catch (error) {
      console.error('Error fetching fatwa questions:', error);
    }
  };

  const updateFatwaStatus = async (questionId, status, answer = "") => {
    try {
      await axios.put(`${API}/admin/fatwa-questions/${questionId}`, 
        { status, answer }, 
        getAuthHeaders()
      );
      toast.success(t('fatwaStatusUpdated', language));
      setReplyingToFatwa(null);
      setFatwaReply("");
      fetchFatwaQuestions();
    } catch (error) {
      console.error('Error updating fatwa status:', error);
      toast.error('Failed to update fatwa status');
    }
  };

  const deleteFatwaQuestion = async (questionId) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;
    try {
      await axios.delete(`${API}/admin/fatwa-questions/${questionId}`, getAuthHeaders());
      toast.success(t('fatwaDeleted', language));
      fetchFatwaQuestions();
    } catch (error) {
      console.error('Error deleting fatwa question:', error);
      toast.error('Failed to delete question');
    }
  };

  const getCategoryLabel = (category, lang) => {
    const categoryMap = {
      prayer: t('fatwaCategoryPrayer', lang),
      fasting: t('fatwaCategoryFasting', lang),
      marriage: t('fatwaCategoryMarriage', lang),
      business: t('fatwaCategoryBusiness', lang),
      purification: t('fatwaCategoryPurification', lang),
      other: t('fatwaCategoryOther', lang)
    };
    return categoryMap[category] || category;
  };

  const getCategoryColor = (category) => {
    const colorMap = {
      prayer: 'bg-blue-100 text-blue-800',
      fasting: 'bg-amber-100 text-amber-800',
      marriage: 'bg-pink-100 text-pink-800',
      business: 'bg-green-100 text-green-800',
      purification: 'bg-cyan-100 text-cyan-800',
      other: 'bg-slate-100 text-slate-800'
    };
    return colorMap[category] || 'bg-slate-100 text-slate-800';
  };

  const filteredFatwaQuestions = fatwaQuestions.filter(q => {
    if (fatwaFilter === "all") return true;
    return q.status === fatwaFilter;
  });

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
    toast.success('Logged out successfully');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] islamic-pattern">
      <div className="bg-emerald-700 text-white py-4 shadow-lg">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold font-serif">Admin Dashboard</h1>
          <Button
            data-testid="admin-logout-button"
            onClick={handleLogout}
            variant="outline"
            className="bg-white text-emerald-700 hover:bg-emerald-50"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="prayer-times" className="space-y-6">
          <TabsList className="flex flex-wrap gap-2 h-auto p-2 max-w-6xl">
            <TabsTrigger value="urgent-message" className="flex-shrink-0">{t('urgentMessage', language)}</TabsTrigger>
            <TabsTrigger value="upi-settings" className="flex-shrink-0">{t('upiSettings', language)}</TabsTrigger>
            <TabsTrigger value="salah-progress" className="flex-shrink-0">{t('salahProgressTracker', language)}</TabsTrigger>
            <TabsTrigger value="prayer-times" className="flex-shrink-0">{t('prayerTimes', language)}</TabsTrigger>
            <TabsTrigger value="slider" className="flex-shrink-0">{t('heroSlider', language)}</TabsTrigger>
            <TabsTrigger value="gallery" className="flex-shrink-0">{t('masjidGallery', language)}</TabsTrigger>
            <TabsTrigger value="committee" className="flex-shrink-0">{t('committeeYouthGroup', language)}</TabsTrigger>
            <TabsTrigger value="imam" className="flex-shrink-0">{t('imam', language)}</TabsTrigger>
            <TabsTrigger value="registrations" className="flex-shrink-0">{t('registrations', language)}</TabsTrigger>
            <TabsTrigger value="donations" className="flex-shrink-0">{t('donationRecords', language)}</TabsTrigger>
            <TabsTrigger value="donation-analytics" className="flex-shrink-0">{t('donationAnalytics', language)}</TabsTrigger>
            <TabsTrigger value="subscribers" className="flex-shrink-0">{t('subscribers', language)}</TabsTrigger>
            <TabsTrigger value="daily-quotes" className="flex-shrink-0">{t('dailyQuotes', language)}</TabsTrigger>
            <TabsTrigger value="fatwa-queries" className="flex-shrink-0">{t('fatwaQueries', language)}</TabsTrigger>
          </TabsList>

          <TabsContent value="urgent-message">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  {t('urgentMessage', language)}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-slate-600">{t('urgentMessageDescription', language)}</p>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">{t('messageText', language)}</label>
                  <Input
                    data-testid="urgent-message-input"
                    type="text"
                    value={urgentMessage.message}
                    onChange={(e) => setUrgentMessage({...urgentMessage, message: e.target.value})}
                    placeholder={t('enterUrgentMessage', language)}
                    className="bg-slate-50"
                  />
                </div>
                
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={urgentMessage.active}
                      onChange={(e) => setUrgentMessage({...urgentMessage, active: e.target.checked})}
                      className="w-4 h-4 text-red-600"
                    />
                    <span className="text-sm font-medium">{t('showUrgentMessage', language)}</span>
                  </label>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  <Button
                    data-testid="update-urgent-message-button"
                    onClick={updateUrgentMessage}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    {t('updateUrgentMessage', language)}
                  </Button>
                  <Button
                    onClick={() => setUrgentMessage({message: "", active: false})}
                    variant="outline"
                  >
                    {t('clearMessage', language)}
                  </Button>
                </div>
                
                {urgentMessage.message && urgentMessage.active && (
                  <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-800 font-medium">{t('preview', language)}:</p>
                    <p className="text-red-700 mt-1">{urgentMessage.message}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="upi-settings">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IndianRupee className="w-5 h-5 text-emerald-600" />
                  {t('upiSettings', language)}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-slate-600">{t('upiSettingsDescription', language)}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('qrCodeImage', language)} *</label>
                      <Input
                        data-testid="qr-code-upload-input"
                        type="file"
                        accept="image/*"
                        onChange={handleQRCodeUpload}
                        className="bg-slate-50"
                      />
                      <p className="text-xs text-slate-500">{t('qrCodeHelp', language)}</p>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('upiId', language)} ({t('optional', language)})</label>
                      <Input
                        data-testid="upi-id-input"
                        type="text"
                        value={upiSettings.upi_id}
                        onChange={(e) => setUpiSettings({...upiSettings, upi_id: e.target.value})}
                        placeholder="yourname@paytm, yourname@ybl, etc."
                        className="bg-slate-50"
                      />
                      <p className="text-xs text-slate-500">{t('upiIdHelp', language)}</p>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('merchantName', language)}</label>
                      <Input
                        data-testid="merchant-name-input"
                        type="text"
                        value={upiSettings.merchant_name}
                        onChange={(e) => setUpiSettings({...upiSettings, merchant_name: e.target.value})}
                        placeholder="Khorad Masjid Website"
                        className="bg-slate-50"
                      />
                    </div>
                    
                    <Button
                      data-testid="update-upi-settings-button"
                      onClick={updateUPISettings}
                      className="w-full bg-emerald-700 hover:bg-emerald-800"
                    >
                      {t('updateUPISettings', language)}
                    </Button>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">{t('qrCodePreview', language)}</label>
                    <div className="aspect-square w-full max-w-[300px] bg-slate-100 rounded-xl overflow-hidden border-2 border-slate-200 flex items-center justify-center">
                      {qrCodePreview ? (
                        <img
                          src={qrCodePreview}
                          alt="QR Code Preview"
                          className="w-full h-full object-contain p-4"
                        />
                      ) : (
                        <div className="text-center text-slate-400 p-8">
                          <IndianRupee className="w-16 h-16 mx-auto mb-2 opacity-30" />
                          <p className="text-sm">{t('noQRCode', language)}</p>
                        </div>
                      )}
                    </div>
                    {upiSettings.upi_id && (
                      <p className="text-sm text-center text-slate-600 mt-2">
                        UPI ID: <span className="font-mono font-semibold">{upiSettings.upi_id}</span>
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="salah-progress">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-purple-600" />
                  {t('salahProgressTracker', language)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 mb-4">{t('viewAllUsersProgress', language)}</p>
                
                {salahProgress.length === 0 ? (
                  <p className="text-slate-500 text-center py-8">{t('noUsersYet', language)}</p>
                ) : (
                  <div className="space-y-4 max-h-[600px] overflow-y-auto">
                    {salahProgress.map((user) => (
                      <div
                        key={user.user_id}
                        className="p-4 bg-slate-50 rounded-lg border border-slate-200"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            {user.picture ? (
                              <img src={user.picture} alt={user.name} className="w-10 h-10 rounded-full" />
                            ) : (
                              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                                <User className="w-5 h-5 text-purple-600" />
                              </div>
                            )}
                            <div>
                              <p className="font-semibold text-slate-800">{user.name}</p>
                              <p className="text-sm text-slate-500">{user.email}</p>
                            </div>
                          </div>
                          <div className="flex gap-4 text-sm">
                            <div className="text-center">
                              <p className="font-bold text-purple-700">{user.total_prayers}</p>
                              <p className="text-xs text-slate-500">{t('prayers', language)}</p>
                            </div>
                            <div className="text-center">
                              <p className="font-bold text-emerald-700">{user.total_quran}</p>
                              <p className="text-xs text-slate-500">{t('quran', language)}</p>
                            </div>
                            <div className="text-center">
                              <p className="font-bold text-amber-600">{user.total_taraweeh}</p>
                              <p className="text-xs text-slate-500">{t('taraweeh', language)}</p>
                            </div>
                            <div className="text-center">
                              <p className="font-bold text-slate-700">{user.days_tracked}</p>
                              <p className="text-xs text-slate-500">{t('daysTracked', language)}</p>
                            </div>
                          </div>
                        </div>
                        
                        {user.progress && user.progress.length > 0 && (
                          <div className="mt-2">
                            <p className="text-xs text-slate-500 mb-2">Daily Progress:</p>
                            <div className="flex flex-wrap gap-1">
                              {user.progress.map((day) => {
                                const completed = [day.fajr, day.dhuhr, day.asr, day.maghrib, day.isha].filter(Boolean).length;
                                return (
                                  <div
                                    key={day.day}
                                    className={`w-8 h-8 rounded flex items-center justify-center text-xs font-medium ${
                                      completed === 5 ? 'bg-purple-600 text-white' :
                                      completed > 0 ? 'bg-purple-200 text-purple-800' :
                                      'bg-slate-200 text-slate-500'
                                    }`}
                                    title={`Day ${day.day}: ${completed}/5 prayers`}
                                  >
                                    {day.day}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="prayer-times">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Manage Prayer Times
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Fajr</label>
                    <Input
                      data-testid="prayer-time-fajr-input"
                      type="time"
                      value={prayerTimes.fajr}
                      onChange={(e) => setPrayerTimes({...prayerTimes, fajr: e.target.value})}
                      className="bg-slate-50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Dhuhr</label>
                    <Input
                      data-testid="prayer-time-dhuhr-input"
                      type="time"
                      value={prayerTimes.dhuhr}
                      onChange={(e) => setPrayerTimes({...prayerTimes, dhuhr: e.target.value})}
                      className="bg-slate-50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Asr</label>
                    <Input
                      data-testid="prayer-time-asr-input"
                      type="time"
                      value={prayerTimes.asr}
                      onChange={(e) => setPrayerTimes({...prayerTimes, asr: e.target.value})}
                      className="bg-slate-50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Maghrib</label>
                    <Input
                      data-testid="prayer-time-maghrib-input"
                      type="time"
                      value={prayerTimes.maghrib}
                      onChange={(e) => setPrayerTimes({...prayerTimes, maghrib: e.target.value})}
                      className="bg-slate-50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Isha</label>
                    <Input
                      data-testid="prayer-time-isha-input"
                      type="time"
                      value={prayerTimes.isha}
                      onChange={(e) => setPrayerTimes({...prayerTimes, isha: e.target.value})}
                      className="bg-slate-50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Location</label>
                    <Input
                      data-testid="prayer-time-location-input"
                      type="text"
                      value={prayerTimes.location}
                      onChange={(e) => setPrayerTimes({...prayerTimes, location: e.target.value})}
                      className="bg-slate-50"
                      placeholder="Khorad Mahagama Godda, Jharkhand"
                    />
                  </div>
                </div>
                <Button
                  data-testid="update-prayer-times-button"
                  onClick={updatePrayerTimes}
                  className="w-full bg-emerald-700 hover:bg-emerald-800"
                >
                  Update Prayer Times
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="slider">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="w-5 h-5" />
                    Add New Slider Item
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Image URL</label>
                    <Input
                      data-testid="slider-image-url-input"
                      type="text"
                      value={newSlider.image_url}
                      onChange={(e) => {
                        setNewSlider({...newSlider, image_url: e.target.value});
                        setImagePreview("");
                      }}
                      placeholder="https://example.com/image.jpg"
                      className="bg-slate-50"
                      disabled={!!imagePreview}
                    />
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="flex-1 border-t border-slate-300"></div>
                    <span className="text-sm text-slate-500">OR</span>
                    <div className="flex-1 border-t border-slate-300"></div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Upload Image</label>
                    <div className="flex gap-2">
                      <Input
                        data-testid="slider-image-upload-input"
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="bg-slate-50"
                        disabled={!!newSlider.image_url || uploadingImage}
                      />
                      {imagePreview && (
                        <Button
                          type="button"
                          onClick={clearImageUpload}
                          variant="outline"
                          size="sm"
                        >
                          Clear
                        </Button>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">Max size: 2MB. Supported formats: JPG, PNG, GIF, WebP</p>
                  </div>
                  
                  {imagePreview && (
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Image Preview</label>
                      <div className="relative w-full h-48 bg-slate-100 rounded-lg overflow-hidden">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Title (Optional)</label>
                    <Input
                      data-testid="slider-title-input"
                      type="text"
                      value={newSlider.title}
                      onChange={(e) => setNewSlider({...newSlider, title: e.target.value})}
                      placeholder="Slide title"
                      className="bg-slate-50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Message (Optional)</label>
                    <Input
                      data-testid="slider-message-input"
                      type="text"
                      value={newSlider.message}
                      onChange={(e) => setNewSlider({...newSlider, message: e.target.value})}
                      placeholder="Message or announcement"
                      className="bg-slate-50"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Order</label>
                    <Input
                      data-testid="slider-order-input"
                      type="number"
                      value={newSlider.order}
                      onChange={(e) => setNewSlider({...newSlider, order: parseInt(e.target.value) || 0})}
                      className="bg-slate-50"
                    />
                  </div>
                  <Button
                    data-testid="add-slider-button"
                    onClick={addSliderItem}
                    className="w-full bg-emerald-700 hover:bg-emerald-800"
                  >
                    Add Slider Item
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Image className="w-5 h-5" />
                    Current Slider Items
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {sliderItems.length === 0 ? (
                      <p className="text-slate-500 text-center py-8">No slider items yet</p>
                    ) : (
                      sliderItems.map((item) => (
                        <div
                          key={item.id}
                          data-testid={`slider-item-${item.id}`}
                          className="flex items-center gap-4 p-4 bg-slate-50 rounded-lg"
                        >
                          <img
                            src={item.image_url}
                            alt={item.title || 'Slider'}
                            className="w-24 h-16 object-cover rounded"
                          />
                          <div className="flex-1">
                            <p className="font-medium">{item.title || 'No title'}</p>
                            <p className="text-sm text-slate-600">{item.message || 'No message'}</p>
                            <p className="text-xs text-slate-500">Order: {item.order}</p>
                          </div>
                          <Button
                            data-testid={`delete-slider-${item.id}`}
                            onClick={() => deleteSliderItem(item.id)}
                            variant="destructive"
                            size="sm"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="gallery">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="w-5 h-5" />
                    {t('addGalleryImage', language)}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">{t('imageUrl', language)}</label>
                    <Input
                      data-testid="gallery-image-url-input"
                      type="text"
                      value={newGalleryImage.image_url}
                      onChange={(e) => {
                        setNewGalleryImage({...newGalleryImage, image_url: e.target.value});
                        setGalleryImagePreview("");
                      }}
                      placeholder="https://example.com/image.jpg"
                      className="bg-slate-50"
                      disabled={!!galleryImagePreview}
                    />
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="flex-1 border-t border-slate-300"></div>
                    <span className="text-sm text-slate-500">OR</span>
                    <div className="flex-1 border-t border-slate-300"></div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">{t('uploadImage', language)}</label>
                    <div className="flex gap-2">
                      <Input
                        data-testid="gallery-image-upload-input"
                        type="file"
                        accept="image/*"
                        onChange={handleGalleryImageUpload}
                        className="bg-slate-50"
                        disabled={!!newGalleryImage.image_url || uploadingGalleryImage}
                      />
                      {galleryImagePreview && (
                        <Button
                          type="button"
                          onClick={clearGalleryImageUpload}
                          variant="outline"
                          size="sm"
                        >
                          Clear
                        </Button>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">{t('maxImageSize', language)}</p>
                  </div>
                  
                  {galleryImagePreview && (
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('imagePreview', language)}</label>
                      <div className="relative w-full h-48 bg-slate-100 rounded-lg overflow-hidden">
                        <img
                          src={galleryImagePreview}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">{t('title', language)} {t('optional', language)}</label>
                    <Input
                      data-testid="gallery-title-input"
                      type="text"
                      value={newGalleryImage.title}
                      onChange={(e) => setNewGalleryImage({...newGalleryImage, title: e.target.value})}
                      placeholder={t('enterImageTitle', language)}
                      className="bg-slate-50"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">{t('description', language)} {t('optional', language)}</label>
                    <Input
                      data-testid="gallery-description-input"
                      type="text"
                      value={newGalleryImage.description}
                      onChange={(e) => setNewGalleryImage({...newGalleryImage, description: e.target.value})}
                      placeholder={t('enterImageDescription', language)}
                      className="bg-slate-50"
                    />
                  </div>
                  
                  <Button
                    data-testid="add-gallery-image-button"
                    onClick={addGalleryImage}
                    className="w-full bg-emerald-700 hover:bg-emerald-800"
                  >
                    {t('addGalleryImage', language)}
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Images className="w-5 h-5" />
                    {t('currentGalleryImages', language)}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {galleryImages.length === 0 ? (
                      <p className="text-slate-500 text-center py-8 col-span-full">{t('noGalleryImages', language)}</p>
                    ) : (
                      galleryImages.map((image) => (
                        <div
                          key={image.id}
                          data-testid={`gallery-admin-item-${image.id}`}
                          className="relative group bg-slate-50 rounded-lg overflow-hidden shadow-sm"
                        >
                          <img
                            src={image.image_url}
                            alt={image.title || 'Gallery'}
                            className="w-full h-40 object-cover"
                          />
                          <div className="p-3">
                            <p className="font-medium text-sm truncate">{image.title || t('noTitle', language)}</p>
                            <p className="text-xs text-slate-600 truncate">{image.description || t('noDescription', language)}</p>
                          </div>
                          <Button
                            data-testid={`delete-gallery-${image.id}`}
                            onClick={() => deleteGalleryImage(image.id)}
                            variant="destructive"
                            size="sm"
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="committee">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="w-5 h-5" />
                    {editingMember ? 'Edit Committee Member' : t('addCommitteeMember', language)}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('memberName', language)} *</label>
                      <Input
                        data-testid="member-name-input"
                        type="text"
                        value={editingMember ? editingMember.name : newMember.name}
                        onChange={(e) => editingMember 
                          ? setEditingMember({...editingMember, name: e.target.value})
                          : setNewMember({...newMember, name: e.target.value})}
                        placeholder={t('enterMemberName', language)}
                        className="bg-slate-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('phoneNumber', language)} *</label>
                      <Input
                        data-testid="member-phone-input"
                        type="text"
                        value={editingMember ? editingMember.phone : newMember.phone}
                        onChange={(e) => editingMember 
                          ? setEditingMember({...editingMember, phone: e.target.value})
                          : setNewMember({...newMember, phone: e.target.value})}
                        placeholder={t('enterPhoneNumber', language)}
                        className="bg-slate-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('workingExperience', language)} *</label>
                      <Input
                        data-testid="member-experience-input"
                        type="text"
                        value={editingMember ? editingMember.experience : newMember.experience}
                        onChange={(e) => editingMember 
                          ? setEditingMember({...editingMember, experience: e.target.value})
                          : setNewMember({...newMember, experience: e.target.value})}
                        placeholder={t('enterExperience', language)}
                        className="bg-slate-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('rank', language)} (1-21) *</label>
                      <Input
                        data-testid="member-rank-input"
                        type="number"
                        min="1"
                        max="21"
                        value={editingMember ? editingMember.rank : newMember.rank}
                        onChange={(e) => editingMember 
                          ? setEditingMember({...editingMember, rank: parseInt(e.target.value) || 1})
                          : setNewMember({...newMember, rank: parseInt(e.target.value) || 1})}
                        placeholder={t('enterRank', language)}
                        className="bg-slate-50"
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingMember ? editingMember.published : newMember.published}
                        onChange={(e) => editingMember 
                          ? setEditingMember({...editingMember, published: e.target.checked})
                          : setNewMember({...newMember, published: e.target.checked})}
                        className="w-4 h-4 text-emerald-700"
                      />
                      <span className="text-sm font-medium">{t('publishMember', language)}</span>
                    </label>
                  </div>
                  
                  <div className="flex gap-2">
                    {editingMember ? (
                      <>
                        <Button
                          data-testid="update-member-button"
                          onClick={updateCommitteeMember}
                          className="flex-1 bg-emerald-700 hover:bg-emerald-800"
                        >
                          Update Member
                        </Button>
                        <Button
                          onClick={() => setEditingMember(null)}
                          variant="outline"
                          className="flex-1"
                        >
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <Button
                        data-testid="add-member-button"
                        onClick={addCommitteeMember}
                        className="w-full bg-emerald-700 hover:bg-emerald-800"
                      >
                        {t('addCommitteeMember', language)}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    {t('currentCommitteeMembers', language)} ({committeeMembers.length}/21)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {committeeMembers.length === 0 ? (
                      <p className="text-slate-500 text-center py-8">{t('noCommitteeMembers', language)}</p>
                    ) : (
                      committeeMembers.map((member) => (
                        <div
                          key={member.id}
                          data-testid={`committee-member-${member.id}`}
                          className={`p-4 rounded-lg border ${member.published ? 'bg-slate-50 border-slate-200' : 'bg-yellow-50 border-yellow-200'}`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="bg-emerald-100 text-emerald-800 text-xs font-semibold px-2 py-1 rounded">
                                  #{member.rank}
                                </span>
                                <span className={`text-xs font-semibold px-2 py-1 rounded ${member.published ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                  {member.published ? t('published', language) : t('unpublished', language)}
                                </span>
                              </div>
                              <p className="font-semibold text-lg">{member.name}</p>
                              <p className="text-sm text-slate-600 flex items-center gap-1">
                                <Phone className="w-3 h-3" /> {member.phone}
                              </p>
                              <p className="text-sm text-slate-600 flex items-center gap-1">
                                <Briefcase className="w-3 h-3" /> {member.experience}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                onClick={() => toggleMemberPublish(member)}
                                variant="outline"
                                size="sm"
                              >
                                {member.published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </Button>
                              <Button
                                onClick={() => setEditingMember(member)}
                                variant="outline"
                                size="sm"
                              >
                                <Edit2 className="w-4 h-4" />
                              </Button>
                              <Button
                                data-testid={`delete-member-${member.id}`}
                                onClick={() => deleteCommitteeMember(member.id)}
                                variant="destructive"
                                size="sm"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="imam">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="w-5 h-5" />
                  {t('updateImamInfo', language)}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('imamName', language)} *</label>
                      <Input
                        data-testid="imam-name-input"
                        type="text"
                        value={imamInfo.name}
                        onChange={(e) => setImamInfo({...imamInfo, name: e.target.value})}
                        placeholder={t('enterImamName', language)}
                        className="bg-slate-50"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('imamContact', language)} *</label>
                      <Input
                        data-testid="imam-contact-input"
                        type="text"
                        value={imamInfo.contact_number}
                        onChange={(e) => setImamInfo({...imamInfo, contact_number: e.target.value})}
                        placeholder={t('enterImamContact', language)}
                        className="bg-slate-50"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('imamPhoto', language)} *</label>
                      <Input
                        data-testid="imam-photo-url-input"
                        type="text"
                        value={imamInfo.photo_url}
                        onChange={(e) => {
                          setImamInfo({...imamInfo, photo_url: e.target.value});
                          setImamPhotoPreview(e.target.value);
                        }}
                        placeholder={t('enterImamPhoto', language)}
                        className="bg-slate-50"
                      />
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <div className="flex-1 border-t border-slate-300"></div>
                      <span className="text-sm text-slate-500">OR</span>
                      <div className="flex-1 border-t border-slate-300"></div>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('uploadImage', language)}</label>
                      <Input
                        data-testid="imam-photo-upload-input"
                        type="file"
                        accept="image/*"
                        onChange={handleImamPhotoUpload}
                        className="bg-slate-50"
                      />
                      <p className="text-xs text-slate-500">{t('maxImageSize', language)}</p>
                    </div>
                    
                    <Button
                      data-testid="update-imam-button"
                      onClick={updateImamInfo}
                      className="w-full bg-emerald-700 hover:bg-emerald-800"
                    >
                      {t('updateImamInfo', language)}
                    </Button>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">{t('imagePreview', language)}</label>
                    <div className="aspect-square w-full max-w-sm bg-slate-100 rounded-xl overflow-hidden border border-slate-200">
                      {imamPhotoPreview ? (
                        <img
                          src={imamPhotoPreview}
                          alt="Imam Preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                          <User className="w-24 h-24" />
                        </div>
                      )}
                    </div>
                    {imamInfo.name && (
                      <div className="text-center mt-4">
                        <p className="text-xl font-bold text-emerald-900">{imamInfo.name}</p>
                        {imamInfo.contact_number && (
                          <p className="text-slate-600">{imamInfo.contact_number}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="registrations">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    {t('manageRegistrations', language)}
                  </CardTitle>
                  <Button
                    onClick={toggleListVisibility}
                    variant={listPublic ? "default" : "outline"}
                    className="flex items-center gap-2"
                  >
                    {listPublic ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    {listPublic ? t('makePrivate', language) : t('makePublic', language)}
                  </Button>
                </div>
                <p className="text-sm text-slate-600 mt-2">
                  {t('listVisibility', language)}: <span className="font-semibold">{listPublic ? t('publicList', language) : t('privateList', language)}</span>
                </p>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <p className="text-lg font-semibold">{t('totalRegistrations', language)}: {registrations.length}</p>
                </div>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {registrations.length === 0 ? (
                    <p className="text-slate-500 text-center py-8">No registrations yet</p>
                  ) : (
                    registrations.map((reg) => (
                      <div
                        key={reg.id}
                        className="p-4 bg-slate-50 rounded-lg border border-slate-200"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1 grid grid-cols-2 gap-2">
                            <div>
                              <p className="text-sm text-slate-600">{t('name', language)}</p>
                              <p className="font-semibold">{reg.name}</p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-600">{t('phoneNumber', language)}</p>
                              <p className="font-semibold">{reg.phone}</p>
                            </div>
                            <div>
                              <p className="text-sm text-slate-600">{t('place', language)}</p>
                              <p className="font-semibold">{reg.place}</p>
                            </div>
                            {reg.aadhaar && (
                              <div>
                                <p className="text-sm text-slate-600">{t('aadhaarNumber', language)}</p>
                                <p className="font-semibold">{reg.aadhaar}</p>
                              </div>
                            )}
                          </div>
                          <div className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadgeColor(reg.status || 'pending')}`}>
                            {t(reg.status || 'pending', language)}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 pt-3 border-t border-slate-200">
                          <p className="text-xs text-slate-500 flex-1">
                            {t('registeredOn', language)}: {new Date(reg.registered_at).toLocaleDateString()}
                          </p>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => updateRegistrationStatus(reg.id, 'accepted')}
                              className="bg-green-600 hover:bg-green-700 text-white text-xs px-3 py-1"
                              disabled={reg.status === 'accepted'}
                            >
                              {t('accepted', language)}
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => updateRegistrationStatus(reg.id, 'pending')}
                              className="bg-yellow-600 hover:bg-yellow-700 text-white text-xs px-3 py-1"
                              disabled={reg.status === 'pending'}
                            >
                              {t('pending', language)}
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => updateRegistrationStatus(reg.id, 'rejected')}
                              className="bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-1"
                              disabled={reg.status === 'rejected'}
                            >
                              {t('rejected', language)}
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="donations">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IndianRupee className="w-5 h-5 text-emerald-700" />
                  {t('donationRecords', language)}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-slate-600">{t('manageDonations', language)}</p>
                
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-200 text-center">
                    <p className="text-2xl font-bold text-emerald-800">{donations.length}</p>
                    <p className="text-sm text-emerald-600">{t('totalDonations', language)}</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200 text-center">
                    <p className="text-2xl font-bold text-green-800">{donations.filter(d => d.status === 'accepted').length}</p>
                    <p className="text-sm text-green-600">{t('accepted', language)}</p>
                  </div>
                  <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 text-center">
                    <p className="text-2xl font-bold text-yellow-800">{donations.filter(d => d.status === 'pending').length}</p>
                    <p className="text-sm text-yellow-600">{t('pending', language)}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  {donations.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">
                      <IndianRupee className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>{t('noDonationsYet', language)}</p>
                    </div>
                  ) : (
                    donations.map((donation) => (
                      <div 
                        key={donation.id} 
                        data-testid={`donation-record-${donation.id}`}
                        className="border border-slate-200 rounded-lg p-4 bg-white shadow-sm"
                      >
                        {/* Source Badge */}
                        <div className="mb-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            donation.source === 'imdaad' 
                              ? 'bg-purple-100 text-purple-800 border border-purple-300' 
                              : 'bg-blue-100 text-blue-800 border border-blue-300'
                          }`}>
                            {donation.source === 'imdaad' ? t('imdaadSource', language) : t('websiteMaintenanceSource', language)}
                          </span>
                        </div>
                        
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div>
                              <p className="text-xs text-slate-500">{t('donorName', language)}</p>
                              <p className="font-semibold text-slate-800">{donation.name}</p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-500">{t('donorPhone', language)}</p>
                              <p className="text-slate-700">{donation.phone}</p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-500">{t('donorAddress', language)}</p>
                              <p className="text-slate-700">{donation.address || '-'}</p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-500">{t('donationAmountLabel', language)}</p>
                              <p className="font-semibold text-emerald-700">₹{donation.amount}</p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-500">{t('utrNumberLabel', language)}</p>
                              <p className="font-mono text-sm text-slate-800">{donation.utr_number}</p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-500">{t('submittedOn', language)}</p>
                              <p className="text-sm text-slate-600">
                                {new Date(donation.created_at).toLocaleString()}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex flex-col gap-2 min-w-[140px]">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium border text-center ${getStatusBadgeColor(donation.status)}`}>
                              {t(donation.status, language)}
                            </span>
                            <Button
                              data-testid={`accept-donation-${donation.id}`}
                              size="sm"
                              onClick={() => updateDonationStatus(donation.id, 'accepted')}
                              className="bg-green-600 hover:bg-green-700 text-white text-xs"
                              disabled={donation.status === 'accepted'}
                            >
                              {t('accepted', language)}
                            </Button>
                            <Button
                              data-testid={`reject-donation-${donation.id}`}
                              size="sm"
                              onClick={() => updateDonationStatus(donation.id, 'rejected')}
                              className="bg-red-600 hover:bg-red-700 text-white text-xs"
                              disabled={donation.status === 'rejected'}
                            >
                              {t('rejected', language)}
                            </Button>
                            <Button
                              data-testid={`delete-donation-${donation.id}`}
                              size="sm"
                              variant="outline"
                              onClick={() => deleteDonation(donation.id)}
                              className="text-red-600 border-red-300 hover:bg-red-50 text-xs"
                            >
                              <Trash2 className="w-3 h-3 mr-1" />
                              {t('deleteDonation', language)}
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="donation-analytics">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-emerald-700" />
                  {t('donationAnalytics', language)}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <p className="text-sm text-slate-600">{t('manageFinancialData', language)}</p>
                
                {/* Month/Year Selector */}
                <div className="flex gap-4 items-end">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-slate-700 mb-1">{t('selectMonth', language)}</label>
                    <Select 
                      value={analyticsMonth.toString()} 
                      onValueChange={(v) => {
                        setAnalyticsMonth(parseInt(v));
                        fetchDonationAnalytics(parseInt(v), analyticsYear);
                      }}
                    >
                      <SelectTrigger data-testid="admin-analytics-month">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">{t('january', language)}</SelectItem>
                        <SelectItem value="2">{t('february', language)}</SelectItem>
                        <SelectItem value="3">{t('march', language)}</SelectItem>
                        <SelectItem value="4">{t('april', language)}</SelectItem>
                        <SelectItem value="5">{t('may', language)}</SelectItem>
                        <SelectItem value="6">{t('june', language)}</SelectItem>
                        <SelectItem value="7">{t('july', language)}</SelectItem>
                        <SelectItem value="8">{t('august', language)}</SelectItem>
                        <SelectItem value="9">{t('september', language)}</SelectItem>
                        <SelectItem value="10">{t('october', language)}</SelectItem>
                        <SelectItem value="11">{t('november', language)}</SelectItem>
                        <SelectItem value="12">{t('december', language)}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="w-32">
                    <label className="block text-sm font-medium text-slate-700 mb-1">{t('year', language)}</label>
                    <Select 
                      value={analyticsYear.toString()} 
                      onValueChange={(v) => {
                        setAnalyticsYear(parseInt(v));
                        fetchDonationAnalytics(analyticsMonth, parseInt(v));
                      }}
                    >
                      <SelectTrigger data-testid="admin-analytics-year">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[2025, 2026, 2027, 2028, 2029, 2030].map(year => (
                          <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button 
                    onClick={() => fetchDonationAnalytics(analyticsMonth, analyticsYear)}
                    variant="outline"
                    className="border-emerald-300 text-emerald-700"
                  >
                    {t('loadData', language)}
                  </Button>
                </div>

                {/* Financial Data Inputs */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">
                      {t('totalDonationReceived', language)} (₹)
                    </label>
                    <Input
                      data-testid="analytics-total-donation"
                      type="number"
                      value={analyticsData.total_donation_received}
                      onChange={(e) => setAnalyticsData({...analyticsData, total_donation_received: parseFloat(e.target.value) || 0})}
                      placeholder="0"
                      className="text-right"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">
                      {t('masjidExpense', language)} (₹)
                    </label>
                    <Input
                      data-testid="analytics-masjid-expense"
                      type="number"
                      value={analyticsData.masjid_expense}
                      onChange={(e) => setAnalyticsData({...analyticsData, masjid_expense: parseFloat(e.target.value) || 0})}
                      placeholder="0"
                      className="text-right"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">
                      {t('masjidMaintenance', language)} (₹)
                    </label>
                    <Input
                      data-testid="analytics-masjid-maintenance"
                      type="number"
                      value={analyticsData.masjid_maintenance}
                      onChange={(e) => setAnalyticsData({...analyticsData, masjid_maintenance: parseFloat(e.target.value) || 0})}
                      placeholder="0"
                      className="text-right"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">
                      {t('sadaqah', language)} (₹)
                    </label>
                    <Input
                      data-testid="analytics-sadaqah"
                      type="number"
                      value={analyticsData.sadaqah}
                      onChange={(e) => setAnalyticsData({...analyticsData, sadaqah: parseFloat(e.target.value) || 0})}
                      placeholder="0"
                      className="text-right"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">
                      {t('zakatFund', language)} (₹)
                    </label>
                    <Input
                      data-testid="analytics-zakat-fund"
                      type="number"
                      value={analyticsData.zakat_fund}
                      onChange={(e) => setAnalyticsData({...analyticsData, zakat_fund: parseFloat(e.target.value) || 0})}
                      placeholder="0"
                      className="text-right"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700">
                      {t('eventExpense', language)} (₹)
                    </label>
                    <Input
                      data-testid="analytics-event-expense"
                      type="number"
                      value={analyticsData.event_expense}
                      onChange={(e) => setAnalyticsData({...analyticsData, event_expense: parseFloat(e.target.value) || 0})}
                      placeholder="0"
                      className="text-right"
                    />
                  </div>
                </div>

                {/* Total Summary */}
                <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-200">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-emerald-800">{t('totalForMonth', language)}</span>
                    <span className="text-2xl font-bold text-emerald-900">
                      ₹{(
                        analyticsData.total_donation_received +
                        analyticsData.masjid_expense +
                        analyticsData.masjid_maintenance +
                        analyticsData.sadaqah +
                        analyticsData.zakat_fund +
                        analyticsData.event_expense
                      ).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <Button 
                  data-testid="save-analytics-button"
                  onClick={saveDonationAnalytics}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white py-6"
                >
                  {t('saveAnalytics', language)}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="subscribers">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-emerald-700" />
                  {t('subscribers', language)}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <p className="text-sm text-slate-600">{t('manageSubscribers', language)}</p>
                
                {/* Stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-200 text-center">
                    <p className="text-3xl font-bold text-emerald-800">{subscribers.length}</p>
                    <p className="text-sm text-emerald-600">{t('totalSubscribers', language)}</p>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 text-center">
                    <p className="text-3xl font-bold text-blue-800">{visitorCount.toLocaleString('en-IN')}</p>
                    <p className="text-sm text-blue-600">{t('totalVisitors', language)}</p>
                  </div>
                </div>

                {/* Subscribers List */}
                <div className="space-y-3">
                  {subscribers.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">
                      <Users className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>{t('noSubscribersYet', language)}</p>
                    </div>
                  ) : (
                    subscribers.map((subscriber) => (
                      <div 
                        key={subscriber.id}
                        data-testid={`subscriber-${subscriber.id}`}
                        className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-lg"
                      >
                        <div>
                          <p className="font-medium text-slate-800">{subscriber.email}</p>
                          <p className="text-sm text-slate-500">
                            {t('subscribedOn', language)}: {new Date(subscriber.subscribed_at).toLocaleDateString()}
                          </p>
                        </div>
                        <Button
                          data-testid={`delete-subscriber-${subscriber.id}`}
                          variant="outline"
                          size="sm"
                          onClick={() => deleteSubscriber(subscriber.id)}
                          className="text-red-600 border-red-300 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="daily-quotes">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquareQuote className="w-5 h-5 text-emerald-700" />
                  {t('dailyQuotes', language)}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <p className="text-sm text-slate-600">{t('manageDailyQuotes', language)}</p>

                {/* Add New Quote Form */}
                <div className="bg-amber-50 p-4 rounded-lg border border-amber-200 space-y-4">
                  <h4 className="font-semibold text-amber-900 flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    {t('addNewQuote', language)}
                  </h4>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">{t('quoteEnglish', language)} *</label>
                    <Textarea
                      data-testid="quote-english-input"
                      value={newQuote.quote_english}
                      onChange={(e) => setNewQuote({...newQuote, quote_english: e.target.value})}
                      placeholder="Enter quote in English..."
                      className="min-h-[80px]"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">{t('quoteUrdu', language)}</label>
                    <Textarea
                      data-testid="quote-urdu-input"
                      value={newQuote.quote_urdu}
                      onChange={(e) => setNewQuote({...newQuote, quote_urdu: e.target.value})}
                      placeholder="اردو میں اقتباس درج کریں..."
                      dir="rtl"
                      className="min-h-[80px]"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">{t('source', language)}</label>
                      <Input
                        data-testid="quote-source-input"
                        value={newQuote.source}
                        onChange={(e) => setNewQuote({...newQuote, source: e.target.value})}
                        placeholder="Islamic Reminder"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">{t('order', language)}</label>
                      <Input
                        data-testid="quote-order-input"
                        type="number"
                        value={newQuote.order}
                        onChange={(e) => setNewQuote({...newQuote, order: parseInt(e.target.value) || 1})}
                        placeholder="1"
                      />
                    </div>
                  </div>
                  
                  <Button
                    data-testid="add-quote-button"
                    onClick={addDailyQuote}
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {t('addQuote', language)}
                  </Button>
                </div>

                {/* Quotes List */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-slate-800">{t('existingQuotes', language)} ({dailyQuotes.length})</h4>
                  
                  {dailyQuotes.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">
                      <MessageSquareQuote className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>{t('noQuotesYet', language)}</p>
                    </div>
                  ) : (
                    dailyQuotes.map((quote) => (
                      <div 
                        key={quote.id}
                        data-testid={`quote-${quote.id}`}
                        className={`p-4 rounded-lg border ${quote.active ? 'bg-white border-emerald-200' : 'bg-slate-50 border-slate-200 opacity-60'}`}
                      >
                        {editingQuote?.id === quote.id ? (
                          <div className="space-y-3">
                            <Textarea
                              value={editingQuote.quote_english}
                              onChange={(e) => setEditingQuote({...editingQuote, quote_english: e.target.value})}
                              className="min-h-[60px]"
                            />
                            <Textarea
                              value={editingQuote.quote_urdu}
                              onChange={(e) => setEditingQuote({...editingQuote, quote_urdu: e.target.value})}
                              dir="rtl"
                              className="min-h-[60px]"
                            />
                            <div className="flex gap-2">
                              <Input
                                value={editingQuote.source}
                                onChange={(e) => setEditingQuote({...editingQuote, source: e.target.value})}
                                placeholder="Source"
                                className="flex-1"
                              />
                              <Input
                                type="number"
                                value={editingQuote.order}
                                onChange={(e) => setEditingQuote({...editingQuote, order: parseInt(e.target.value) || 1})}
                                className="w-20"
                              />
                            </div>
                            <div className="flex gap-2">
                              <Button onClick={updateDailyQuote} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                                {t('save', language)}
                              </Button>
                              <Button variant="outline" onClick={() => setEditingQuote(null)}>
                                {t('cancel', language)}
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex justify-between items-start mb-2">
                              <span className={`px-2 py-0.5 rounded text-xs ${quote.active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                #{quote.order} • {quote.active ? t('active', language) : t('inactive', language)}
                              </span>
                              <div className="flex gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setEditingQuote(quote)}
                                  className="text-blue-600 hover:text-blue-700"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => deleteDailyQuote(quote.id)}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                            <p className="text-slate-800 mb-2 italic">"{quote.quote_english}"</p>
                            {quote.quote_urdu && (
                              <p className="text-slate-600 mb-2 text-right" dir="rtl">"{quote.quote_urdu}"</p>
                            )}
                            <p className="text-sm text-amber-700">— {quote.source}</p>
                          </>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="fatwa-queries">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircleQuestion className="w-5 h-5 text-emerald-600" />
                  {t('fatwaQueries', language)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600 mb-4">{t('manageFatwaQueries', language)}</p>
                
                {/* Filter Tabs */}
                <div className="flex gap-2 mb-4">
                  <Button
                    variant={fatwaFilter === "all" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFatwaFilter("all")}
                    className={fatwaFilter === "all" ? "bg-emerald-700" : ""}
                  >
                    {t('all', language)} ({fatwaQuestions.length})
                  </Button>
                  <Button
                    variant={fatwaFilter === "pending" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFatwaFilter("pending")}
                    className={fatwaFilter === "pending" ? "bg-amber-600" : ""}
                  >
                    {t('pending', language)} ({fatwaQuestions.filter(q => q.status === "pending").length})
                  </Button>
                  <Button
                    variant={fatwaFilter === "answered" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFatwaFilter("answered")}
                    className={fatwaFilter === "answered" ? "bg-green-600" : ""}
                  >
                    {t('answered', language)} ({fatwaQuestions.filter(q => q.status === "answered").length})
                  </Button>
                </div>

                {filteredFatwaQuestions.length === 0 ? (
                  <p className="text-slate-500 text-center py-8">{t('noFatwaQueries', language)}</p>
                ) : (
                  <div className="space-y-4 max-h-[600px] overflow-y-auto">
                    {filteredFatwaQuestions.map((question) => (
                      <div
                        key={question.id}
                        data-testid={`fatwa-question-${question.id}`}
                        className={`p-4 rounded-lg border ${
                          question.status === 'answered' 
                            ? 'bg-green-50 border-green-200' 
                            : 'bg-amber-50 border-amber-200'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                              <span className={`text-xs font-semibold px-2 py-1 rounded ${
                                question.status === 'answered' 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-amber-100 text-amber-800'
                              }`}>
                                {question.status === 'answered' ? t('answered', language) : t('pending', language)}
                              </span>
                              <span className={`text-xs font-semibold px-2 py-1 rounded ${getCategoryColor(question.category || 'other')}`}>
                                {getCategoryLabel(question.category || 'other', language)}
                              </span>
                            </div>
                            <p className="font-semibold text-slate-800">{question.name}</p>
                            {question.email && (
                              <p className="text-sm text-slate-500">{question.email}</p>
                            )}
                            <p className="text-xs text-slate-400 mt-1">
                              {new Date(question.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            {question.status === 'pending' && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setReplyingToFatwa(question.id);
                                  setFatwaReply(question.answer || "");
                                }}
                                className="text-emerald-600 hover:text-emerald-700"
                              >
                                <Reply className="w-4 h-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteFatwaQuestion(question.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                        
                        <div className="bg-white p-3 rounded border border-slate-200 mb-3">
                          <p className="text-sm font-medium text-slate-500 mb-1">{t('yourQuestion', language)}:</p>
                          <p className="text-slate-800">{question.question}</p>
                        </div>
                        
                        {/* Reply Section */}
                        {replyingToFatwa === question.id ? (
                          <div className="space-y-3 mt-3 p-3 bg-white rounded border border-emerald-200">
                            <label className="text-sm font-medium text-emerald-700">{t('yourAnswer', language)}</label>
                            <Textarea
                              data-testid={`fatwa-reply-${question.id}`}
                              value={fatwaReply}
                              onChange={(e) => setFatwaReply(e.target.value)}
                              placeholder={t('enterYourAnswer', language)}
                              className="min-h-[100px]"
                            />
                            <div className="flex gap-2">
                              <Button
                                data-testid={`submit-fatwa-reply-${question.id}`}
                                onClick={() => updateFatwaStatus(question.id, "answered", fatwaReply)}
                                className="bg-emerald-700 hover:bg-emerald-800"
                                disabled={!fatwaReply.trim()}
                              >
                                {t('submitAnswer', language)}
                              </Button>
                              <Button
                                variant="outline"
                                onClick={() => {
                                  setReplyingToFatwa(null);
                                  setFatwaReply("");
                                }}
                              >
                                {t('cancel', language)}
                              </Button>
                            </div>
                          </div>
                        ) : question.answer && (
                          <div className="bg-emerald-50 p-3 rounded border border-emerald-200">
                            <p className="text-sm font-medium text-emerald-700 mb-1">{t('answer', language)}:</p>
                            <p className="text-slate-800">{question.answer}</p>
                          </div>
                        )}
                        
                        {/* Mark as pending button for answered questions */}
                        {question.status === 'answered' && !replyingToFatwa && (
                          <div className="mt-3 flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setReplyingToFatwa(question.id);
                                setFatwaReply(question.answer || "");
                              }}
                              className="text-amber-600"
                            >
                              <Edit2 className="w-4 h-4 mr-1" />
                              {t('editAnswer', language)}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateFatwaStatus(question.id, "pending", question.answer)}
                              className="text-amber-600"
                            >
                              {t('markAsPending', language)}
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;
