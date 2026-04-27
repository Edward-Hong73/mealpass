import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Mail, Lock, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { useLanguage } from '../contexts/LanguageContext';

export default function Login() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [keepLoggedIn, setKeepLoggedIn] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;

      const { data: partnerProfile } = await supabase
        .from('partner_profiles_mealpass')
        .select('id')
        .eq('id', data.user!.id)
        .single();

      if (partnerProfile) {
        localStorage.setItem('mealpass_user_role', 'partner');
        navigate('/admin');
        return;
      }

      const { data: userProfile } = await supabase
        .from('profiles_mealpass')
        .select('is_company_admin')
        .eq('id', data.user!.id)
        .single();

      if (userProfile?.is_company_admin) {
        localStorage.setItem('mealpass_user_role', 'company_admin');
        navigate('/company-admin');
      } else {
        localStorage.setItem('mealpass_user_role', 'employee');
        navigate('/');
      }
    } catch (err: any) {
      setError(err.message || t('loginError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md space-y-8"
      >
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <img src="/logo.png" alt="Logo" className="w-20 h-20 object-contain" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{t('loginTitle')}</h1>
            <p className="text-gray-500 text-sm">{t('loginSubtitle')}</p>
          </div>
        </div>

        <div className="card space-y-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 ml-1">{t('email')}</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                  <Mail size={18} />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all outline-none"
                  placeholder={t('emailPlaceholder')}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700 ml-1">{t('password')}</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                  <Lock size={18} />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all outline-none"
                  placeholder={t('passwordPlaceholder')}
                />
              </div>
            </div>

            <div className="flex items-center justify-between px-1">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div
                  onClick={() => setKeepLoggedIn(!keepLoggedIn)}
                  className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                    keepLoggedIn ? 'bg-brand border-brand' : 'bg-white border-gray-200 group-hover:border-brand'
                  }`}
                >
                  {keepLoggedIn && <Check size={14} className="text-white" />}
                </div>
                <span className="text-sm text-gray-600">{t('keepLoggedIn')}</span>
              </label>
              <button type="button" className="text-sm font-medium text-brand hover:underline">
                {t('forgotPassword')}
              </button>
            </div>

            {error && (
              <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100">{error}</div>
            )}

            <button type="submit" disabled={loading} className="w-full btn-primary font-bold text-lg">
              {loading ? t('signingIn') : t('signIn')}
            </button>
          </form>

          <div className="space-y-4 pt-2">
            <div className="relative">
              <div className="absolute inset-0 flex items-center px-4">
                <div className="w-full border-t border-gray-100"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-4 text-gray-400 font-medium">{t('orSignInWith')}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button className="flex items-center justify-center gap-2 py-3 px-4 border border-gray-100 rounded-2xl hover:bg-gray-50 transition-colors font-medium text-sm">
                <span>카카오톡</span>
              </button>
              <button className="flex items-center justify-center gap-2 py-3 px-4 border border-gray-100 rounded-2xl hover:bg-gray-50 transition-colors font-medium text-sm">
                <span>네이버</span>
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-3 text-center">
          <p className="text-gray-500 text-sm">
            {t('noAccount')}{' '}
            <Link to="/signup" className="text-brand font-bold hover:underline">{t('signUpLink')}</Link>
          </p>
          <div className="relative">
            <div className="absolute inset-0 flex items-center px-4">
              <div className="w-full border-t border-gray-100"></div>
            </div>
            <div className="relative flex justify-center">
              <span className="bg-gray-50 px-4 text-xs text-gray-300 font-medium">{t('isMealProvider')}</span>
            </div>
          </div>
          <Link
            to="/partner-signup"
            className="block w-full py-3 px-4 border-2 border-brand/30 text-brand font-bold text-sm rounded-2xl hover:bg-brand/5 transition-colors"
          >
            {t('partnerSignUp')}
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
