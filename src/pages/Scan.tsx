import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import { supabase } from '../lib/supabase';
import { X, RefreshCw, StopCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';

export default function Scan() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [error, setError] = useState<string | null>(null);
  const [servingEnded, setServingEnded] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isProcessing = useRef(false);

  useEffect(() => {
    const startScanner = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) { navigate('/login'); return; }

        const { data: profile } = await supabase
          .from('profiles_mealpass')
          .select('*')
          .eq('id', session.user.id)
          .single();

        const html5QrCode = new Html5Qrcode("reader");
        scannerRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 250, height: 250 } },
          async (decodedText) => {
            if (isProcessing.current) return;
            isProcessing.current = true;

            try {
              let qrData: any;
              try {
                qrData = JSON.parse(decodedText);
              } catch {
                throw new Error(t('invalidQR'));
              }
              if (qrData.type !== 'restaurant_check_in' || !qrData.partnerId) {
                throw new Error(t('invalidQR'));
              }

              const { data: partnerStatus, error: partnerError } = await supabase
                .from('partner_profiles_mealpass')
                .select('is_serving, current_meal_type, company_name')
                .eq('id', qrData.partnerId)
                .single();

              console.log('[Scan] partnerId:', qrData.partnerId);
              console.log('[Scan] partnerStatus:', partnerStatus);
              console.log('[Scan] partnerError:', partnerError);

              if (!partnerStatus?.is_serving) {
                isProcessing.current = false;
                setServingEnded(true);
                return;
              }

              const mealType = partnerStatus.current_meal_type || '중식';
              const todayStart = new Date();
              todayStart.setHours(0, 0, 0, 0);

              const { data: existing } = await supabase
                .from('meal_logs_mealpass')
                .select('id')
                .eq('user_id', session.user.id)
                .eq('meal_type', mealType)
                .gte('check_in_at', todayStart.toISOString())
                .limit(1)
                .single();

              if (existing) {
                isProcessing.current = false;
                setError(t('duplicateScan'));
                return;
              }

              await html5QrCode.stop();

              const { data: newLog, error: logError } = await supabase
                .from('meal_logs_mealpass')
                .insert([{
                  user_id: session.user.id,
                  name: profile?.name || session.user.email,
                  company: profile?.company_name || '기타',
                  meal_type: mealType,
                  partner_id: qrData.partnerId,
                  restaurant_name: partnerStatus.company_name || qrData.name,
                }])
                .select()
                .single();

              if (logError) throw logError;
              navigate('/success', { state: { log: newLog } });
            } catch (err: any) {
              console.error(err);
              isProcessing.current = false;
              setError(err.message || t('checkInError'));
            }
          },
          () => {}
        );
        setIsScanning(true);
      } catch (err) {
        console.error(err);
        setError(t('cameraError'));
      }
    };

    startScanner();
    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, [navigate]);

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col max-w-md mx-auto">
      <div className="p-4 flex justify-between items-center text-white">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-white/10 rounded-full">
          <X size={24} />
        </button>
        <h2 className="text-lg font-bold font-sans">{t('scanTitle')}</h2>
        <div className="w-10" />
      </div>

      <div className="flex-1 relative flex items-center justify-center">
        <div id="reader" className="w-full h-full overflow-hidden"></div>

        <div className="absolute inset-0 pointer-events-none border-[40px] border-black/60 flex items-center justify-center">
          <div className="w-[250px] h-[250px] border-2 border-brand rounded-2xl relative">
            <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-brand rounded-tl-lg"></div>
            <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-brand rounded-tr-lg"></div>
            <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-brand rounded-bl-lg"></div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-brand rounded-br-lg"></div>
            <motion.div
              animate={{ top: ['0%', '100%', '0%'] }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="absolute left-0 right-0 h-0.5 bg-brand shadow-[0_0_15px_rgba(242,104,34,0.8)]"
            />
          </div>
        </div>

        {servingEnded && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center p-8 text-center z-50">
            <div className="card space-y-5 border-none">
              <div className="flex justify-center">
                <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center">
                  <StopCircle size={36} className="text-red-500" />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-gray-900 font-black text-lg">{t('servingEndedTitle')}</p>
                <p className="text-gray-400 text-sm">{t('servingEndedDesc')}</p>
              </div>
              <button onClick={() => navigate('/')} className="w-full btn-primary">{t('backToHome')}</button>
            </div>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center p-8 text-center z-50">
            <div className="card space-y-4 border-none">
              <p className="text-gray-900 font-bold">{error}</p>
              <button onClick={() => window.location.reload()} className="btn-primary w-full">
                <RefreshCw size={20} /> {t('retryButton')}
              </button>
              <button onClick={() => navigate('/')} className="text-sm text-gray-400 font-medium">{t('backToHome')}</button>
            </div>
          </div>
        )}
      </div>

      <div className="p-8 bg-black text-center space-y-2">
        <p className="text-white/60 text-sm font-medium">{t('scanGuide')}</p>
        <p className="text-brand font-black tracking-wider">{t('scanAuto')}</p>
      </div>
    </div>
  );
}
