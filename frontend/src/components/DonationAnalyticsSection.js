import { useState, useEffect } from "react";
import axios from "axios";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { Card } from "./ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { BarChart3, IndianRupee } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { t } from "../translations/translations";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4'];

const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' }
];

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: currentYear - 2024 }, (_, i) => 2025 + i);

const DonationAnalyticsSection = () => {
  const { language } = useLanguage();
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [selectedMonth, selectedYear]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API}/donation-analytics?month=${selectedMonth}&year=${selectedYear}`);
      setAnalytics(response.data);
    } catch (error) {
      console.error('Error fetching donation analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const getChartData = () => {
    if (!analytics) return [];
    
    const data = [
      { name: t('totalDonationReceived', language), value: analytics.total_donation_received || 0 },
      { name: t('masjidExpense', language), value: analytics.masjid_expense || 0 },
      { name: t('masjidMaintenance', language), value: analytics.masjid_maintenance || 0 },
      { name: t('sadaqah', language), value: analytics.sadaqah || 0 },
      { name: t('zakatFund', language), value: analytics.zakat_fund || 0 },
      { name: t('eventExpense', language), value: analytics.event_expense || 0 }
    ].filter(item => item.value > 0);
    
    return data;
  };

  const chartData = getChartData();
  const totalAmount = chartData.reduce((sum, item) => sum + item.value, 0);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-slate-200">
          <p className="font-semibold text-slate-800">{payload[0].name}</p>
          <p className="text-emerald-600 font-bold">₹{payload[0].value.toLocaleString()}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <Card data-testid="donation-analytics-section" className="bg-gradient-to-br from-slate-50 to-white p-6 rounded-2xl shadow-lg border-2 border-slate-100">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Header & Controls */}
        <div className="lg:w-1/3">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-emerald-700 rounded-full flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-serif text-emerald-900">{t('donationAnalytics', language)}</h2>
              <p className="text-sm text-slate-600">{t('trackMasjidFinances', language)}</p>
            </div>
          </div>

          {/* Month/Year Selectors */}
          <div className="flex gap-2 mb-4">
            <Select value={selectedMonth.toString()} onValueChange={(v) => setSelectedMonth(parseInt(v))}>
              <SelectTrigger data-testid="analytics-month-select" className="w-full">
                <SelectValue placeholder={t('selectMonth', language)} />
              </SelectTrigger>
              <SelectContent>
                {MONTHS.map(month => (
                  <SelectItem key={month.value} value={month.value.toString()}>
                    {t(month.label.toLowerCase(), language) || month.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(parseInt(v))}>
              <SelectTrigger data-testid="analytics-year-select" className="w-24">
                <SelectValue placeholder={t('year', language)} />
              </SelectTrigger>
              <SelectContent>
                {YEARS.map(year => (
                  <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Stats Summary */}
          {!loading && (
            <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-200">
              <div className="flex items-center gap-2 mb-2">
                <IndianRupee className="w-5 h-5 text-emerald-700" />
                <span className="text-sm font-medium text-emerald-700">{t('totalForMonth', language)}</span>
              </div>
              <p className="text-3xl font-bold text-emerald-900">₹{totalAmount.toLocaleString()}</p>
            </div>
          )}
        </div>

        {/* Pie Chart */}
        <div className="lg:w-2/3">
          {loading ? (
            <div className="h-64 flex items-center justify-center">
              <div className="animate-spin w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full"></div>
            </div>
          ) : chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend 
                  layout="horizontal" 
                  verticalAlign="bottom" 
                  align="center"
                  wrapperStyle={{ fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-slate-500">
              <BarChart3 className="w-16 h-16 mb-3 opacity-30" />
              <p className="font-medium">{t('noDataForMonth', language)}</p>
              <p className="text-sm">{t('adminCanAddData', language)}</p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default DonationAnalyticsSection;
