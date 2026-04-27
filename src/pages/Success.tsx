import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle2, Home, ArrowRight, Users, Minus, Plus, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../contexts/LanguageContext';

export default function Success() {
  const navigate = useNavigate();
  const { t, lang } = useLanguage();
  const location = useLocation();
  const { log } = location.state || {
    log: { name: '홍길동', company: '개발팀', meal_type: '중식', check_in_at: new Date().toISOString() }
  };

  const [guestCount, setGuestCount] = useState(0);
  const [guestSaved, setGuestSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const formattedTime = new Date(log.check_in_at).toLocaleTimeString(lang === 'ko' ? 'ko-KR' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const handleGuestInput = (value: string) => {
    const num = parseInt(value, 10);
    if (value === '' || value === '-') { setGuestCount(0); return; }
    if (!isNaN(num) && num >= 0) setGuestCount(num);
  };

  const handleSaveGuest = async () => {
    if (guestCount === 0 || !log.id) return;
    setSaving(true);
    try {
      await supabase
        .from('meal_logs_mealpass')
        .update({ guest_count: guestCount })
        .eq('id', log.id);
      setGuestSaved(true);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6">

      {/* 모셔온 손님 - 최상단 */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card w-full border-none shadow-md space-y-4"
      >
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-orange-50 rounded-lg text-brand">
            <Users size={16} />
          </div>
          <span className="font-black text-gray-800">모셔온 손님</span>
        </div>
        <p className="text-xs text-gray-400 font-medium text-left -mt-2">
          DB에 등록되지 않은 동반 인원을 추가해 주세요
        </p>

        {guestSaved ? (
          <div className="flex items-center justify-center gap-2 py-3 bg-green-50 rounded-2xl text-green-600 font-bold text-sm">
            <Check size={18} />
            {guestCount}명 추가 등록 완료
          </div>
        ) : (
          <>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() => setGuestCount(c => Math.max(0, c - 1))}
                className="w-11 h-11 rounded-2xl bg-gray-100 hover:bg-gray-200 active:bg-gray-300 flex items-center justify-center transition-colors flex-shrink-0"
              >
                <Minus size={20} className="text-gray-600" />
              </button>
              <input
                type="number"
                min={0}
                value={guestCount === 0 ? '' : guestCount}
                onChange={e => handleGuestInput(e.target.value)}
                placeholder="0"
                className="w-20 text-center text-4xl font-black text-gray-900 bg-gray-50 border border-gray-200 rounded-2xl py-2 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 transition-all"
              />
              <button
                onClick={() => setGuestCount(c => c + 1)}
                className="w-11 h-11 rounded-2xl bg-brand/10 hover:bg-brand/20 active:bg-brand/30 flex items-center justify-center transition-colors flex-shrink-0"
              >
                <Plus size={20} className="text-brand" />
              </button>
            </div>
            <button
              onClick={handleSaveGuest}
              disabled={guestCount === 0 || saving}
              className={`w-full py-3 rounded-2xl font-bold text-sm transition-all ${
                guestCount === 0
                  ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                  : 'bg-brand text-white shadow-lg shadow-brand/20 hover:bg-brand/90'
              }`}
            >
              {saving ? '저장 중...' : `${guestCount}명 추가 등록`}
            </button>
          </>
        )}
      </motion.div>

      {/* 체크 아이콘 */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }}
        className="w-32 h-32 bg-green-100 text-green-500 rounded-full flex items-center justify-center"
      >
        <CheckCircle2 size={80} />
      </motion.div>

      {/* 제목 */}
      <div className="space-y-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="flex items-center justify-center gap-2"
        >
          <span className="text-xl font-bold text-gray-400">{log.name}님</span>
          <span className="text-gray-200 text-2xl font-thin">|</span>
          <h2 className="text-3xl font-bold text-gray-900">{t('successTitle')}</h2>
        </motion.div>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="text-gray-500"
        >
          {t('successSubtitle')}
        </motion.p>
      </div>

      {/* 식사 정보 카드 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.55 }}
        className="card w-full bg-gray-50 border-none space-y-4"
      >
        <div className="flex justify-between items-center py-2 border-b border-gray-200">
          <span className="text-gray-400 text-sm">{t('mealTypeLabel')}</span>
          <span className="font-bold text-brand">{log.meal_type}</span>
        </div>
        <div className="flex justify-between items-center py-2">
          <span className="text-gray-400 text-sm">{t('timeLabel')}</span>
          <span className="font-medium">{formattedTime}</span>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="w-full space-y-3"
      >
        <button onClick={() => navigate('/')} className="w-full btn-primary">
          <Home size={20} /> {t('backToHome')}
        </button>
        <button
          onClick={() => navigate('/scan')}
          className="w-full py-4 text-gray-400 font-medium hover:text-gray-600 transition-colors flex items-center justify-center gap-2"
        >
          {t('scanAgain')} <ArrowRight size={18} />
        </button>
      </motion.div>
    </div>
  );
}
