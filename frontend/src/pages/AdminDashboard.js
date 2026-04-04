import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Clock, Image, LogOut, Plus, Trash2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminDashboard = () => {
  const navigate = useNavigate();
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

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin/login');
      return;
    }
    fetchPrayerTimes();
    fetchSliderItems();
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
    if (!newSlider.image_url) {
      toast.error('Please provide an image URL');
      return;
    }

    try {
      await axios.post(`${API}/slider`, newSlider, getAuthHeaders());
      toast.success('Slider item added successfully!');
      setNewSlider({ image_url: "", title: "", message: "", order: 0 });
      fetchSliderItems();
    } catch (error) {
      console.error('Error adding slider item:', error);
      toast.error('Failed to add slider item');
    }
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
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="prayer-times">Prayer Times</TabsTrigger>
            <TabsTrigger value="slider">Hero Slider</TabsTrigger>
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
                      onChange={(e) => setNewSlider({...newSlider, image_url: e.target.value})}
                      placeholder="https://example.com/image.jpg"
                      className="bg-slate-50"
                    />
                  </div>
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
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;
