import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Clock, Image, LogOut, Plus, Trash2, Users, Eye, EyeOff, Images } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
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
  }, []);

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
          <TabsList className="grid w-full grid-cols-4 max-w-3xl">
            <TabsTrigger value="prayer-times">{t('prayerTimes', language)}</TabsTrigger>
            <TabsTrigger value="slider">{t('heroSlider', language)}</TabsTrigger>
            <TabsTrigger value="gallery">{t('masjidGallery', language)}</TabsTrigger>
            <TabsTrigger value="registrations">{t('registrations', language)}</TabsTrigger>
          </TabsList>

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
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;
