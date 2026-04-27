import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import {
  RefreshCw,
  LayoutDashboard,
  ClipboardList,
  Settings,
  QrCode,
  X,
  Download,
  StopCircle,
  Utensils,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Cell } from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { useLanguage } from '../contexts/LanguageContext';
import SettingsButton from '../components/SettingsButton';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { t, lang } = useLanguage();
  const [stats, setStats] = useState<any>({
    totalToday: 0,
    hourlyStats: [],
    companyStats: []
  });
  const [loading, setLoading] = useState(true);
  const [restaurantName, setRestaurantName] = useState('');
  const [representativeName, setRepresentativeName] = useState('');
  const [partnerId, setPartnerId] = useState('');
  const [showQR, setShowQR] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState<string | null>(null);
  const [isServing, setIsServing] = useState(false);

  const MEAL_TYPES = [t('mealTypeBreakfast'), t('mealTypeLunch'), t('mealTypeDinner'), t('mealTypeLateNight')];

  const fetchRestaurantInfo = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    const { data, error } = await supabase
      .from('partner_profiles_mealpass')
      .select('*')
      .eq('id', session.user.id)
      .single();
    if (error) {
      console.error('partner_profiles_mealpass 조회 오류:', error.message);
      return;
    }
    if (data) {
      setRestaurantName(data.company_name || '');
      setRepresentativeName(data.representative || '');
      setPartnerId(data.id);
      setIsServing(data.is_serving || false);
      setSelectedMealType(data.current_meal_type || null);
    }
  };

  const handleMealTypeSelect = async (mealType: string) => {
    setSelectedMealType(mealType);
    setIsServing(true);
    await supabase
      .from('partner_profiles_mealpass')
      .update({ is_serving: true, current_meal_type: mealType })
      .eq('id', partnerId);
  };

  const handleEndServing = async () => {
    setIsServing(false);
    await supabase
      .from('partner_profiles_mealpass')
      .update({ is_serving: false })
      .eq('id', partnerId);
  };

  const fetchRealStats = async () => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayISO = today.toISOString();

      const { data: logs, error: logsError } = await supabase
        .from('meal_logs_mealpass')
        .select('check_in_at, company, meal_type, guest_count')
        .gte('check_in_at', todayISO);

      if (logsError) console.error('[AdminDashboard] logs query error:', logsError.message);

      let finalLogs = logs;
      if (logsError) {
        const { data: fallback } = await supabase
          .from('meal_logs_mealpass')
          .select('check_in_at, company, meal_type')
          .gte('check_in_at', todayISO);
        finalLogs = fallback;
      }

      const totalToday = (finalLogs || []).reduce((sum: number, log: any) => sum + 1 + (log.guest_count || 0), 0);

      const hours = [11, 12, 13, 14, 15];
      const hourlyStats = hours.map(h => {
        const count = finalLogs?.filter((log: any) => new Date(log.check_in_at).getHours() === h).length || 0;
        return { time: `${h > 12 ? h-12 : h}${h >= 12 ? 'p' : 'a'}`, count };
      });

      const normalizeMealType = (mt: string) => {
        if (mt === 'Breakfast') return '조식';
        if (mt === 'Lunch') return '중식';
        if (mt === 'Dinner') return '석식';
        if (mt === 'Late Night') return '야식';
        return mt;
      };

      const companyMap: any = {};
      finalLogs?.forEach((log: any) => {
        if (!companyMap[log.company]) {
          companyMap[log.company] = { total: 0, '조식': 0, '중식': 0, '석식': 0, '야식': 0 };
        }
        const guests = log.guest_count || 0;
        companyMap[log.company].total += 1 + guests;
        const key = normalizeMealType(log.meal_type);
        if (key in companyMap[log.company]) companyMap[log.company][key] += 1 + guests;
      });
      const companyStats = Object.entries(companyMap).map(([name, data]: any) => ({
        id: name[0].toUpperCase(),
        name,
        count: data.total,
        breakfast: data['조식'],
        lunch: data['중식'],
        dinner: data['석식'],
        latenight: data['야식'],
      })).sort((a: any, b: any) => a.name.localeCompare(b.name, 'ko'));

      setStats({
        totalToday: totalToday || 0,
        hourlyStats,
        companyStats: companyStats.length > 0 ? companyStats : [],
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurantInfo();
    fetchRealStats();
    const interval = setInterval(fetchRealStats, 10000);
    return () => clearInterval(interval);
  }, []);

  const handlePrintQR = () => {
    const svg = document.getElementById('restaurant-qr');
    if (!svg) {
      alert('QR 코드 요소를 찾을 수 없습니다. 잠시 후 다시 시도해주세요.');
      return;
    }

    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

    if (isMobile) {
      const svgData = new XMLSerializer().serializeToString(svg);
      const qrSize = 280;
      const padding = 40;
      const headerH = 80;
      const canvas = document.createElement('canvas');
      canvas.width = qrSize + padding * 2;
      canvas.height = qrSize + padding * 2 + headerH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#111111';
        ctx.font = 'bold 22px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(restaurantName, canvas.width / 2, 38);
        ctx.fillStyle = '#888888';
        ctx.font = '13px sans-serif';
        ctx.fillText(t('qrModalSubtitle'), canvas.width / 2, 62);
        ctx.drawImage(img, padding, headerH + padding / 2, qrSize, qrSize);
        const pngUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = `${restaurantName}_QR.png`;
        link.href = pngUrl;
        link.click();
      };
      img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
      return;
    }

    const svgData = new XMLSerializer().serializeToString(svg);
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('팝업이 차단되었습니다.\n브라우저 주소창 오른쪽의 팝업 허용 버튼을 클릭한 후 다시 시도해주세요.');
      return;
    }
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${restaurantName} QR코드</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; font-family: sans-serif; gap: 12px; }
            h2 { font-size: 22px; font-weight: 900; color: #111; }
            p { font-size: 13px; color: #888; }
          </style>
        </head>
        <body>
          <h2>${restaurantName}</h2>
          <p>${t('qrModalSubtitle')}</p>
          ${svgData}
          <script>window.onload = function() { window.print(); }<\/script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleDownloadQR = () => {
    const svg: any = document.getElementById('restaurant-qr');
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = `${restaurantName}_QR.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };
    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <RefreshCw className="animate-spin text-brand" size={32} />
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen pb-24 font-sans">
      <header className="p-6 bg-white border-b border-gray-100 flex justify-between items-center shadow-sm sticky top-0 z-30">
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">{restaurantName}{t('adminSuffix')}</h1>
          <p className="text-gray-400 text-sm font-bold tracking-wide">{representativeName}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-brand font-black text-lg shadow-inner">
            {restaurantName ? restaurantName[0] : 'AD'}
          </div>
          <SettingsButton />
        </div>
      </header>

      <div className="p-6 space-y-6">
        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="card space-y-2 py-6 border-none shadow-xl shadow-gray-200/50">
            <p className="text-gray-400 text-[11px] font-black uppercase tracking-widest leading-none">{t('totalMealsToday')}</p>
            <p className="text-5xl font-black text-brand tracking-tight">{stats.totalToday}</p>
          </div>
          <div className="card space-y-2 py-6 border-none shadow-xl shadow-gray-200/50 flex flex-col justify-between">
            <p className="text-gray-400 text-[11px] font-black uppercase tracking-widest leading-none">{t('currentCongestion')}</p>
            <div className="flex items-center gap-2">
              <span className={`text-2xl font-black ${stats.totalToday > 10 ? 'text-red-500' : 'text-green-500'}`}>
                {stats.totalToday > 10 ? t('busy') : t('normal')}
              </span>
              <div className={`w-3 h-3 rounded-full animate-pulse ${stats.totalToday > 10 ? 'bg-red-500' : 'bg-green-500'} shadow-lg`} />
            </div>
          </div>
        </div>

        {/* 식사 종류 선택 */}
        <div className="card border-none shadow-xl shadow-gray-200/50 space-y-4">
          <div className="flex items-center gap-2">
            <Utensils size={16} className="text-brand" />
            <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest">{t('mealReadyNotification')}</p>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {MEAL_TYPES.map((type) => (
              <motion.button
                key={type}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleMealTypeSelect(type)}
                className={`py-3 rounded-2xl font-black text-sm transition-all ${
                  selectedMealType === type && isServing
                    ? 'bg-brand text-white shadow-lg shadow-brand/20'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                {type}
              </motion.button>
            ))}
          </div>
          {isServing && selectedMealType && (
            <div className="flex items-center gap-2 px-1">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm font-bold text-green-600">{selectedMealType} {t('servingInProgress')}</span>
            </div>
          )}
          {!isServing && (
            <div className="flex items-center gap-2 px-1">
              <div className="w-2 h-2 rounded-full bg-gray-300" />
              <span className="text-sm font-bold text-gray-400">{t('servingSelectHint')}</span>
            </div>
          )}
        </div>

        {/* 배식 종료 / QR 버튼 */}
        <div className="grid grid-cols-1 gap-3">
          <AnimatePresence>
            {isServing && (
              <motion.button
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleEndServing}
                className="w-full bg-red-500 p-5 rounded-[24px] shadow-xl shadow-red-200/60 flex items-center justify-center gap-3 text-white"
              >
                <StopCircle size={24} />
                <span className="text-xl font-black tracking-tight">{t('endServing')}</span>
              </motion.button>
            )}
          </AnimatePresence>

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowQR(true)}
            className="w-full bg-white border-2 border-brand/20 p-5 rounded-[24px] shadow-sm flex items-center justify-center gap-3 text-brand"
          >
            <QrCode size={24} strokeWidth={2.5} />
            <span className="text-xl font-black tracking-tight">{t('generateQR')}</span>
          </motion.button>
        </div>

        {/* Chart Section */}
        <div className="card space-y-6 border-none shadow-xl shadow-gray-200/40">
          <div className="flex justify-between items-center">
            <h3 className="font-black text-gray-800 text-lg">{t('hourlyMealCount')}</h3>
            <span className="text-[10px] bg-brand/5 text-brand px-3 py-1.5 rounded-full font-black">LIVE</span>
          </div>
          <div className="h-48 w-full pr-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.hourlyStats}>
                <CartesianGrid strokeDasharray="0" vertical={false} stroke="#f1f3f5" />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#adb5bd', fontWeight: 800 }} dy={10} />
                <YAxis hide />
                <Bar dataKey="count" radius={[10, 10, 10, 10]} barSize={35}>
                  {stats.hourlyStats.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={index === 2 ? '#F26822' : '#fdba74'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Company Summary */}
        <div className="card space-y-6 border-none shadow-lg shadow-gray-100">
          <div className="flex justify-between items-center">
            <h3 className="font-black text-gray-800 text-lg">{t('mealsByCompany')}</h3>
            <span className="text-[11px] text-gray-300 font-bold uppercase tracking-wider italic">Today</span>
          </div>
          {stats.companyStats.length === 0 ? (
            <p className="text-center text-gray-400 text-sm font-medium py-4">{t('companyAdminNoLogs')}</p>
          ) : (
            <div className="space-y-3">
              {stats.companyStats.map((company: any) => (
                <div key={company.name} className="p-4 bg-gray-50/50 hover:bg-white hover:shadow-md transition-all rounded-2xl border border-transparent hover:border-brand/10">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-white border border-gray-100 rounded-xl flex items-center justify-center text-gray-400 font-bold text-sm shadow-sm flex-shrink-0">
                        {company.id}
                      </div>
                      <span className="font-black text-gray-700 truncate">{company.name}</span>
                    </div>
                    <span className="font-black text-gray-900 text-xl leading-none flex-shrink-0 ml-2">{company.count}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 ml-12">
                    {([['조', company.breakfast], ['중', company.lunch], ['석', company.dinner], ['야', company.latenight]] as [string, number][]).map(([label, count]) => (
                      <div key={label} className="flex flex-col items-center bg-white rounded-xl py-1.5 border border-gray-100 shadow-sm">
                        <span className="text-[10px] font-black text-gray-400 leading-none mb-0.5">{label}</span>
                        <span className="font-black text-gray-800 text-sm leading-none">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* QR Code Modal Overlay */}
      <AnimatePresence>
        {showQR && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 sm:p-0">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowQR(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-sm bg-white rounded-[40px] p-8 shadow-2xl flex flex-col items-center gap-6"
            >
              <button
                onClick={() => setShowQR(false)}
                className="absolute top-6 right-6 p-2 text-gray-300 hover:text-gray-900"
              >
                <X size={24} />
              </button>

              <div className="text-center space-y-2 pt-4">
                <h3 className="text-2xl font-black text-gray-900 tracking-tight">{restaurantName}</h3>
                <p className="text-gray-500 font-medium">{t('qrModalSubtitle')}</p>
              </div>

              <div className="p-8 bg-gray-50 rounded-[32px] border-2 border-dashed border-gray-200">
                <QRCodeSVG
                  id="restaurant-qr"
                  value={JSON.stringify({
                    type: 'restaurant_check_in',
                    name: restaurantName,
                    partnerId: partnerId,
                  })}
                  size={200}
                  level="H"
                  includeMargin={false}
                  imageSettings={{
                    src: "/logo.png",
                    x: undefined,
                    y: undefined,
                    height: 40,
                    width: 40,
                    excavate: true,
                  }}
                />
              </div>

              <div className="w-full flex flex-col gap-3">
                <div className="flex gap-3">
                  <button
                    onClick={handleDownloadQR}
                    className="flex-1 flex items-center justify-center gap-2 bg-gray-900 text-white font-bold py-4 rounded-2xl hover:bg-black transition-colors"
                  >
                    <Download size={20} /> {t('download')}
                  </button>
                  <button
                    onClick={handlePrintQR}
                    className="flex-1 flex items-center justify-center gap-2 bg-white border-2 border-gray-900 text-gray-900 font-bold py-4 rounded-2xl hover:bg-gray-50 transition-colors"
                  >
                    <RefreshCw size={20} className="rotate-90" /> {t('print')}
                  </button>
                </div>
                <p className="text-[10px] text-gray-400 text-center font-medium">{t('qrPrintHint')}</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-gray-100 h-20 shadow-[0_-10px_20px_rgba(0,0,0,0.02)] flex p-2">
        <button className="flex-1 flex flex-col items-center justify-center gap-1 text-brand">
          <LayoutDashboard size={24} />
          <span className="text-[10px] font-bold">{t('dashboard')}</span>
        </button>
        <button className="flex-1 flex flex-col items-center justify-center gap-1 text-gray-300" onClick={() => navigate('/admin/companies')}>
          <ClipboardList size={24} />
          <span className="text-[10px] font-bold font-sans">{t('companies')}</span>
        </button>
        <button className="flex-1 flex flex-col items-center justify-center gap-1 text-gray-300">
          <Settings size={24} />
          <span className="text-[10px] font-bold">{t('settings')}</span>
        </button>
      </div>
    </div>
  );
}
