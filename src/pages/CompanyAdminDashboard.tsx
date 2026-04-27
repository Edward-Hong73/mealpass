import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { RefreshCw, LayoutDashboard, Users, Settings } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Cell } from 'recharts';
import { useLanguage } from '../contexts/LanguageContext';
import SettingsButton from '../components/SettingsButton';

export default function CompanyAdminDashboard() {
  const navigate = useNavigate();
  const { t, lang } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [companyName, setCompanyName] = useState('');
  const [adminName, setAdminName] = useState('');
  const [todayLogs, setTodayLogs] = useState<any[]>([]);
  const [totalToday, setTotalToday] = useState(0);
  const [hourlyStats, setHourlyStats] = useState<any[]>([]);

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { navigate('/login'); return; }

      const { data: profile } = await supabase
        .from('profiles_mealpass')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (!profile?.is_company_admin) { navigate('/'); return; }

      setCompanyName(profile.company_name || '');
      setAdminName(profile.name || '');

      await fetchStats(profile.company_name || '');
    };
    init();
  }, [navigate]);

  const fetchStats = async (company: string) => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayISO = today.toISOString();

      const { data: logs } = await supabase
        .from('meal_logs_mealpass')
        .select('*')
        .eq('company', company)
        .gte('check_in_at', todayISO)
        .order('check_in_at', { ascending: false });

      const list = logs || [];
      setTodayLogs(list);
      setTotalToday(list.reduce((sum: number, log: any) => sum + 1 + (log.guest_count || 0), 0));

      const hours = [7, 8, 9, 11, 12, 13, 17, 18, 19];
      setHourlyStats(hours.map(h => ({
        time: `${h}시`,
        count: list.filter((log: any) => new Date(log.check_in_at).getHours() === h).length,
      })));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="flex-1 flex items-center justify-center min-h-screen">
      <RefreshCw className="animate-spin text-brand" size={32} />
    </div>
  );

  return (
    <div className="bg-gray-50 min-h-screen pb-24 font-sans">
      <header className="p-6 bg-white border-b border-gray-100 flex justify-between items-center shadow-sm sticky top-0 z-30">
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">{companyName}{t('companyAdminSuffix')}</h1>
          <p className="text-gray-400 text-sm font-bold tracking-wide">{adminName}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 font-black text-lg shadow-inner">
            {companyName ? companyName[0] : 'C'}
          </div>
          <SettingsButton />
        </div>
      </header>

      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="card space-y-2 py-6 border-none shadow-xl shadow-gray-200/50">
            <p className="text-gray-400 text-[11px] font-black uppercase tracking-widest leading-none">{t('totalMealsToday')}</p>
            <p className="text-5xl font-black text-brand tracking-tight">{totalToday}</p>
          </div>
          <div className="card space-y-2 py-6 border-none shadow-xl shadow-gray-200/50">
            <p className="text-gray-400 text-[11px] font-black uppercase tracking-widest leading-none">{t('companyAdminCompany')}</p>
            <p className="text-lg font-black text-gray-800 leading-tight mt-1">{companyName}</p>
          </div>
        </div>

        <div className="card space-y-4 border-none shadow-xl shadow-gray-200/40">
          <h3 className="font-black text-gray-800 text-lg">{t('hourlyMealCount')}</h3>
          <div className="h-40 w-full pr-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyStats}>
                <CartesianGrid strokeDasharray="0" vertical={false} stroke="#f1f3f5" />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#adb5bd', fontWeight: 800 }} dy={8} />
                <YAxis hide />
                <Bar dataKey="count" radius={[8, 8, 8, 8]} barSize={26}>
                  {hourlyStats.map((_: any, i: number) => (
                    <Cell key={i} fill={i === 3 ? '#F26822' : '#fdba74'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card space-y-4 border-none shadow-lg shadow-gray-100">
          <div className="flex justify-between items-center">
            <h3 className="font-black text-gray-800 text-lg">{t('companyAdminTodayLogs')}</h3>
            <span className="text-[10px] bg-brand/5 text-brand px-3 py-1.5 rounded-full font-black">TODAY</span>
          </div>
          {todayLogs.length === 0 ? (
            <div className="py-10 text-center text-gray-400 text-sm font-medium">{t('companyAdminNoLogs')}</div>
          ) : (
            <div className="space-y-2">
              {todayLogs.map((log: any) => (
                <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 hover:bg-white hover:shadow-md transition-all rounded-2xl border border-transparent hover:border-brand/10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-brand/10 rounded-xl flex items-center justify-center text-brand font-black text-sm">
                      {log.name?.[0] || '?'}
                    </div>
                    <div>
                      <p className="font-bold text-gray-800 text-sm">{log.name}</p>
                      <p className="text-xs text-gray-400 font-medium">{log.meal_type}</p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 font-medium">
                    {new Date(log.check_in_at).toLocaleTimeString(lang === 'ko' ? 'ko-KR' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-gray-100 h-20 shadow-[0_-10px_20px_rgba(0,0,0,0.02)] flex p-2">
        <button className="flex-1 flex flex-col items-center justify-center gap-1 text-brand">
          <LayoutDashboard size={24} />
          <span className="text-[10px] font-bold">{t('dashboard')}</span>
        </button>
        <button className="flex-1 flex flex-col items-center justify-center gap-1 text-gray-300">
          <Users size={24} />
          <span className="text-[10px] font-bold">{t('companyAdminEmployees')}</span>
        </button>
        <button className="flex-1 flex flex-col items-center justify-center gap-1 text-gray-300">
          <Settings size={24} />
          <span className="text-[10px] font-bold">{t('settings')}</span>
        </button>
      </div>
    </div>
  );
}
