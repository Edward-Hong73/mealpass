import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { QrCode, History, CreditCard, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';
import SettingsButton from '../components/SettingsButton';

export default function Home() {
  const navigate = useNavigate();
  const { t, lang } = useLanguage();
  const [user, setUser] = useState<any>(null);
  const [lastMeal, setLastMeal] = useState<any>(null);
  const [remainingTickets, setRemainingTickets] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) { navigate('/login'); return; }
        setUser(session.user);

        const { data: logs, error } = await supabase
          .from('meal_logs_mealpass')
          .select('*')
          .eq('user_id', session.user.id)
          .order('check_in_at', { ascending: false })
          .limit(1);

        if (error) throw error;
        if (logs && logs.length > 0) setLastMeal(logs[0]);

        const { count } = await supabase
          .from('meal_logs_mealpass')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', session.user.id);

        setRemainingTickets(Math.max(0, 20 - (count || 0)));
      } catch (err) {
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [navigate]);

  const formattedTime = lastMeal
    ? new Date(lastMeal.check_in_at).toLocaleTimeString(lang === 'ko' ? 'ko-KR' : 'en-US', { hour: '2-digit', minute: '2-digit' })
    : t('noRecord');

  if (loading) return <div className="p-6 text-center text-gray-400">{t('loading')}</div>;

  const userName = user?.user_metadata?.full_name || (lang === 'ko' ? '사용자' : 'User');
  const greeting = lang === 'ko' ? `${userName} ${t('greeting')}` : userName;

  return (
    <div className="p-6 space-y-6 pb-24">
      <div className="flex justify-between items-center px-1">
        <div>
          <h2 className="text-xl font-bold text-gray-900">{greeting}</h2>
          <p className="text-sm text-gray-500">{t('homeSubtitle')}</p>
        </div>
        <SettingsButton />
      </div>

      {/* 식권 카드 - 임시 숨김
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card bg-brand text-white border-none space-y-4 shadow-xl shadow-brand/20"
      >
        <div className="flex justify-between items-start">
          <div>
            <p className="text-white/80 text-sm font-medium">{t('availableTickets')}</p>
            <h2 className="text-4xl font-black">
              {remainingTickets}
              {t('ticketUnit') && <span className="text-lg ml-1">{t('ticketUnit')}</span>}
            </h2>
          </div>
          <div className="p-2 bg-white/20 rounded-xl"><CreditCard size={24} /></div>
        </div>
        <div className="pt-4 border-t border-white/20 flex justify-between items-center text-sm font-medium">
          <span className="text-white/80">{t('lastMeal')} {lastMeal?.meal_type || t('noMeal')}</span>
          <span>{formattedTime}</span>
        </div>
      </motion.div>
      */}

      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={() => navigate('/scan')}
        className="w-full aspect-square btn-primary flex-col gap-4 text-xl py-12 shadow-2xl shadow-brand/10"
      >
        <div className="p-6 bg-white/20 rounded-full"><QrCode size={64} /></div>
        <span className="font-bold">{t('scanQR')}</span>
      </motion.button>

      <div className="grid grid-cols-1 gap-4">
        <button className="card flex items-center justify-between group hover:border-brand transition-all">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-50 text-brand rounded-lg"><History size={20} /></div>
            <span className="font-bold text-gray-700">{t('mealHistory')}</span>
          </div>
          <ChevronRight size={20} className="text-gray-300 group-hover:text-brand" />
        </button>
      </div>

      <div className="space-y-4">
        <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] ml-1">{t('todayMenu')}</h3>
        <div className="card space-y-3 border-none shadow-sm">
          <div className="flex justify-between items-center mb-1">
            <span className="font-black text-xl text-gray-800">{t('lunch')}</span>
            <span className="text-brand font-bold bg-orange-50 px-3 py-1 rounded-full text-xs">{t('lunchTime')}</span>
          </div>
          <p className="text-gray-600 text-sm leading-relaxed font-medium">{t('todayMenuContent')}</p>
        </div>
      </div>
    </div>
  );
}
